-- Add local authentication columns to the users table.
-- `username` is used as a human-readable login identifier for local accounts.
-- `passwordHash` stores the PBKDF2/HMAC-SHA512 derived key (salt:hash format).

ALTER TABLE `users`
  ADD COLUMN `username` varchar(50) UNIQUE,
  ADD COLUMN `passwordHash` varchar(256);
--> statement-breakpoint
CREATE INDEX `username_idx` ON `users` (`username`);
