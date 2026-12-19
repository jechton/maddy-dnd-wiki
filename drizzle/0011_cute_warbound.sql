CREATE TABLE `page_viewers` (
	`slug` text NOT NULL,
	`email` text NOT NULL,
	PRIMARY KEY(`slug`, `email`)
);
--> statement-breakpoint
ALTER TABLE `pages` ADD `hidden` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `pages` ADD `owner_email` text;