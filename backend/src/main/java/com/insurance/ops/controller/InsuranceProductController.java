package com.insurance.ops.controller;

import com.insurance.ops.dto.InsuranceProductDto;
import com.insurance.ops.service.InsuranceProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/insurance-products")
public class InsuranceProductController {

    private final InsuranceProductService productService;

    public InsuranceProductController(InsuranceProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<List<InsuranceProductDto>> getAll(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(productService.getAll(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InsuranceProductDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    @PostMapping
    public ResponseEntity<InsuranceProductDto> create(@Valid @RequestBody InsuranceProductDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InsuranceProductDto> update(@PathVariable Long id, @Valid @RequestBody InsuranceProductDto dto) {
        return ResponseEntity.ok(productService.update(id, dto));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<InsuranceProductDto> updateActiveStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        boolean active = Boolean.TRUE.equals(body.get("active"));
        return ResponseEntity.ok(productService.updateActiveStatus(id, active));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
