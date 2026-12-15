package com.aswanna.api.controller;

import com.aswanna.api.dto.NotificationResponse;
import com.aswanna.api.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

/** In-app notifications. These need the login token (or the API key), even for GET. */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationService notifications;

    @GetMapping("/parties/{partyId}/notifications")
    public List<NotificationResponse> list(@PathVariable Long partyId) {
        return notifications.list(partyId);
    }

    @GetMapping("/parties/{partyId}/notifications/unread-count")
    public Map<String, Long> unreadCount(@PathVariable Long partyId) {
        return Map.of("unread", notifications.unreadCount(partyId));
    }

    @PatchMapping("/notifications/{id}/read")
    public NotificationResponse markRead(@PathVariable Long id) {
        return notifications.markRead(id);
    }

    @PatchMapping("/parties/{partyId}/notifications/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllRead(@PathVariable Long partyId) {
        notifications.markAllRead(partyId);
    }
}
