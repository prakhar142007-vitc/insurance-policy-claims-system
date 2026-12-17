package com.insurance.ops.controller;

import com.insurance.ops.dto.PolicyDto;
import com.insurance.ops.enums.PolicyStatus;
import com.insurance.ops.service.PolicyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/policies")
public class PolicyController {

    private final PolicyService policyService;

    public PolicyController(PolicyService policyService) {
        this.policyService = policyService;
    }

    @GetMapping
    public ResponseEntity<List<PolicyDto>> getAll(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(policyService.getAll(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PolicyDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(policyService.getById(id));
    }

    @PostMapping
    public ResponseEntity<PolicyDto> create(@Valid @RequestBody PolicyDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(policyService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PolicyDto> update(@PathVariable Long id, @Valid @RequestBody PolicyDto dto) {
        return ResponseEntity.ok(policyService.update(id, dto));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<PolicyDto> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        PolicyStatus status = PolicyStatus.valueOf(body.get("policyStatus"));
        return ResponseEntity.ok(policyService.updateStatus(id, status));
    }

    @PatchMapping("/{id}/renew")
    public ResponseEntity<PolicyDto> renew(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        LocalDate newEndDate = body.get("newEndDate") != null ? LocalDate.parse(body.get("newEndDate").toString()) : null;
        BigDecimal newPremium = body.get("newPremiumAmount") != null ? new BigDecimal(body.get("newPremiumAmount").toString()) : null;
        return ResponseEntity.ok(policyService.renew(id, newEndDate, newPremium));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        policyService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
