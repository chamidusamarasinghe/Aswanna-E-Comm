package com.aswanna.api.repository;

import com.aswanna.api.entity.CommercialParty;
import com.aswanna.api.entity.PartyRole;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CommercialPartyRepository extends JpaRepository<CommercialParty, Long> {
    boolean existsByEmail(String email);

    Optional<CommercialParty> findByEmail(String email);

    List<CommercialParty> findByRole(PartyRole role);
}
