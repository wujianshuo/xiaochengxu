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

-- 插入默认测试用户
INSERT INTO `user` (`openid`, `nickname`, `avatar`, `gender`, `role`) VALUES
('default_dev_user', '测试女友', NULL, 2, 'GIRLFRIEND');

-- 插入示例菜品数据
INSERT INTO `food` (`category_id`, `name`, `description`, `calories`, `difficulty`, `cooking_time`, `hot_score`) VALUES
(1, '红烧排骨', '浓油赤酱，入口即化的经典中餐', 450, 'MEDIUM', 60, 95),
(1, '番茄炒蛋', '家常必备，简单又美味', 180, 'EASY', 15, 90),
(1, '宫保鸡丁', '微辣鲜香，花生米点睛', 320, 'MEDIUM', 20, 88),
(1, '清蒸鲈鱼', '清淡鲜美，营养丰富', 200, 'EASY', 25, 85),
(1, '麻婆豆腐', '麻辣鲜香，下饭神器', 250, 'EASY', 15, 92),
(2, '意大利面', '经典肉酱意面，浓郁醇厚', 380, 'EASY', 25, 80),
(2, '牛排', '黑椒牛排配蔬菜沙拉', 550, 'MEDIUM', 30, 85),
(3, '三文鱼刺身', '新鲜三文鱼，入口即化', 280, 'EASY', 10, 88),
(3, '日式拉面', '浓厚豚骨汤底，筋道面条', 500, 'HARD', 120, 82),
(4, '炸鸡翅', '外酥里嫩，香脆可口', 400, 'EASY', 20, 91),
(4, '烤红薯', '软糯香甜，冬日暖心', 150, 'EASY', 45, 78),
(5, '提拉米苏', '浓郁咖啡味，丝滑口感', 350, 'MEDIUM', 60, 86),
(5, '草莓蛋糕', '新鲜草莓搭配奶油', 300, 'HARD', 90, 89);

-- 插入示例奶茶数据
INSERT INTO `milk_tea` (`brand_id`, `name`, `description`, `sweetness`, `ice_level`, `price`, `hot_score`) VALUES
(1, '多肉葡萄', '喜茶招牌，满满葡萄果肉', '少糖', '少冰', 29.00, 96),
(1, '芝芝莓莓', '草莓遇上芝士，甜蜜暴击', '标准', '少冰', 32.00, 93),
(2, '霸气芝士草莓', '奈雪经典，草莓控必点', '少糖', '正常', 28.00, 90),
(2, '鸭屎香宝藏茶', '凤凰单丛，回甘持久', '不加糖', '少冰', 25.00, 87),
(3, '柠檬水', '超大杯只要4块钱', '标准', '多冰', 4.00, 95),
(3, '蜜桃四季春', '清爽解渴，性价比之王', '标准', '正常', 6.00, 88),
(4, '杨枝甘露', '经典港式甜品茶饮版', '少糖', '少冰', 16.00, 91),
(5, '超级杯柠檬水', '古茗招牌柠檬茶', '少糖', '少冰', 12.00, 85),
(6, '伯牙绝弦', '霸王茶姬国风奶茶代表', '标准', '少冰', 16.00, 94),
(7, '波霸奶茶', 'Q弹波霸，浓香奶茶', '标准', '正常', 12.00, 82),
(8, '百香双响炮', 'CoCo经典，酸甜可口', '少糖', '少冰', 14.00, 80);

-- 10. 情侣关系绑定表
DROP TABLE IF EXISTS `couple_relation`;
CREATE TABLE `couple_relation` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user1_id` BIGINT NOT NULL COMMENT '用户1 ID',
    `user2_id` BIGINT NOT NULL COMMENT '用户2 ID',
    `status` VARCHAR(20) NOT NULL DEFAULT 'BOUND' COMMENT 'BOUND/UNBOUND',
    `anniversary_date` DATE DEFAULT NULL COMMENT '恋爱纪念日',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_users` (`user1_id`, `user2_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='情侣关系绑定表';

-- 11. 常规点餐订单表
DROP TABLE IF EXISTS `food_order`;
CREATE TABLE `food_order` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `order_no` VARCHAR(32) NOT NULL COMMENT '订单号',
    `user_id` BIGINT NOT NULL COMMENT '点餐人ID',
    `food_id` BIGINT NOT NULL COMMENT '菜品ID',
    `food_type` VARCHAR(20) NOT NULL DEFAULT 'FOOD' COMMENT 'FOOD/MILK_TEA',
    `remark` VARCHAR(256) DEFAULT NULL COMMENT '备注要求',
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING待接单/ACCEPTED制作中/FINISHED已出餐/REJECTED已拒绝',
    `reject_reason` VARCHAR(128) DEFAULT NULL COMMENT '拒单理由',
    `score` INT DEFAULT NULL COMMENT '打分(1-5)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='常规点餐订单表';

-- 12. 家庭百宝箱（库存表）
DROP TABLE IF EXISTS `household_item`;
CREATE TABLE `household_item` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `couple_id` BIGINT NOT NULL COMMENT '所属情侣ID',
    `name` VARCHAR(64) NOT NULL COMMENT '物品名称',
    `location` VARCHAR(128) DEFAULT NULL COMMENT '存放位置',
    `quantity` INT NOT NULL DEFAULT 1 COMMENT '当前数量',
    `threshold` INT DEFAULT 0 COMMENT '预警阈值',
    `image` VARCHAR(512) DEFAULT NULL COMMENT '物品图片',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_couple_id` (`couple_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='家庭百宝箱（库存表）';

-- 13. 家务/待办任务表
DROP TABLE IF EXISTS `chore_task`;
CREATE TABLE `chore_task` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `couple_id` BIGINT NOT NULL COMMENT '所属情侣ID',
    `creator_id` BIGINT NOT NULL COMMENT '发布人ID',
    `assignee_id` BIGINT DEFAULT NULL COMMENT '认领人ID',
    `title` VARCHAR(128) NOT NULL COMMENT '任务标题',
    `points` INT NOT NULL DEFAULT 10 COMMENT '奖励积分',
    `status` VARCHAR(20) NOT NULL DEFAULT 'TODO' COMMENT 'TODO/DOING/DONE',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_couple_id` (`couple_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='家务/待办任务表';

-- 14. 积分变动记录表
DROP TABLE IF EXISTS `point_record`;
CREATE TABLE `point_record` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `amount` INT NOT NULL COMMENT '变动数量(正负)',
    `reason` VARCHAR(128) NOT NULL COMMENT '变动原因',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分变动记录表';

-- 15. 虚拟冰箱贴留言板
DROP TABLE IF EXISTS `fridge_magnet`;
CREATE TABLE `fridge_magnet` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `couple_id` BIGINT NOT NULL,
    `creator_id` BIGINT NOT NULL,
    `content` VARCHAR(512) NOT NULL COMMENT '留言内容',
    `color` VARCHAR(32) DEFAULT '#FFD700' COMMENT '便利贴颜色',
    `is_read` TINYINT NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_couple_id` (`couple_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='虚拟冰箱贴留言板';

-- 16. 恋爱地图打卡
DROP TABLE IF EXISTS `love_map_marker`;
CREATE TABLE `love_map_marker` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `couple_id` BIGINT NOT NULL,
    `creator_id` BIGINT NOT NULL,
    `title` VARCHAR(128) NOT NULL,
    `address` VARCHAR(256) DEFAULT NULL,
    `longitude` DECIMAL(10,6) DEFAULT NULL,
    `latitude` DECIMAL(10,6) DEFAULT NULL,
    `image` VARCHAR(512) DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_couple_id` (`couple_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='恋爱地图打卡';

-- 17. 时光邮局 (胶囊信件)
DROP TABLE IF EXISTS `time_capsule`;
CREATE TABLE `time_capsule` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `couple_id` BIGINT NOT NULL,
    `sender_id` BIGINT NOT NULL,
    `receiver_id` BIGINT NOT NULL,
    `content` TEXT NOT NULL,
    `unlock_time` DATETIME NOT NULL COMMENT '解锁时间',
    `is_unlocked` TINYINT NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_couple_id` (`couple_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='时光邮局';

-- 18. 每日灵魂拷问问答
DROP TABLE IF EXISTS `couple_quiz`;
CREATE TABLE `couple_quiz` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `couple_id` BIGINT NOT NULL,
    `question_date` DATE NOT NULL,
    `question_text` VARCHAR(256) NOT NULL,
    `user1_answer` VARCHAR(512) DEFAULT NULL,
    `user2_answer` VARCHAR(512) DEFAULT NULL,
    `is_both_answered` TINYINT NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_couple_date` (`couple_id`, `question_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='每日一问';

-- 19. 赛博宠物
DROP TABLE IF EXISTS `virtual_pet`;
CREATE TABLE `virtual_pet` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `couple_id` BIGINT NOT NULL,
    `name` VARCHAR(64) NOT NULL,
    `type` VARCHAR(32) NOT NULL COMMENT 'CAT/DOG/TREE',
    `level` INT NOT NULL DEFAULT 1,
    `exp` INT NOT NULL DEFAULT 0,
    `health` INT NOT NULL DEFAULT 100,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_couple_id` (`couple_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='赛博宠物';

-- 20. 另一半专属档案 (尺码与医疗)
DROP TABLE IF EXISTS `partner_profile`;
CREATE TABLE `partner_profile` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL COMMENT '所属用户',
    `shoe_size` VARCHAR(32) DEFAULT NULL,
    `ring_size` VARCHAR(32) DEFAULT NULL,
    `clothes_size` VARCHAR(32) DEFAULT NULL,
    `blood_type` VARCHAR(16) DEFAULT NULL,
    `allergies` VARCHAR(256) DEFAULT NULL,
    `period_cycle` INT DEFAULT 28 COMMENT '生理期周期(天)',
    `last_period_date` DATE DEFAULT NULL COMMENT '上次生理期',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='身材与医疗档案';

-- 21. 爱情公约
DROP TABLE IF EXISTS `love_contract`;
CREATE TABLE `love_contract` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `couple_id` BIGINT NOT NULL,
    `content` TEXT NOT NULL,
    `user1_signed` TINYINT NOT NULL DEFAULT 0,
    `user2_signed` TINYINT NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_couple_id` (`couple_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='爱情公约';