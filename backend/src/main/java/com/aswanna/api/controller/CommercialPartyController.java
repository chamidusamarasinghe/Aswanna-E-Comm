package com.aswanna.api.controller;

import com.aswanna.api.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.aswanna.api.entity.PartyRole;
import com.aswanna.api.service.CommercialPartyService;

@RestController
@RequestMapping("/api/v1/parties")
@RequiredArgsConstructor
public class CommercialPartyController {
    private final CommercialPartyService parties;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PartyResponse register(@Valid @RequestBody PartyRequest request) {
        return parties.register(request);
    }

    @GetMapping
    public List<PartyResponse> list(@RequestParam(required = false) PartyRole role) {
        return parties.list(role);
    }

    @GetMapping("/{id}")
    public PartyResponse get(@PathVariable Long id) {
        return parties.get(id);
    }

    /** Edit my profile (name, phone, district hub). */
    @PutMapping("/{id}")
    public PartyResponse update(@PathVariable Long id, @Valid @RequestBody UpdatePartyRequest request) {
        return parties.update(id, request);
    }

    @PatchMapping("/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@PathVariable Long id, @Valid @RequestBody ChangePasswordRequest request) {
        parties.changePassword(id, request);
    }
}
