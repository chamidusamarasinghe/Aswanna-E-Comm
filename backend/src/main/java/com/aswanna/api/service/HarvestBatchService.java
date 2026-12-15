package com.aswanna.api.service;

import com.aswanna.api.dto.*;
import com.aswanna.api.entity.*;
import com.aswanna.api.exception.BadRequestException;
import com.aswanna.api.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import com.aswanna.api.repository.ForwardContractRepository;
import com.aswanna.api.repository.HarvestBatchRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import com.aswanna.api.security.RequestActor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class HarvestBatchService {
    private final HarvestBatchRepository batches;
    private final ForwardContractRepository contracts;
    private final CommercialPartyService parties;

    @Transactional
    public BatchResponse create(CreateBatchRequest request) {
        RequestActor.requireOwner(request.farmerId(), "You can only list harvests for yourself.");
        HarvestBatch batch = new HarvestBatch();
        batch.setFarmer(parties.requireRole(request.farmerId(), PartyRole.FARMER));
        batch.setCropName(request.cropName().trim());
        batch.setVariety(request.variety().trim());
        batch.setQualityGrade(request.qualityGrade());
        batch.setEstimatedYieldKg(request.estimatedYieldKg());
        batch.setPricePerKg(request.pricePerKg());
        batch.setExpectedHarvestDate(request.expectedHarvestDate());
        batch.setDistrictHub(request.districtHub().trim());
        setAvailability(batch, BigDecimal.valueOf(request.estimatedYieldKg()));
        return BatchResponse.from(batches.save(batch));
    }

    public List<BatchResponse> list(String crop, String hub, BigDecimal maxPrice,
                                    LocalDate fromDate, LocalDate toDate) {
        if (maxPrice != null && maxPrice.signum() < 0) {
            throw new BadRequestException("maxPrice must be zero or greater.");
        }
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BadRequestException("fromDate must be on or before toDate.");
        }
        return batches.search(crop, hub, maxPrice, fromDate, toDate).stream()
                .map(BatchResponse::from).toList();
    }

    public BatchResponse get(Long id) {
        return BatchResponse.from(batches.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Batch " + id + " was not found.")));
    }

    @Transactional
    public BatchResponse update(Long id, UpdateBatchRequest request) {
        HarvestBatch batch = findForUpdate(id);
        RequestActor.requireOwner(batch.getFarmer().getId(), "You can only edit your own harvests.");
        BigDecimal reserved = BigDecimal.valueOf(batch.getEstimatedYieldKg())
                .subtract(BigDecimal.valueOf(batch.getAvailableKg()));
        BigDecimal available = BigDecimal.valueOf(request.estimatedYieldKg()).subtract(reserved);
        if (available.signum() < 0) {
            throw new BadRequestException("Estimated yield cannot be lower than the contracted quantity.");
        }

        batch.setCropName(request.cropName().trim());
        batch.setVariety(request.variety().trim());
        batch.setQualityGrade(request.qualityGrade());
        batch.setEstimatedYieldKg(request.estimatedYieldKg());
        batch.setPricePerKg(request.pricePerKg());
        batch.setExpectedHarvestDate(request.expectedHarvestDate());
        batch.setDistrictHub(request.districtHub().trim());
        setAvailability(batch, available);
        return BatchResponse.from(batch);
    }

    @Transactional
    public void delete(Long id) {
        HarvestBatch batch = findForUpdate(id);
        RequestActor.requireOwner(batch.getFarmer().getId(), "You can only delete your own harvests.");
        if (contracts.existsByHarvestBatchId(id)) {
            throw new BadRequestException("A batch with contract history cannot be deleted.");
        }
        batches.delete(batch);
    }

    HarvestBatch findForUpdate(Long id) {
        return batches.findForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Batch " + id + " was not found."));
    }

    void setAvailability(HarvestBatch batch, BigDecimal available) {
        batch.setAvailableKg(available.doubleValue());
        batch.setStatus(available.signum() == 0 ? BatchStatus.FULLY_BOOKED : BatchStatus.OPEN);
    }
}
