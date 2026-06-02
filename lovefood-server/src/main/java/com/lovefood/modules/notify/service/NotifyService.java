package com.lovefood.modules.notify.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.lovefood.modules.notify.entity.NotifyLog;
import com.lovefood.modules.notify.mapper.NotifyLogMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotifyService extends ServiceImpl<NotifyLogMapper, NotifyLog> {

    public IPage<NotifyLog> page(Long receiverId, int current, int size) {
        Page<NotifyLog> page = new Page<>(current, size);
        LambdaQueryWrapper<NotifyLog> wrapper = new LambdaQueryWrapper<>();
        if (receiverId != null) {
            wrapper.eq(NotifyLog::getReceiverId, receiverId);
        }
        wrapper.orderByDesc(NotifyLog::getCreatedAt);
        return page(page, wrapper);
    }

    public long getUnreadCount(Long receiverId) {
        LambdaQueryWrapper<NotifyLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(NotifyLog::getReceiverId, receiverId)
                .eq(NotifyLog::getIsRead, 0);
        return count(wrapper);
    }

    public void markAsRead(Long id) {
        NotifyLog notify = getById(id);
        if (notify != null) {
            notify.setIsRead(1);
            updateById(notify);
        }
    }
}