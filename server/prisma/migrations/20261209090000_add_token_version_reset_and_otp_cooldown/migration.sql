-- Session revocation support: bump tokenVersion to invalidate all JWTs.
ALTER TABLE `users` ADD COLUMN `tokenVersion` INTEGER NOT NULL DEFAULT 0;
-- Password recovery flow (hashed token + expiry).
ALTER TABLE `users` ADD COLUMN `passwordResetToken` VARCHAR(191) NULL;
ALTER TABLE `users` ADD COLUMN `passwordResetExpires` DATETIME(3) NULL;
CREATE UNIQUE INDEX `users_passwordResetToken_key` ON `users`(`passwordResetToken`);
-- OTP resend cooldown: last time an activation code was issued.
ALTER TABLE `users` ADD COLUMN `activationLastSentAt` DATETIME(3) NULL;
