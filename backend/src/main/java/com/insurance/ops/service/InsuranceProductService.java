package com.insurance.ops.service;

import com.insurance.ops.dto.InsuranceProductDto;
import com.insurance.ops.entity.InsuranceProduct;
import com.insurance.ops.exception.ConflictException;
import com.insurance.ops.exception.ResourceNotFoundException;
import com.insurance.ops.repository.InsuranceProductRepository;
import com.insurance.ops.repository.PolicyRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class InsuranceProductService {

    private final InsuranceProductRepository productRepository;
    private final PolicyRepository policyRepository;
    private final EntityMapper mapper;

    public InsuranceProductService(InsuranceProductRepository productRepository,
                                   PolicyRepository policyRepository,
                                   EntityMapper mapper) {
        this.productRepository = productRepository;
        this.policyRepository = policyRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<InsuranceProductDto> getAll(String search) {
        List<InsuranceProduct> products = (search != null && !search.isBlank())
                ? productRepository.search(search.trim())
                : productRepository.findAll(Sort.by(Sort.Direction.DESC, "productId"));
        return products.stream().map(mapper::toProductDto).toList();
    }

    @Transactional(readOnly = true)
    public InsuranceProductDto getById(Long id) {
        return mapper.toProductDto(findEntity(id));
    }

    public InsuranceProductDto create(InsuranceProductDto dto) {
        String code = dto.getProductCode().trim().toUpperCase();
        if (productRepository.existsByProductCodeIgnoreCase(code)) {
            throw new ConflictException("Product code already exists: " + code);
        }

        InsuranceProduct entity = new InsuranceProduct();
        applyFields(entity, dto, code);
        return mapper.toProductDto(productRepository.save(entity));
    }

    public InsuranceProductDto update(Long id, InsuranceProductDto dto) {
        InsuranceProduct entity = findEntity(id);
        String code = dto.getProductCode().trim().toUpperCase();
        if (productRepository.existsByProductCodeIgnoreCaseAndProductIdNot(code, id)) {
            throw new ConflictException("Product code already exists: " + code);
        }

        applyFields(entity, dto, code);
        return mapper.toProductDto(productRepository.save(entity));
    }

    public InsuranceProductDto updateActiveStatus(Long id, boolean active) {
        InsuranceProduct entity = findEntity(id);
        entity.setActive(active);
        return mapper.toProductDto(productRepository.save(entity));
    }

    public void delete(Long id) {
        InsuranceProduct entity = findEntity(id);
        if (policyRepository.existsByProductProductId(id)) {
            throw new ConflictException("Cannot delete product referenced by policies. Deactivate the product instead.");
        }
        productRepository.delete(entity);
    }

    public InsuranceProduct findEntity(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance product not found with ID: " + id));
    }

    private void applyFields(InsuranceProduct entity, InsuranceProductDto dto, String code) {
        entity.setProductCode(code);
        entity.setProductName(dto.getProductName().trim());
        entity.setInsuranceType(dto.getInsuranceType());
        entity.setDescription(dto.getDescription() != null ? dto.getDescription().trim() : null);
        entity.setBasePremium(dto.getBasePremium());
        entity.setActive(dto.getActive() != null ? dto.getActive() : Boolean.TRUE);
    }
}
