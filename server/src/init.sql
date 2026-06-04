DROP DATABASE IF EXISTS `love_sql`;
CREATE DATABASE `love_sql` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `love_sql`;

-- 1. 用户表
CREATE TABLE IF NOT EXISTS `user` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `openid` VARCHAR(128) NOT NULL UNIQUE,
  `nickname` VARCHAR(64) NOT NULL,
  `avatar` VARCHAR(255),
  `partner_id` INT DEFAULT NULL,
  `points` INT DEFAULT 0,
  `exp` INT DEFAULT 0,
  `level` INT DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. 情侣关系表
CREATE TABLE IF NOT EXISTS `couple` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user1_id` INT NOT NULL,
  `user2_id` INT NOT NULL,
  `start_date` DATE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. 点单表（做饭/奶茶）
CREATE TABLE IF NOT EXISTS `order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `couple_id` INT NOT NULL,
  `type` ENUM('food', 'milktea') NOT NULL,
  `item_name` VARCHAR(128) NOT NULL,
  `creator_id` INT NOT NULL,
  `receiver_id` INT NOT NULL,
  `status` TINYINT DEFAULT 0 COMMENT '0:待接单, 1:制作中, 2:已完成',
  `is_urged` INT DEFAULT 0 COMMENT '被催单次数',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. 家庭物资管理表
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `couple_id` INT NOT NULL,
  `item_name` VARCHAR(128) NOT NULL,
  `quantity` INT DEFAULT 1,
  `location` VARCHAR(64) COMMENT '存放位置',
  `category` VARCHAR(64) COMMENT '标签分类',
  `expire_date` DATE,
  `image_url` VARCHAR(255),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. 愿望券表
CREATE TABLE IF NOT EXISTS `voucher` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `couple_id` INT NOT NULL,
  `title` VARCHAR(128) NOT NULL,
  `cost_points` INT NOT NULL,
  `status` TINYINT DEFAULT 0 COMMENT '0:未兑换, 1:已使用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. 系统任务配置表
CREATE TABLE IF NOT EXISTS `task` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `type` ENUM('daily', 'achievement') NOT NULL,
  `title` VARCHAR(128) NOT NULL,
  `points_reward` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. 留言板表
CREATE TABLE IF NOT EXISTS `message` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `couple_id` INT NOT NULL,
  `sender_id` INT NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. 每日打卡任务表
CREATE TABLE IF NOT EXISTS `daily_task` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `couple_id` INT NOT NULL,
  `task_name` VARCHAR(255) NOT NULL,
  `is_completed` TINYINT(1) DEFAULT 0,
  `reward_points` INT DEFAULT 10,
  `task_date` DATE NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`couple_id`) REFERENCES `couple`(`id`)
);
