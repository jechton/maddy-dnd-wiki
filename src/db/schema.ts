import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const pages = sqliteTable("pages", {
  slug: text().primaryKey(),
  title: text().notNull(),
  body: text().notNull(),
  deleted_at: text(), // null = live, set to delete time when removed
});

export const revisions = sqliteTable("revisions", {
  id: integer().primaryKey(),
  slug: text().notNull(),
  body: text().notNull(),
  saved_at: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  author: text().notNull().default("unknown"),
});

export const comments = sqliteTable("comments", {
  id: integer().primaryKey(),
  slug: text().notNull(),
  body: text().notNull(),
  saved_at: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  author: text().notNull().default("unknown"),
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
  saved_at: text()
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  name: text(),
  deleted_at: text(), // null = live, set to delete time when removed
});

// Who signed in (email from Cloudflare Access) and the name shown on their edits.
export const users = sqliteTable("users", {
  email: text().primaryKey(), // normalized, see lib/email.ts
  name: text().notNull().unique(),
});
