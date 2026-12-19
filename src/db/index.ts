import { env } from "cloudflare:workers";
import { and, eq, inArray, isNull, desc, asc, ne, or, sql, getTableColumns } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

import { comments, images, pages, pageViewers, redirects, revisions, users } from "./schema";

export function getDb() {
  return drizzle(env.DB);
}

// A page is live until it's soft-deleted. Every page query goes through this,
// so a deleted page can't show up by accident.
const live = isNull(pages.deleted_at);

// A hidden page is seen only by its owner and the people the owner picked. Every query that
// returns pages to a person goes through this, so a hidden page can't leak through a list,
// a search, a link, a history or a talk page.
const visibleTo = (email: string) =>
  or(
    eq(pages.hidden, false),
    eq(pages.owner_email, email),
    sql`exists (select 1 from ${pageViewers} where ${pageViewers.slug} = ${pages.slug} and ${pageViewers.email} = ${email})`,
  )!;

export async function getPage(slug: string | undefined, email: string) {
  return slug
    ? getDb()
        .select()
        .from(pages)
        .where(and(eq(pages.slug, slug), live, visibleTo(email)))
        .get()
    : null;
}

// Only the owner changes who can see a page, or renames it once it's hidden.
export const isOwner = (page: { owner_email: string | null }, email: string) =>
  page.owner_email === email;

// Can this person see this page, deleted or not? For a page row already in hand.
export async function canSee(
  page: { slug: string; hidden: boolean; owner_email: string | null },
  email: string,
) {
  if (!page.hidden || page.owner_email === email) return true;
  const picked = await getDb()
    .select()
    .from(pageViewers)
    .where(and(eq(pageViewers.slug, page.slug), eq(pageViewers.email, email)))
    .get();
  return !!picked;
}

// The names of the people the owner picked.
export async function getViewerNames(slug: string) {
  const rows = await getDb()
    .select({ name: users.name })
    .from(pageViewers)
    .innerJoin(users, eq(users.email, pageViewers.email))
    .where(eq(pageViewers.slug, slug))
    .all();
  return rows.map((row) => row.name);
}

// Everyone who has signed in, by the name they picked, except the person asking.
export async function getOtherNames(email: string) {
  const rows = await getDb()
    .select({ name: users.name })
    .from(users)
    .where(ne(users.email, email))
    .orderBy(asc(users.name))
    .all();
  return rows.map((row) => row.name);
}

// Statements that replace who can see a page with the people named in the form. Names, never
// emails, so the form doesn't show anyone's address. Names that match nobody are ignored.
export async function viewerStatements(slug: string, names: string[], ownerEmail: string) {
  const db = getDb();
  const picked = names.length
    ? await db
        .select({ email: users.email })
        .from(users)
        .where(and(inArray(users.name, names), ne(users.email, ownerEmail)))
        .all()
    : [];
  const rows = picked.map(({ email }) => ({ slug, email }));
  const clear = db.delete(pageViewers).where(eq(pageViewers.slug, slug));
  return rows.length ? ([clear, db.insert(pageViewers).values(rows)] as const) : ([clear] as const);
}

export async function getAnyPage(slug: string | undefined) {
  return slug ? getDb().select().from(pages).where(eq(pages.slug, slug)).get() : null;
}

export function listPages(email: string) {
  return getDb()
    .select()
    .from(pages)
    .where(and(live, visibleTo(email)))
    .all();
}

// Live pages whose title or body contains the text. %, _ and \ in the input are
// escaped so they match themselves instead of acting as wildcards.
// Returns null when the search is too long: D1 rejects a LIKE pattern over 50 bytes.
export async function searchPages(q: string, email: string) {
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  if (new TextEncoder().encode(pattern).length > 50) return null;
  return getDb()
    .select({ slug: pages.slug, title: pages.title, body: pages.body })
    .from(pages)
    .where(
      and(
        live,
        visibleTo(email),
        or(
          sql`${pages.title} LIKE ${pattern} ESCAPE '\\'`,
          sql`${pages.body} LIKE ${pattern} ESCAPE '\\'`,
        ),
      ),
    )
    .all();
}

// An image can be seen by whoever uploaded it, and by anyone who can see a page that uses it.
// An image no page uses yet is its uploader's alone. Old images with no uploader on record
// stay open to everyone until a page they can't see uses them.
// One condition for a whole query, so the gallery and a single image both cost one query.
// GLOB is SQLite's exact match; the pattern is the same rule as usesImage in lib/image-use.ts.
const pageUsesImage = sql`(${pages.body} glob '*/img/' || ${images.id} || '[^0-9]*' or ${pages.body} glob '*/img/' || ${images.id})`;

export const imageVisibleTo = (email: string) =>
  or(
    eq(images.author_email, email),
    sql`exists (select 1 from ${pages} where ${live} and ${visibleTo(email)} and ${pageUsesImage})`,
    and(
      isNull(images.author_email),
      sql`not exists (select 1 from ${pages} where ${live} and ${pageUsesImage})`,
    ),
  )!;

// Where an old page address now points, if the page was renamed.
export async function getRedirect(slug: string | undefined) {
  return slug ? getDb().select().from(redirects).where(eq(redirects.from_slug, slug)).get() : null;
}

export async function getSlugs(email: string) {
  const rows = await getDb()
    .select({ slug: pages.slug })
    .from(pages)
    .where(and(live, visibleTo(email)))
    .all();
  return new Set(rows.map((row) => row.slug));
}

// What to show as the author: the writer's current name, so a rename shows everywhere,
// or the name typed when the row was written (rows from before sign-in have no email).
// Use it with .leftJoin(users, eq(users.email, table.author_email)).
export const shownAuthor = (written: SQLiteColumn) =>
  sql<string>`coalesce(${users.name}, ${written})`;

export function getRevisions(slug: string) {
  return getDb()
    .select({ ...getTableColumns(revisions), author: shownAuthor(revisions.author) })
    .from(revisions)
    .leftJoin(users, eq(users.email, revisions.author_email))
    .where(eq(revisions.slug, slug))
    .orderBy(desc(revisions.id))
    .all();
}

export function getComment(id: number) {
  return getDb().select().from(comments).where(eq(comments.id, id)).get();
}

export function getComments(slug: string) {
  return getDb()
    .select({ ...getTableColumns(comments), author: shownAuthor(comments.author) })
    .from(comments)
    .leftJoin(users, eq(users.email, comments.author_email))
    .where(eq(comments.slug, slug))
    .orderBy(asc(comments.id))
    .all();
}
