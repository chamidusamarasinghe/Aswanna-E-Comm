package com.aswanna.api.service;

import com.aswanna.api.dto.RatingRequest;
import com.aswanna.api.entity.*;
import com.aswanna.api.exception.BadRequestException;
import com.aswanna.api.repository.ForwardContractRepository;
import com.aswanna.api.exception.ForbiddenException;
import com.aswanna.api.security.Actor;
import com.aswanna.api.security.RequestActor;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Escrow and rating rules, tested without a database. */
class ForwardContractServiceTest {
    private ForwardContractRepository repository;
    private HarvestBatchService batches;
    private ForwardContractService service;
    private ForwardContract contract;
    private HarvestBatch batch;
    private NotificationService notifications;
    private CommercialParty farmer;

    @BeforeEach
    void setUp() {
        repository = mock(ForwardContractRepository.class);
        batches = mock(HarvestBatchService.class);
        notifications = mock(NotificationService.class);
        service = new ForwardContractService(repository, mock(CommercialPartyService.class), batches, notifications);
        // Most tests act like Postman with the API key (no ownership checks)
        RequestActor.set(null, true);

        farmer = new CommercialParty();
        farmer.setId(7L);

        CommercialParty buyer = new CommercialParty();
        buyer.setId(2L);
        batch = new HarvestBatch();
        batch.setId(1L);
        batch.setAvailableKg(400.0);
        batch.setFarmer(farmer);
        batch.setCropName("Tomato");

        contract = new ForwardContract();
        contract.setId(1L);
        contract.setHarvestBatch(batch);
        contract.setBuyer(buyer);
        contract.setContractedKg(100.0);
        contract.setLockedUnitPrice(new BigDecimal("175.50"));
        contract.setTotalAmount(new BigDecimal("17550.00"));
        contract.setAdvanceDeposit(new BigDecimal("5265.00"));
        contract.setContractStatus(ContractStatus.PRE_ORDERED);
        contract.setCreatedAt(LocalDateTime.now());
        when(repository.findForUpdate(1L)).thenReturn(Optional.of(contract));
        when(batches.findForUpdate(1L)).thenReturn(batch);
    }

    @AfterEach
    void tearDown() {
        RequestActor.clear();
    }

    private void loginAs(long partyId, PartyRole role) {
        RequestActor.set(new Actor(partyId, role), false);
    }

    @Test
    void anotherBuyerCannotPayTheDeposit() {
        loginAs(99L, PartyRole.HORECA_BUYER);

        assertThrows(ForbiddenException.class, () -> service.updatePayment(1L, PaymentStatus.DEPOSIT_PAID));
    }

    @Test
    void buyerCannotConfirmButCanCancel() {
        loginAs(2L, PartyRole.HORECA_BUYER);

        assertThrows(ForbiddenException.class, () -> service.updateStatus(1L, ContractStatus.CONFIRMED));
        assertEquals(ContractStatus.CANCELLED, service.updateStatus(1L, ContractStatus.CANCELLED).contractStatus());
    }

    @Test
    void farmerConfirmsAndBuyerIsNotified() {
        loginAs(7L, PartyRole.FARMER);

        assertEquals(ContractStatus.CONFIRMED, service.updateStatus(1L, ContractStatus.CONFIRMED).contractStatus());
        verify(notifications).send(eq(contract.getBuyer()), anyString(), eq(1L));
    }

    @Test
    void payingTheDepositNotifiesTheFarmer() {
        loginAs(2L, PartyRole.HORECA_BUYER);

        service.updatePayment(1L, PaymentStatus.DEPOSIT_PAID);
        verify(notifications).send(eq(farmer), anyString(), eq(1L));
    }

    @Test
    void oldContractWithoutPaymentStatusCountsAsPending() {
        assertEquals(PaymentStatus.DEPOSIT_PENDING, service.updateStatus(1L, ContractStatus.CONFIRMED).paymentStatus());
    }

    @Test
    void paidDepositIsReleasedOnDelivery() {
        service.updatePayment(1L, PaymentStatus.DEPOSIT_PAID);
        service.updateStatus(1L, ContractStatus.CONFIRMED);

        assertEquals(PaymentStatus.RELEASED, service.updateStatus(1L, ContractStatus.DELIVERED).paymentStatus());
    }

    @Test
    void paidDepositIsRefundedOnCancellation() {
        service.updatePayment(1L, PaymentStatus.DEPOSIT_PAID);

        assertEquals(PaymentStatus.REFUNDED, service.updateStatus(1L, ContractStatus.CANCELLED).paymentStatus());
    }

    @Test
    void unpaidDepositStaysPendingOnCancellation() {
        assertEquals(PaymentStatus.DEPOSIT_PENDING, service.updateStatus(1L, ContractStatus.CANCELLED).paymentStatus());
    }

    @Test
    void releasedCannotBeSetByHand() {
        assertThrows(BadRequestException.class, () -> service.updatePayment(1L, PaymentStatus.RELEASED));
    }

    @Test
    void cannotPayDepositOnCancelledContract() {
        contract.setContractStatus(ContractStatus.CANCELLED);

        assertThrows(BadRequestException.class, () -> service.updatePayment(1L, PaymentStatus.DEPOSIT_PAID));
    }

    @Test
    void ratesOnlyOnceAfterDelivery() {
        assertThrows(BadRequestException.class, () -> service.rate(1L, new RatingRequest(5, null)));

        contract.setContractStatus(ContractStatus.DELIVERED);
        assertEquals(4, service.rate(1L, new RatingRequest(4, "  Good quality  ")).ratingStars());
        assertEquals("Good quality", contract.getRatingComment());

        assertThrows(BadRequestException.class, () -> service.rate(1L, new RatingRequest(5, null)));
    }
}
