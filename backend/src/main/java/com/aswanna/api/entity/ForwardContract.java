package com.aswanna.api.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class ForwardContract {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "harvest_batch_id", nullable = false)
    private HarvestBatch harvestBatch;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "buyer_id", nullable = false)
    private CommercialParty buyer;

    @Column(nullable = false)
    private Double contractedKg;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal lockedUnitPrice;

    @Column(nullable = false, precision = 22, scale = 2)
    private BigDecimal totalAmount;

    @Column(nullable = false, precision = 22, scale = 2)
    private BigDecimal advanceDeposit;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ContractStatus contractStatus;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    // Nullable so existing rows survive the schema update; null means DEPOSIT_PENDING.
    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    // The buyer's 1-5 rating of the farmer, given once after delivery.
    private Integer ratingStars;

    @Column(length = 500)
    private String ratingComment;

    // When each step happened, for the timeline in the app (null = not yet, or older rows)
    private LocalDateTime depositPaidAt;
    private LocalDateTime confirmedAt;
    private LocalDateTime deliveredAt;
    private LocalDateTime cancelledAt;
    private LocalDateTime ratedAt;

    public PaymentStatus getPaymentStatusOrPending() {
        return paymentStatus == null ? PaymentStatus.DEPOSIT_PENDING : paymentStatus;
    }
}
