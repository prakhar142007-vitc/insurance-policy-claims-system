package com.insurance.ops.controller;

import com.insurance.ops.dto.ClaimDocumentDto;
import com.insurance.ops.enums.VerificationStatus;
import com.insurance.ops.service.ClaimDocumentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/claim-documents")
public class ClaimDocumentController {

    private final ClaimDocumentService documentService;

    public ClaimDocumentController(ClaimDocumentService documentService) {
        this.documentService = documentService;
    }

    @GetMapping
    public ResponseEntity<List<ClaimDocumentDto>> getAll(
            @RequestParam(required = false) Long claimId,
            @RequestParam(required = false) Boolean pendingOnly,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(documentService.getAll(claimId, pendingOnly, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClaimDocumentDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(documentService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ClaimDocumentDto> create(@Valid @RequestBody ClaimDocumentDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(documentService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClaimDocumentDto> update(@PathVariable Long id, @Valid @RequestBody ClaimDocumentDto dto) {
        return ResponseEntity.ok(documentService.update(id, dto));
    }

    @PatchMapping("/{id}/verify")
    public ResponseEntity<ClaimDocumentDto> updateVerification(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        VerificationStatus status = VerificationStatus.valueOf(body.get("verificationStatus").toString());
        LocalDate receivedDate = body.get("receivedDate") != null && !body.get("receivedDate").toString().isBlank()
                ? LocalDate.parse(body.get("receivedDate").toString())
                : null;
        String remarks = body.get("remarks") != null ? body.get("remarks").toString() : null;
        return ResponseEntity.ok(documentService.updateVerificationStatus(id, status, receivedDate, remarks));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        documentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
