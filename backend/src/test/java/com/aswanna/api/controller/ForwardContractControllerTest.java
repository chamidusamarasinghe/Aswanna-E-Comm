package com.aswanna.api.controller;

import com.aswanna.api.dto.ContractResponse;
import com.aswanna.api.dto.RatingRequest;
import com.aswanna.api.entity.ContractStatus;
import com.aswanna.api.entity.PaymentStatus;
import com.aswanna.api.service.ForwardContractService;
import org.junit.jupiter.api.Test;
import com.aswanna.api.security.JwtService;
import org.springframework.context.annotation.Import;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@Import(JwtService.class)
@WebMvcTest(value = ForwardContractController.class, properties = "app.api-key=aswanna-secret-key-2026")
class ForwardContractControllerTest {
    private static final String PATH = "/api/v1/contracts";
    private static final String API_KEY = "aswanna-secret-key-2026";

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ForwardContractService contracts;

    @Test
    void marksDepositPaid() throws Exception {
        when(contracts.updatePayment(1L, PaymentStatus.DEPOSIT_PAID))
                .thenReturn(sample(ContractStatus.PRE_ORDERED, PaymentStatus.DEPOSIT_PAID, null));

        mvc.perform(patch(PATH + "/{id}/payment", 1).header("X-API-KEY", API_KEY)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"paymentStatus\":\"DEPOSIT_PAID\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentStatus").value("DEPOSIT_PAID"));
    }

    @Test
    void rejectsMissingPaymentStatus() throws Exception {
        mvc.perform(patch(PATH + "/{id}/payment", 1).header("X-API-KEY", API_KEY)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.paymentStatus").isString());

        verifyNoInteractions(contracts);
    }

    @Test
    void ratesDeliveredContract() throws Exception {
        when(contracts.rate(eq(1L), any(RatingRequest.class)))
                .thenReturn(sample(ContractStatus.DELIVERED, PaymentStatus.RELEASED, 5));

        mvc.perform(post(PATH + "/{id}/rating", 1).header("X-API-KEY", API_KEY)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"stars\":5,\"comment\":\"Fresh and on time\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ratingStars").value(5));
    }

    @Test
    void rejectsStarsOutOfRange() throws Exception {
        mvc.perform(post(PATH + "/{id}/rating", 1).header("X-API-KEY", API_KEY)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"stars\":6}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.stars").isString());

        verifyNoInteractions(contracts);
    }

    @Test
    void ratingNeedsApiKey() throws Exception {
        mvc.perform(post(PATH + "/{id}/rating", 1)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"stars\":4}"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(contracts);
    }

    private static ContractResponse sample(ContractStatus status, PaymentStatus payment, Integer stars) {
        return new ContractResponse(1L, 1L, 2L, 100.0, new BigDecimal("175.50"), new BigDecimal("17550.00"),
                new BigDecimal("5265.00"), status, LocalDateTime.of(2026, 12, 14, 23, 10), payment, stars, null,
                new BigDecimal("12285.00"), "Tomato", "Thilina", null, "Dambulla", 7L, "Nimal", null, null,
                "Hotel", null, null, null, null, null, null, null);
    }
}
