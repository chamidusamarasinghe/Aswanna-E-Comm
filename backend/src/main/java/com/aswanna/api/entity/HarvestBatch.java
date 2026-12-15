package com.aswanna.api.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class HarvestBatch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String cropName;

    @Column(nullable = false)
    private String variety;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private QualityGrade qualityGrade;

    @Column(nullable = false)
    private Double estimatedYieldKg;

    @Column(nullable = false)
    private Double availableKg;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal pricePerKg;

    @Column(nullable = false)
    private LocalDate expectedHarvestDate;

    @Column(nullable = false)
    private String districtHub;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BatchStatus status;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "farmer_id", nullable = false)
    private CommercialParty farmer;
}
