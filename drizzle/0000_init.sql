CREATE TABLE `incidents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`location` text NOT NULL,
	`description` text NOT NULL,
	`severity` text NOT NULL,
	`occurred_at` integer NOT NULL,
	`submitted_by` integer NOT NULL,
	`submitted_at` integer NOT NULL,
	`status` text DEFAULT 'submitted' NOT NULL,
	`resolution_note` text,
	FOREIGN KEY (`submitted_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "incidents_type_check" CHECK("incidents"."type" IN ('vehicle_collision', 'mechanical_failure', 'cargo_damage', 'near_miss', 'other')),
	CONSTRAINT "incidents_severity_check" CHECK("incidents"."severity" IN ('low', 'medium', 'high', 'critical')),
	CONSTRAINT "incidents_status_check" CHECK("incidents"."status" IN ('submitted', 'under_review', 'resolved', 'dismissed'))
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT "users_role_check" CHECK("users"."role" IN ('driver', 'manager'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);