package com.aswanna.api.dto;

import com.aswanna.api.entity.Notification;
import java.time.LocalDateTime;

public record NotificationResponse(Long id, String message, Long contractId, boolean read, LocalDateTime createdAt) {
    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(notification.getId(), notification.getMessage(),
                notification.getContractId(), notification.isRead(), notification.getCreatedAt());
    }
}
