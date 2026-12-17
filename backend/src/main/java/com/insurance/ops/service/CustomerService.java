package com.insurance.ops.service;

import com.insurance.ops.dto.CustomerDto;
import com.insurance.ops.entity.Customer;
import com.insurance.ops.exception.ConflictException;
import com.insurance.ops.exception.ResourceNotFoundException;
import com.insurance.ops.repository.CustomerRepository;
import com.insurance.ops.repository.PolicyRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PolicyRepository policyRepository;
    private final EntityMapper mapper;

    public CustomerService(CustomerRepository customerRepository,
                           PolicyRepository policyRepository,
                           EntityMapper mapper) {
        this.customerRepository = customerRepository;
        this.policyRepository = policyRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<CustomerDto> getAll(String search) {
        List<Customer> customers = (search != null && !search.isBlank())
                ? customerRepository.search(search.trim())
                : customerRepository.findAll(Sort.by(Sort.Direction.DESC, "customerId"));
        return customers.stream().map(mapper::toCustomerDto).toList();
    }

    @Transactional(readOnly = true)
    public CustomerDto getById(Long id) {
        return mapper.toCustomerDto(findEntity(id));
    }

    public CustomerDto create(CustomerDto dto) {
        String code = dto.getCustomerCode().trim().toUpperCase();
        String email = dto.getEmail().trim().toLowerCase();

        if (customerRepository.existsByCustomerCodeIgnoreCase(code)) {
            throw new ConflictException("Customer code already exists: " + code);
        }
        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Customer email already exists: " + email);
        }

        Customer entity = new Customer();
        applyFields(entity, dto, code, email);
        return mapper.toCustomerDto(customerRepository.save(entity));
    }

    public CustomerDto update(Long id, CustomerDto dto) {
        Customer entity = findEntity(id);
        String code = dto.getCustomerCode().trim().toUpperCase();
        String email = dto.getEmail().trim().toLowerCase();

        if (customerRepository.existsByCustomerCodeIgnoreCaseAndCustomerIdNot(code, id)) {
            throw new ConflictException("Customer code already exists: " + code);
        }
        if (customerRepository.existsByEmailIgnoreCaseAndCustomerIdNot(email, id)) {
            throw new ConflictException("Customer email already exists: " + email);
        }

        applyFields(entity, dto, code, email);
        return mapper.toCustomerDto(customerRepository.save(entity));
    }

    public void delete(Long id) {
        Customer entity = findEntity(id);
        if (policyRepository.existsByCustomerCustomerId(id)) {
            throw new ConflictException("Cannot delete customer because one or more policies are linked to this customer.");
        }
        customerRepository.delete(entity);
    }

    public Customer findEntity(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
    }

    private void applyFields(Customer entity, CustomerDto dto, String code, String email) {
        entity.setCustomerCode(code);
        entity.setFullName(dto.getFullName().trim());
        entity.setDateOfBirth(dto.getDateOfBirth());
        entity.setPhone(dto.getPhone().trim());
        entity.setEmail(email);
        entity.setAddress(dto.getAddress().trim());
    }
}
