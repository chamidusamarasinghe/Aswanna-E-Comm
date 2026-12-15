package com.aswanna.api.service;

import com.aswanna.api.dto.NotificationResponse;
import com.aswanna.api.entity.CommercialParty;
import com.aswanna.api.entity.Notification;
import com.aswanna.api.exception.ResourceNotFoundException;
import com.aswanna.api.repository.NotificationRepository;
import com.aswanna.api.security.RequestActor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NotificationService {
    private final NotificationRepository notifications;

    /** Saves a message for a party. Called by the contract service on each event. */
    @Transactional
    public void send(CommercialParty party, String message, Long contractId) {
        Notification notification = new Notification();
        notification.setParty(party);
        notification.setMessage(message.length() > 300 ? message.substring(0, 300) : message);
        notification.setContractId(contractId);
        notification.setRead(false);
        notification.setCreatedAt(LocalDateTime.now(ZoneId.of("Asia/Colombo")));
        notifications.save(notification);
    }

    /** Newest first. Only the party itself (or the API key) may read them. */
    public List<NotificationResponse> list(Long partyId) {
        RequestActor.requireOwner(partyId, "You can only see your own notifications.");
        return notifications.findTop100ByPartyIdOrderByCreatedAtDescIdDesc(partyId).stream()
                .map(NotificationResponse::from).toList();
    }

    public long unreadCount(Long partyId) {
        RequestActor.requireOwner(partyId, "You can only see your own notifications.");
        return notifications.countByPartyIdAndReadFalse(partyId);
    }

    @Transactional
    public NotificationResponse markRead(Long id) {
        Notification notification = notifications.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification " + id + " was not found."));
        RequestActor.requireOwner(notification.getParty().getId(), "This is not your notification.");
        notification.setRead(true);
        return NotificationResponse.from(notification);
    }

    @Transactional
    public void markAllRead(Long partyId) {
        RequestActor.requireOwner(partyId, "You can only change your own notifications.");
        notifications.findByPartyIdAndReadFalse(partyId).forEach(n -> n.setRead(true));
    }
}
