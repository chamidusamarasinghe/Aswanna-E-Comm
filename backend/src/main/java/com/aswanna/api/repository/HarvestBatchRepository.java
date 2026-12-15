package com.aswanna.api.repository;

import com.aswanna.api.entity.HarvestBatch;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HarvestBatchRepository extends JpaRepository<HarvestBatch, Long> {
    @Query("""
            select batch from HarvestBatch batch
            where (:crop is null or lower(batch.cropName) = lower(:crop))
              and (:hub is null or lower(batch.districtHub) = lower(:hub))
              and (:maxPrice is null or batch.pricePerKg <= :maxPrice)
              and (:fromDate is null or batch.expectedHarvestDate >= :fromDate)
              and (:toDate is null or batch.expectedHarvestDate <= :toDate)
            order by batch.expectedHarvestDate
            """)
    List<HarvestBatch> search(@Param("crop") String crop, @Param("hub") String hub,
                              @Param("maxPrice") BigDecimal maxPrice,
                              @Param("fromDate") LocalDate fromDate, @Param("toDate") LocalDate toDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select batch from HarvestBatch batch where batch.id = :id")
    Optional<HarvestBatch> findForUpdate(@Param("id") Long id);
}
