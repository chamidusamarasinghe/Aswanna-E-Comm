package com.aswanna.api.controller;

import com.aswanna.api.dto.BatchResponse;
import com.aswanna.api.dto.CreateBatchRequest;
import com.aswanna.api.dto.UpdateBatchRequest;
import com.aswanna.api.entity.BatchStatus;
import com.aswanna.api.entity.QualityGrade;
import com.aswanna.api.exception.ResourceNotFoundException;
import com.aswanna.api.service.HarvestBatchService;
import org.junit.jupiter.api.Test;
import com.aswanna.api.security.JwtService;
import org.springframework.context.annotation.Import;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@Import(JwtService.class)
@WebMvcTest(value = HarvestBatchController.class, properties = "app.api-key=aswanna-secret-key-2026")
class HarvestBatchControllerTest {
    private static final String PATH = "/api/v1/batches";
    private static final String API_KEY = "aswanna-secret-key-2026";
    private static final LocalDate HARVEST_DATE = LocalDate.now().plusDays(30);

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private HarvestBatchService batches;

    @Test
    void createsBatch() throws Exception {
        when(batches.create(any(CreateBatchRequest.class))).thenReturn(sample("250.00"));

        mvc.perform(post(PATH).header("X-API-KEY", API_KEY)
                        .contentType(MediaType.APPLICATION_JSON).content(createBody("250.00")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.availableKg").value(100.0))
                .andExpect(jsonPath("$.farmerId").value(7));
    }

    @Test
    void rejectsNegativePrice() throws Exception {
        mvc.perform(post(PATH).header("X-API-KEY", API_KEY)
                        .contentType(MediaType.APPLICATION_JSON).content(createBody("-10.00")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.pricePerKg").isString());

        verifyNoInteractions(batches);
    }

    @Test
    void listsBatchesWithoutApiKey() throws Exception {
        when(batches.list(null, null, null, null, null)).thenReturn(List.of(sample("250.00")));

        mvc.perform(get(PATH))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].cropName").value("Tomato"));
    }

    @Test
    void passesSearchFiltersToService() throws Exception {
        when(batches.list("Tomato", "Dambulla", new BigDecimal("300.00"), null, null))
                .thenReturn(List.of(sample("250.00")));

        mvc.perform(get(PATH).param("crop", "Tomato").param("hub", "Dambulla")
                        .param("maxPrice", "300.00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void passesHarvestDateRangeToService() throws Exception {
        LocalDate from = LocalDate.of(2027, 1, 1);
        LocalDate to = LocalDate.of(2027, 3, 31);
        when(batches.list(null, "Dambulla", null, from, to)).thenReturn(List.of(sample("250.00")));

        mvc.perform(get(PATH).param("hub", "Dambulla")
                        .param("fromDate", "2027-01-01").param("toDate", "2027-03-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void rejectsMalformedHarvestDate() throws Exception {
        mvc.perform(get(PATH).param("fromDate", "15-03-2027"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid value for fromDate."));

        verifyNoInteractions(batches);
    }

    @Test
    void getsBatchById() throws Exception {
        when(batches.get(1L)).thenReturn(sample("250.00"));

        mvc.perform(get(PATH + "/{id}", 1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OPEN"));
    }

    @Test
    void returns404ForMissingBatch() throws Exception {
        when(batches.get(99L)).thenThrow(new ResourceNotFoundException("Batch 99 was not found."));

        mvc.perform(get(PATH + "/{id}", 99))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Batch 99 was not found."));
    }

    @Test
    void updatesBatch() throws Exception {
        when(batches.update(eq(1L), any(UpdateBatchRequest.class))).thenReturn(sample("275.00"));

        mvc.perform(put(PATH + "/{id}", 1).header("X-API-KEY", API_KEY)
                        .contentType(MediaType.APPLICATION_JSON).content(batchBody("275.00")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pricePerKg").value(275.0));
    }

    @Test
    void deletesBatch() throws Exception {
        mvc.perform(delete(PATH + "/{id}", 1).header("X-API-KEY", API_KEY))
                .andExpect(status().isNoContent());

        verify(batches).delete(1L);
    }

    @Test
    void rejectsMissingApiKey() throws Exception {
        mvc.perform(delete(PATH + "/{id}", 1))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Missing or invalid API key."));

        verifyNoInteractions(batches);
    }

    @Test
    void rejectsInvalidApiKey() throws Exception {
        mvc.perform(delete(PATH + "/{id}", 1).header("X-API-KEY", "wrong-key"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(batches);
    }

    private static BatchResponse sample(String price) {
        return new BatchResponse(1L, "Tomato", "Thilina", QualityGrade.GRADE_A, 100.0, 100.0,
                new BigDecimal(price), HARVEST_DATE, "Dambulla", BatchStatus.OPEN, 7L);
    }

    private static String batchBody(String price) {
        return """
                {
                  "cropName": "Tomato",
                  "variety": "Thilina",
                  "qualityGrade": "GRADE_A",
                  "estimatedYieldKg": 100.0,
                  "pricePerKg": %s,
                  "expectedHarvestDate": "%s",
                  "districtHub": "Dambulla"
                }
                """.formatted(price, HARVEST_DATE);
    }

    private static String createBody(String price) {
        return batchBody(price).replace("}", ", \"farmerId\": 7 }");
    }
}
