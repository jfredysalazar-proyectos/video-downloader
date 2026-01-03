CREATE TABLE `downloads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`platform` enum('tiktok','youtube','facebook') NOT NULL,
	`videoUrl` text NOT NULL,
	`videoTitle` text,
	`videoThumbnail` text,
	`videoDuration` int,
	`downloadUrl` text,
	`quality` varchar(20),
	`fileSize` varchar(50),
	`status` enum('pending','completed','failed') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `downloads_id` PRIMARY KEY(`id`)
);
