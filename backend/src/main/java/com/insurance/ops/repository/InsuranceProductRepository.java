package com.insurance.ops.repository;

import com.insurance.ops.entity.InsuranceProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface InsuranceProductRepository extends JpaRepository<InsuranceProduct, Long> {

    boolean existsByProductCodeIgnoreCase(String productCode);

    boolean existsByProductCodeIgnoreCaseAndProductIdNot(String productCode, Long productId);

    long countByActiveTrue();

    @Query("SELECT p FROM InsuranceProduct p WHERE " +
           "LOWER(p.productCode) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.productName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(CAST(p.insuranceType AS string)) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY p.productId DESC")
    List<InsuranceProduct> search(@Param("q") String query);
}
