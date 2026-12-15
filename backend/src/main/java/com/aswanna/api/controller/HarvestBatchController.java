package com.aswanna.api.controller;

import com.aswanna.api.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.aswanna.api.service.HarvestBatchService;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;

@RestController
@RequestMapping("/api/v1/batches")
@RequiredArgsConstructor
public class HarvestBatchController {
    private final HarvestBatchService batches;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BatchResponse create(@Valid @RequestBody CreateBatchRequest request) {
        return batches.create(request);
    }

    @GetMapping
    public List<BatchResponse> list(@RequestParam(required = false) String crop,
                                    @RequestParam(required = false) String hub,
                                    @RequestParam(required = false) BigDecimal maxPrice,
                                    @RequestParam(required = false)
                                    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
                                    @RequestParam(required = false)
                                    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        return batches.list(crop, hub, maxPrice, fromDate, toDate);
    }

    @GetMapping("/{id}")
    public BatchResponse get(@PathVariable Long id) {
        return batches.get(id);
    }

    @PutMapping("/{id}")
    public BatchResponse update(@PathVariable Long id, @Valid @RequestBody UpdateBatchRequest request) {
        return batches.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        batches.delete(id);
    }
}
