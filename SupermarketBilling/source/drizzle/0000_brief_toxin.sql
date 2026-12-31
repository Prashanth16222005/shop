CREATE TABLE `counters` (
	`owner` text PRIMARY KEY NOT NULL,
	`rev` integer NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ledger` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`seq` integer NOT NULL,
	`day` text NOT NULL,
	`customer` text NOT NULL,
	`kind` text NOT NULL,
	`data` text NOT NULL,
	`sms` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `by_day` ON `ledger` (`owner`,`day`,`seq`);--> statement-breakpoint
CREATE INDEX `by_customer` ON `ledger` (`owner`,`customer`,`seq`);--> statement-breakpoint
CREATE INDEX `sequence` ON `ledger` (`owner`,`seq`);