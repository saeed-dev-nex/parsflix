-- Series support for comments & ratings (columns existed only as
-- commented placeholders in the schema).
ALTER TABLE `comments` ADD COLUMN `seriesId` VARCHAR(191) NULL;
ALTER TABLE `comments` ADD CONSTRAINT `comments_seriesId_fkey` FOREIGN KEY (`seriesId`) REFERENCES `series`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX `comments_seriesId_idx` ON `comments`(`seriesId`);
ALTER TABLE `ratings` ADD COLUMN `seriesId` VARCHAR(191) NULL;
ALTER TABLE `ratings` ADD CONSTRAINT `ratings_seriesId_fkey` FOREIGN KEY (`seriesId`) REFERENCES `series`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX `ratings_seriesId_idx` ON `ratings`(`seriesId`);
CREATE UNIQUE INDEX `ratings_userId_seriesId_key` ON `ratings`(`userId`, `seriesId`);

-- Credit characterName: normalize NULL -> '' so the unique index actually
-- applies (MySQL treats NULLs as distinct in unique indexes).
UPDATE `movie_credits` SET `characterName` = '' WHERE `characterName` IS NULL;
UPDATE `series_credits` SET `characterName` = '' WHERE `characterName` IS NULL;
ALTER TABLE `movie_credits` MODIFY `characterName` VARCHAR(191) NOT NULL DEFAULT '';
ALTER TABLE `series_credits` MODIFY `characterName` VARCHAR(191) NOT NULL DEFAULT '';

-- Public list/search performance.
CREATE INDEX `movies_status_popularity_idx` ON `movies`(`status`, `popularity`);
CREATE INDEX `series_status_popularity_idx` ON `series`(`status`, `popularity`);
CREATE FULLTEXT INDEX `movies_title_originalTitle_description_fulltext_idx` ON `movies`(`title`, `originalTitle`, `description`);
