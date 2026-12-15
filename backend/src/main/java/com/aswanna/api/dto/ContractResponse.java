package com.aswanna.api.dto;

import com.aswanna.api.entity.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * A contract with everything the app shows on the details screen: the crop,
 * both parties' contacts, the money and when each step happened.
 */
public record ContractResponse(
    Long id, Long batchId, Long buyerId, Double contractedKg, BigDecimal lockedUnitPrice,
    BigDecimal totalAmount, BigDecimal advanceDeposit, ContractStatus contractStatus,
    LocalDateTime createdAt, PaymentStatus paymentStatus, Integer ratingStars, String ratingComment,
    // Added for the details screen
    BigDecimal balanceOnDelivery, String cropName, String variety, java.time.LocalDate expectedHarvestDate,
    String districtHub, Long farmerId, String farmerName, String farmerPhone, String farmerEmail,
    String buyerName, String buyerPhone, String buyerEmail,
    LocalDateTime depositPaidAt, LocalDateTime confirmedAt, LocalDateTime deliveredAt,
    LocalDateTime cancelledAt, LocalDateTime ratedAt
) {
    public static ContractResponse from(ForwardContract contract) {
        HarvestBatch batch = contract.getHarvestBatch();
        CommercialParty farmer = batch.getFarmer();
        CommercialParty buyer = contract.getBuyer();
        return new ContractResponse(contract.getId(), batch.getId(),
                buyer.getId(), contract.getContractedKg(), contract.getLockedUnitPrice(),
                contract.getTotalAmount(), contract.getAdvanceDeposit(), contract.getContractStatus(),
                contract.getCreatedAt(), contract.getPaymentStatusOrPending(), contract.getRatingStars(),
                contract.getRatingComment(),
                contract.getTotalAmount().subtract(contract.getAdvanceDeposit()),
                batch.getCropName(), batch.getVariety(), batch.getExpectedHarvestDate(), batch.getDistrictHub(),
                farmer == null ? null : farmer.getId(), farmer == null ? null : farmer.getName(),
                farmer == null ? null : farmer.getPhone(), farmer == null ? null : farmer.getEmail(),
                buyer.getName(), buyer.getPhone(), buyer.getEmail(),
                contract.getDepositPaidAt(), contract.getConfirmedAt(), contract.getDeliveredAt(),
                contract.getCancelledAt(), contract.getRatedAt());
    }
}
