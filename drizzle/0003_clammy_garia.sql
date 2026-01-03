ALTER TABLE `download_queue` ADD `downloadType` enum('video','audio') DEFAULT 'video' NOT NULL;--> statement-breakpoint
ALTER TABLE `download_queue` ADD `formatId` varchar(50);