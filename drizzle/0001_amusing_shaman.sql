CREATE TABLE `comments` (
	`id` integer PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`body` text NOT NULL,
	`saved_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`author` text DEFAULT 'unknown' NOT NULL
);
--> statement-breakpoint
ALTER TABLE `revisions` ADD `author` text DEFAULT 'unknown' NOT NULL;