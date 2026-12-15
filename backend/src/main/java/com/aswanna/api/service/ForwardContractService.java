package com.aswanna.api.service;

import com.aswanna.api.dto.*;
import com.aswanna.api.entity.*;
import com.aswanna.api.exception.BadRequestException;
import com.aswanna.api.exception.ResourceNotFoundException;
import com.aswanna.api.repository.ForwardContractRepository;
import com.aswanna.api.security.RequestActor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ForwardContractService {
    private static final BigDecimal DEPOSIT_RATE = new BigDecimal("0.30");
    private static final ZoneId COLOMBO = ZoneId.of("Asia/Colombo");
    private final ForwardContractRepository contracts;
    private final CommercialPartyService parties;
    private final HarvestBatchService batches;
    private final NotificationService notifications;

    @Transactional
    public ContractResponse create(CreateContractRequest request) {
        RequestActor.requireOwner(request.buyerId(), "You can only pre-order for yourself.");
        CommercialParty buyer = parties.requireRole(request.buyerId(), PartyRole.HORECA_BUYER);

        // Hold the batch row lock until the reservation and contract commit together.
        HarvestBatch batch = batches.findForUpdate(request.batchId());
        BigDecimal quantity = BigDecimal.valueOf(request.contractedKg());
        BigDecimal available = BigDecimal.valueOf(batch.getAvailableKg()).subtract(quantity);
        if (available.signum() < 0) {
            throw new BadRequestException("The batch has insufficient available kilograms.");
        }
        batches.setAvailability(batch, available);

        BigDecimal unitPrice = batch.getPricePerKg();
        BigDecimal total = quantity.multiply(unitPrice).setScale(2, RoundingMode.HALF_UP);
        BigDecimal deposit = total.multiply(DEPOSIT_RATE).setScale(2, RoundingMode.HALF_UP);

        ForwardContract contract = new ForwardContract();
        contract.setHarvestBatch(batch);
        contract.setBuyer(buyer);
        contract.setContractedKg(request.contractedKg());
        contract.setLockedUnitPrice(unitPrice);
        contract.setTotalAmount(total);
        contract.setAdvanceDeposit(deposit);
        contract.setContractStatus(ContractStatus.PRE_ORDERED);
        contract.setPaymentStatus(PaymentStatus.DEPOSIT_PENDING);
        contract.setCreatedAt(now());
        ForwardContract saved = contracts.save(contract);

        notify(batch.getFarmer(), "New pre-order: " + kg(saved) + " of " + batch.getCropName()
                + " from " + buyer.getName() + ".", saved);
        return ContractResponse.from(saved);
    }

    /** All contracts, or only one buyer's, or only those on one farmer's harvests. */
    public List<ContractResponse> list(Long buyerId, Long farmerId) {
        List<ForwardContract> result;
        if (buyerId != null) {
            result = contracts.findByBuyerId(buyerId);
        } else if (farmerId != null) {
            result = contracts.findByHarvestBatchFarmerId(farmerId);
        } else {
            result = contracts.findAll();
        }
        return result.stream().map(ContractResponse::from).toList();
    }

    public ContractResponse get(Long id) {
        return ContractResponse.from(contracts.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contract " + id + " was not found.")));
    }

    /**
     * Farmer: confirm, deliver or cancel orders on their own harvests.
     * Buyer: cancel their own orders.
     */
    @Transactional
    public ContractResponse updateStatus(Long id, ContractStatus next) {
        ForwardContract contract = findForUpdate(id);
        Long farmerId = farmerIdOf(contract);
        if (next == ContractStatus.CANCELLED) {
            RequestActor.requireOneOf(farmerId, contract.getBuyer().getId(), "This is not your contract.");
        } else {
            RequestActor.requireOwner(farmerId, "Only the farmer can confirm or deliver this order.");
        }

        ContractStatus current = contract.getContractStatus();
        if (current == next && next != ContractStatus.PRE_ORDERED) {
            return ContractResponse.from(contract);
        }
        boolean allowed = switch (current) {
            case PRE_ORDERED -> next == ContractStatus.CONFIRMED || next == ContractStatus.CANCELLED;
            case CONFIRMED -> next == ContractStatus.DELIVERED || next == ContractStatus.CANCELLED;
            case DELIVERED, CANCELLED -> false;
        };
        if (!allowed) {
            throw new BadRequestException("Cannot change contract status from " + current + " to " + next + ".");
        }
        if (next == ContractStatus.CANCELLED) {
            HarvestBatch batch = batches.findForUpdate(contract.getHarvestBatch().getId());
            BigDecimal available = BigDecimal.valueOf(batch.getAvailableKg())
                    .add(BigDecimal.valueOf(contract.getContractedKg()));
            batches.setAvailability(batch, available);
        }
        contract.setContractStatus(next);
        // Escrow follows the contract: a paid deposit goes to the farmer on delivery
        // and back to the buyer on cancellation.
        boolean wasPaid = contract.getPaymentStatusOrPending() == PaymentStatus.DEPOSIT_PAID;
        if (wasPaid && next == ContractStatus.DELIVERED) {
            contract.setPaymentStatus(PaymentStatus.RELEASED);
        } else if (wasPaid && next == ContractStatus.CANCELLED) {
            contract.setPaymentStatus(PaymentStatus.REFUNDED);
        }

        String crop = contract.getHarvestBatch().getCropName();
        switch (next) {
            case CONFIRMED -> {
                contract.setConfirmedAt(now());
                notify(contract.getBuyer(), "Your order of " + kg(contract) + " " + crop + " was confirmed by the farmer.", contract);
            }
            case DELIVERED -> {
                contract.setDeliveredAt(now());
                notify(contract.getBuyer(), "Your " + crop + " order was delivered. Please rate the farmer.", contract);
                if (wasPaid) {
                    notify(contract.getHarvestBatch().getFarmer(), "The deposit for the " + crop + " order was released to you.", contract);
                }
            }
            case CANCELLED -> {
                contract.setCancelledAt(now());
                String refund = wasPaid ? " The deposit is refunded to the buyer." : "";
                notify(contract.getBuyer(), "The " + crop + " order was cancelled." + refund, contract);
                notify(contract.getHarvestBatch().getFarmer(), "The " + crop + " order from "
                        + contract.getBuyer().getName() + " was cancelled.", contract);
            }
            default -> {
            }
        }
        return ContractResponse.from(contract);
    }

    /**
     * The buyer records that the advance deposit was paid into escrow.
     * RELEASED and REFUNDED are set automatically by status changes, so only DEPOSIT_PAID is accepted here.
     */
    @Transactional
    public ContractResponse updatePayment(Long id, PaymentStatus next) {
        ForwardContract contract = findForUpdate(id);
        RequestActor.requireOwner(contract.getBuyer().getId(), "Only the buyer can pay this deposit.");
        if (next != PaymentStatus.DEPOSIT_PAID) {
            throw new BadRequestException("Only DEPOSIT_PAID can be set. RELEASED and REFUNDED happen automatically on delivery or cancellation.");
        }
        PaymentStatus current = contract.getPaymentStatusOrPending();
        if (current == PaymentStatus.DEPOSIT_PAID) {
            return ContractResponse.from(contract);
        }
        ContractStatus status = contract.getContractStatus();
        if (current != PaymentStatus.DEPOSIT_PENDING
                || (status != ContractStatus.PRE_ORDERED && status != ContractStatus.CONFIRMED)) {
            throw new BadRequestException("The deposit can only be paid on a pre-ordered or confirmed contract.");
        }
        contract.setPaymentStatus(PaymentStatus.DEPOSIT_PAID);
        contract.setDepositPaidAt(now());
        notify(contract.getHarvestBatch().getFarmer(), contract.getBuyer().getName() + " paid the deposit for "
                + kg(contract) + " of " + contract.getHarvestBatch().getCropName() + ". It is held in escrow.", contract);
        return ContractResponse.from(contract);
    }

    /** The buyer rates the farmer once, after the contract is delivered. */
    @Transactional
    public ContractResponse rate(Long id, RatingRequest request) {
        ForwardContract contract = findForUpdate(id);
        RequestActor.requireOwner(contract.getBuyer().getId(), "Only the buyer can rate this order.");
        if (contract.getContractStatus() != ContractStatus.DELIVERED) {
            throw new BadRequestException("Only delivered contracts can be rated.");
        }
        if (contract.getRatingStars() != null) {
            throw new BadRequestException("This contract has already been rated.");
        }
        contract.setRatingStars(request.stars());
        String comment = request.comment() == null ? null : request.comment().trim();
        contract.setRatingComment(comment == null || comment.isEmpty() ? null : comment);
        contract.setRatedAt(now());
        notify(contract.getHarvestBatch().getFarmer(), contract.getBuyer().getName() + " rated you "
                + request.stars() + "/5 for " + contract.getHarvestBatch().getCropName() + ".", contract);
        return ContractResponse.from(contract);
    }

    private ForwardContract findForUpdate(Long id) {
        return contracts.findForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contract " + id + " was not found."));
    }

    private void notify(CommercialParty party, String message, ForwardContract contract) {
        if (party != null) {
            notifications.send(party, message, contract.getId());
        }
    }

    private static Long farmerIdOf(ForwardContract contract) {
        CommercialParty farmer = contract.getHarvestBatch().getFarmer();
        return farmer == null ? null : farmer.getId();
    }

    private static String kg(ForwardContract contract) {
        double value = contract.getContractedKg();
        return (value == Math.floor(value) ? String.valueOf((long) value) : String.valueOf(value)) + " kg";
    }

    private static LocalDateTime now() {
        return LocalDateTime.now(COLOMBO);
    }
}
