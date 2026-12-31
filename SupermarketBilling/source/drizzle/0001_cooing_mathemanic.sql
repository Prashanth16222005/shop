CREATE TABLE `receipt_links` (
	`digest` text PRIMARY KEY NOT NULL,
	`sale` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `receipt_expiry` ON `receipt_links` (`expires`);