package com.insurance.ops.repository;

import com.insurance.ops.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    boolean existsByCustomerCodeIgnoreCase(String customerCode);

    boolean existsByCustomerCodeIgnoreCaseAndCustomerIdNot(String customerCode, Long customerId);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndCustomerIdNot(String email, Long customerId);

    @Query("SELECT c FROM Customer c WHERE " +
           "LOWER(c.customerCode) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.phone) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY c.customerId DESC")
    List<Customer> search(@Param("q") String query);
}
