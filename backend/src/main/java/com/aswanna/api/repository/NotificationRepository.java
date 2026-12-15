package com.aswanna.api.repository;

import com.aswanna.api.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findTop100ByPartyIdOrderByCreatedAtDescIdDesc(Long partyId);

    List<Notification> findByPartyIdAndReadFalse(Long partyId);

    long countByPartyIdAndReadFalse(Long partyId);
}
