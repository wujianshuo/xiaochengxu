-- ============================================
-- LoveFood Agent MVP Database Schema
-- MySQL 8.0+
-- ============================================

CREATE DATABASE IF NOT EXISTS lovefood DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lovefood;

-- 1. 用户表
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `openid` VARCHAR(64) NOT NULL COMMENT '微信openid',
    `unionid` VARCHAR(64) DEFAULT NULL COMMENT '微信unionid',
    `nickname` VARCHAR(64) DEFAULT NULL COMMENT '昵称',
    `avatar` VARCHAR(512) DEFAULT NULL COMMENT '头像URL',
    `gender` TINYINT DEFAULT 0 COMMENT '0未知/1男/2女',
    `role` VARCHAR(20) DEFAULT NULL COMMENT 'GIRLFRIEND/BOYFRIEND',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_openid` (`openid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 2. 菜品分类表
DROP TABLE IF EXISTS `food_category`;
CREATE TABLE `food_category` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `name` VARCHAR(32) NOT NULL COMMENT '分类名',
    `icon` VARCHAR(64) DEFAULT NULL COMMENT '图标emoji',
    `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `deleted` TINYINT NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜品分类表';

-- 3. 菜品表
DROP TABLE IF EXISTS `food`;
CREATE TABLE `food` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `category_id` BIGINT NOT NULL COMMENT '分类ID',
    `name` VARCHAR(128) NOT NULL COMMENT '菜品名',
    `image` VARCHAR(512) DEFAULT NULL COMMENT '图片URL',
    `description` VARCHAR(512) DEFAULT NULL COMMENT '简介',
    `calories` INT DEFAULT NULL COMMENT '热量(kcal)',
    `difficulty` VARCHAR(16) DEFAULT NULL COMMENT '难度 EASY/MEDIUM/HARD',
    `cooking_time` INT DEFAULT NULL COMMENT '制作时间(分钟)',
    `ingredients` TEXT DEFAULT NULL COMMENT '食材JSON',
    `steps` TEXT DEFAULT NULL COMMENT '步骤JSON',
    `tips` VARCHAR(512) DEFAULT NULL COMMENT '小贴士',
    `hot_score` INT NOT NULL DEFAULT 0 COMMENT '热度分',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted` TINYINT NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    KEY `idx_category` (`category_id`),
    KEY `idx_hot_score` (`hot_score`),
    KEY `idx_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜品表';

-- 4. 奶茶品牌表
DROP TABLE IF EXISTS `milk_tea_brand`;
CREATE TABLE `milk_tea_brand` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `name` VARCHAR(64) NOT NULL COMMENT '品牌名',
    `logo` VARCHAR(512) DEFAULT NULL COMMENT '品牌logo',
    `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `deleted` TINYINT NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='奶茶品牌表';

-- 5. 奶茶表
DROP TABLE IF EXISTS `milk_tea`;
CREATE TABLE `milk_tea` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `brand_id` BIGINT NOT NULL COMMENT '品牌ID',
    `name` VARCHAR(128) NOT NULL COMMENT '奶茶名',
    `image` VARCHAR(512) DEFAULT NULL COMMENT '图片URL',
    `description` VARCHAR(512) DEFAULT NULL COMMENT '简介',
    `sweetness` VARCHAR(32) DEFAULT NULL COMMENT '推荐甜度',
    `ice_level` VARCHAR(32) DEFAULT NULL COMMENT '推荐冰度',
    `price` DECIMAL(10,2) DEFAULT NULL COMMENT '参考价格',
    `hot_score` INT NOT NULL DEFAULT 0 COMMENT '热度分',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted` TINYINT NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    KEY `idx_brand` (`brand_id`),
    KEY `idx_hot_score` (`hot_score`),
    KEY `idx_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='奶茶表';

-- 6. 心愿订单表
DROP TABLE IF EXISTS `wish_order`;
CREATE TABLE `wish_order` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `order_no` VARCHAR(32) NOT NULL COMMENT '订单号',
    `user_id` BIGINT NOT NULL COMMENT '发起人ID(女友)',
    `type` VARCHAR(20) NOT NULL COMMENT '类型 FOOD/MILK_TEA/SNACK/FRUIT/GIFT/OTHER',
    `title` VARCHAR(256) NOT NULL COMMENT '心愿标题',
    `content` TEXT DEFAULT NULL COMMENT '心愿描述',
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/NOTIFIED/PROCESSING/FINISHED/CANCELLED/TIMEOUT',
    `image` VARCHAR(512) DEFAULT NULL COMMENT '图片URL',
    `remark` VARCHAR(512) DEFAULT NULL COMMENT '备注',
    `notified_at` DATETIME DEFAULT NULL COMMENT '通知时间',
    `processing_at` DATETIME DEFAULT NULL COMMENT '处理时间',
    `finished_at` DATETIME DEFAULT NULL COMMENT '完成时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted` TINYINT NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_status` (`status`),
    KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='心愿订单表';

-- 7. AI分析结果表
DROP TABLE IF EXISTS `ai_result`;
CREATE TABLE `ai_result` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `order_id` BIGINT NOT NULL COMMENT '关联订单ID',
    `model` VARCHAR(64) DEFAULT NULL COMMENT 'AI模型',
    `suggestions` TEXT DEFAULT NULL COMMENT '推荐方案JSON',
    `raw_response` TEXT DEFAULT NULL COMMENT 'AI原始响应',
    `success` TINYINT NOT NULL DEFAULT 1 COMMENT '是否成功',
    `error_msg` VARCHAR(512) DEFAULT NULL COMMENT '错误信息',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI分析结果表';

-- 8. 通知日志表
DROP TABLE IF EXISTS `notify_log`;
CREATE TABLE `notify_log` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `order_id` BIGINT DEFAULT NULL COMMENT '关联订单ID',
    `receiver_id` BIGINT NOT NULL COMMENT '接收人ID',
    `type` VARCHAR(20) NOT NULL COMMENT 'CREATED/REMIND/COMPLETED/TIMEOUT',
    `title` VARCHAR(256) DEFAULT NULL COMMENT '通知标题',
    `content` VARCHAR(1024) DEFAULT NULL COMMENT '通知内容',
    `is_read` TINYINT NOT NULL DEFAULT 0 COMMENT '是否已读',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_receiver` (`receiver_id`),
    KEY `idx_order` (`order_id`),
    KEY `idx_is_read` (`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知日志表';

-- 9. 文件信息表
DROP TABLE IF EXISTS `file_info`;
CREATE TABLE `file_info` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `filename` VARCHAR(256) NOT NULL COMMENT '原始文件名',
    `object_name` VARCHAR(512) NOT NULL COMMENT 'MinIO对象名',
    `url` VARCHAR(512) NOT NULL COMMENT '访问URL',
    `size` BIGINT DEFAULT NULL COMMENT '文件大小(字节)',
    `content_type` VARCHAR(128) DEFAULT NULL COMMENT 'MIME类型',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `deleted` TINYINT NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_object_name` (`object_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文件信息表';

-- 插入默认分类数据
INSERT INTO `food_category` (`name`, `icon`, `sort_order`) VALUES
('中餐', '🥢', 1),
('西餐', '🍝', 2),
('日料', '🍣', 3),
('小吃', '🍢', 4),
('甜点', '🍰', 5),
('饮品', '🥤', 6),
('水果', '🍉', 7),
('其他', '🍽️', 99);

INSERT INTO `milk_tea_brand` (`name`, `sort_order`) VALUES
('喜茶', 1),
('奈雪的茶', 2),
('蜜雪冰城', 3),
('茶百道', 4),
('古茗', 5),
('霸王茶姬', 6),
('一点点', 7),
('CoCo都可', 8);