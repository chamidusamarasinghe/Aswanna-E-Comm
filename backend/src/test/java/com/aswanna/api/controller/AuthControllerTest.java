package com.aswanna.api.controller;

import com.aswanna.api.dto.LoginRequest;
import com.aswanna.api.entity.CommercialParty;
import com.aswanna.api.entity.PartyRole;
import com.aswanna.api.dto.PartyResponse;
import com.aswanna.api.exception.UnauthorizedException;
import com.aswanna.api.security.JwtService;
import com.aswanna.api.service.CommercialPartyService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Login works without the API key, returns a token, and the token is accepted on writes. */
@Import(JwtService.class)
@WebMvcTest(value = {AuthController.class, CommercialPartyController.class},
        properties = "app.api-key=aswanna-secret-key-2026")
class AuthControllerTest {
    @Autowired
    private MockMvc mvc;

    @Autowired
    private JwtService jwt;

    @MockitoBean
    private CommercialPartyService parties;

    private CommercialParty farmer() {
        CommercialParty party = new CommercialParty();
        party.setId(5L);
        party.setName("Nimal");
        party.setEmail("nimal@demo.lk");
        party.setRole(PartyRole.FARMER);
        party.setDistrictHub("Dambulla");
        return party;
    }

    @Test
    void loginReturnsTokenWithoutApiKey() throws Exception {
        CommercialParty party = farmer();
        when(parties.login(any(LoginRequest.class))).thenReturn(party);
        when(parties.toResponse(party)).thenReturn(PartyResponse.from(party));

        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nimal@demo.lk\",\"password\":\"secret1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.party.id").value(5));
    }

    @Test
    void wrongPasswordIs401() throws Exception {
        when(parties.login(any(LoginRequest.class))).thenThrow(new UnauthorizedException("Wrong email or password."));

        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nimal@demo.lk\",\"password\":\"wrong12\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void writeWithBearerTokenIsAllowed() throws Exception {
        String token = jwt.createToken(farmer());
        when(parties.update(any(), any())).thenReturn(PartyResponse.from(farmer()));

        mvc.perform(put("/api/v1/parties/5").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Nimal\",\"phone\":\"071\",\"districtHub\":\"Dambulla\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void writeWithBadTokenIs401() throws Exception {
        mvc.perform(put("/api/v1/parties/5").header("Authorization", "Bearer not-a-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Nimal\",\"phone\":\"071\",\"districtHub\":\"Dambulla\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenCarriesPartyIdAndRole() {
        var actor = jwt.readToken(jwt.createToken(farmer()));
        assertEquals(5L, actor.partyId());
        assertEquals(PartyRole.FARMER, actor.role());
        assertNull(jwt.readToken("garbage"));
    }
}
