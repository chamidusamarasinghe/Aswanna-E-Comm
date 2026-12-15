package com.aswanna.api.repository;

import com.aswanna.api.entity.ForwardContract;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ForwardContractRepository extends JpaRepository<ForwardContract, Long> {
    List<ForwardContract> findByBuyerId(Long buyerId);

    List<ForwardContract> findByHarvestBatchFarmerId(Long farmerId);

    boolean existsByHarvestBatchId(Long batchId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select contract from ForwardContract contract where contract.id = :id")
    Optional<ForwardContract> findForUpdate(@Param("id") Long id);

    /** Average stars and number of ratings a farmer received across their batches' contracts. */
    @Query("""
            select avg(contract.ratingStars) as average, count(contract.ratingStars) as count
            from ForwardContract contract
            where contract.harvestBatch.farmer.id = :farmerId and contract.ratingStars is not null
            """)
    RatingSummary ratingSummary(@Param("farmerId") Long farmerId);

    interface RatingSummary {
        Double getAverage();

        Long getCount();
    }
}
