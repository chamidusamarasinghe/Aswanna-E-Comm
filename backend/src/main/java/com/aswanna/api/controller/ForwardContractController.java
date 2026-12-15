package com.aswanna.api.controller;

import com.aswanna.api.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.aswanna.api.service.ForwardContractService;

@RestController
@RequestMapping("/api/v1/contracts")
@RequiredArgsConstructor
public class ForwardContractController {
    private final ForwardContractService contracts;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ContractResponse create(@Valid @RequestBody CreateContractRequest request) {
        return contracts.create(request);
    }

    @GetMapping
    public List<ContractResponse> list(@RequestParam(required = false) Long buyerId,
                                       @RequestParam(required = false) Long farmerId) {
        return contracts.list(buyerId, farmerId);
    }

    @GetMapping("/{id}")
    public ContractResponse get(@PathVariable Long id) {
        return contracts.get(id);
    }

    @PatchMapping("/{id}/status")
    public ContractResponse updateStatus(@PathVariable Long id, @Valid @RequestBody ContractStatusRequest request) {
        return contracts.updateStatus(id, request.contractStatus());
    }

    @PatchMapping("/{id}/payment")
    public ContractResponse updatePayment(@PathVariable Long id, @Valid @RequestBody PaymentStatusRequest request) {
        return contracts.updatePayment(id, request.paymentStatus());
    }

    @PostMapping("/{id}/rating")
    @ResponseStatus(HttpStatus.CREATED)
    public ContractResponse rate(@PathVariable Long id, @Valid @RequestBody RatingRequest request) {
        return contracts.rate(id, request);
    }
}
