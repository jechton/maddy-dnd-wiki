-- Deleting an image is permanent now. Remove what was already in the trash first,
-- or those images would come back as live ones when the column goes.
DELETE FROM `images` WHERE `deleted_at` IS NOT NULL;--> statement-breakpoint
ALTER TABLE `images` DROP COLUMN `deleted_at`;
