package com.insurance.ops.controller;

import com.insurance.ops.dto.ClaimDto;
import com.insurance.ops.enums.ClaimStatus;
import com.insurance.ops.service.ClaimService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimService claimService;

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @GetMapping
    public ResponseEntity<List<ClaimDto>> getAll(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(claimService.getAll(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClaimDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(claimService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ClaimDto> create(@Valid @RequestBody ClaimDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(claimService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClaimDto> update(@PathVariable Long id, @Valid @RequestBody ClaimDto dto) {
        return ResponseEntity.ok(claimService.update(id, dto));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ClaimDto> updateStatus(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        ClaimStatus status = ClaimStatus.valueOf(body.get("claimStatus").toString());
        BigDecimal approvedAmount = body.get("approvedAmount") != null && !body.get("approvedAmount").toString().isBlank()
                ? new BigDecimal(body.get("approvedAmount").toString())
                : null;
        String remarks = body.get("remarks") != null ? body.get("remarks").toString() : null;
        return ResponseEntity.ok(claimService.updateStatus(id, status, approvedAmount, remarks));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        claimService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
