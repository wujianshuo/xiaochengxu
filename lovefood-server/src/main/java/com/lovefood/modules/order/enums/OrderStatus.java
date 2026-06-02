package com.lovefood.modules.order.enums;

public enum OrderStatus {
    PENDING("待处理"),
    NOTIFIED("已通知"),
    PROCESSING("处理中"),
    FINISHED("已完成"),
    CANCELLED("已取消"),
    TIMEOUT("超时关闭");

    private final String desc;

    OrderStatus(String desc) {
        this.desc = desc;
    }

    public String getDesc() {
        return desc;
    }

    public static boolean canTransition(OrderStatus from, OrderStatus to) {
        if (from == to) return false;
        return switch (from) {
            case PENDING -> to == NOTIFIED || to == TIMEOUT;
            case NOTIFIED -> to == PROCESSING || to == TIMEOUT;
            case PROCESSING -> to == FINISHED || to == CANCELLED;
            case FINISHED, CANCELLED, TIMEOUT -> false;
        };
    }
}