import { sql } from "drizzle-orm";
import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const pages = sqliteTable("pages", {
  slug: text().primaryKey(),
  title: text().notNull(),
  body: text().notNull(),
  deleted_at: text(), // null = live, set to delete time when removed
  // A hidden page is seen only by its owner and the people in page_viewers. Pages made before
  // this existed have no owner and are never hidden.
  hidden: integer({ mode: "boolean" }).notNull().default(false),
  owner_email: text(),
});

// Who the owner picked to see a hidden page. They can also edit it.
export const pageViewers = sqliteTable(
  "page_viewers",
  {
    slug: text().notNull(),
    email: text().notNull(),
  },
  (table) => [primaryKey({ columns: [table.slug, table.email] })],
);

export const revisions = sqliteTable("revisions", {
  id: integer().primaryKey(),
  slug: text().notNull(),
  body: text().notNull(),
  saved_at: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  // author = the name typed or picked when it was written. author_email = who wrote it (null before
  // sign-in); pages show that person's current name and fall back to author.
  author: text().notNull().default("unknown"),
  author_email: text(),
});

export const comments = sqliteTable("comments", {
  id: integer().primaryKey(),
  slug: text().notNull(),
  body: text().notNull(),
  saved_at: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  author: text().notNull().default("unknown"),
  author_email: text(),
  parent_id: integer(), // null = top-level comment, otherwise the id of the comment it replies to
});

export const redirects = sqliteTable("redirects", {
  from_slug: text().primaryKey(), // old address
  to_slug: text().notNull(), // new address
});

export const images = sqliteTable("images", {
  id: integer().primaryKey(),
  content_type: text().notNull(),
  data: text().notNull(), // the image as base64
  author: text().notNull().default("unknown"),
  author_email: text(),
  saved_at: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  name: text(),
});

// Who signed in (email from Cloudflare Access) and the name shown on their edits.
export const users = sqliteTable("users", {
  email: text().primaryKey(), // normalized, see lib/email.ts
  name: text().notNull().unique(),
});
