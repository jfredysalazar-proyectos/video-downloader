CREATE TABLE `download_queue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`videoUrl` text NOT NULL,
	`platform` enum('tiktok','youtube','facebook') NOT NULL,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`videoTitle` text,
	`videoThumbnail` text,
	`videoDuration` int,
	`downloadUrl` text,
	`quality` varchar(50),
	`fileSize` varchar(50),
	`errorMessage` text,
	`retryCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp,
	CONSTRAINT `download_queue_id` PRIMARY KEY(`id`)
);
