# Entity-Relationship (ER) Diagram & Database Design

## ER Diagram (Mermaid)

```mermaid
erDiagram
    CUSTOMER ||--o{ POLICY : "holds (0..N)"
    INSURANCE_PRODUCT ||--o{ POLICY : "governs (0..N)"
    POLICY ||--o{ CLAIM : "covers (0..N)"
    CLAIM ||--o{ CLAIM_DOCUMENT : "tracks metadata for (0..N)"

    CUSTOMER {
        BIGINT customer_id PK "AUTO_INCREMENT"
        VARCHAR customer_code UK "NOT NULL"
        VARCHAR full_name "NOT NULL"
        DATE date_of_birth "NOT NULL"
        VARCHAR phone "NOT NULL"
        VARCHAR email UK "NOT NULL"
        VARCHAR address "NOT NULL"
    }

    INSURANCE_PRODUCT {
        BIGINT product_id PK "AUTO_INCREMENT"
        VARCHAR product_code UK "NOT NULL"
        VARCHAR product_name "NOT NULL"
        VARCHAR insurance_type "NOT NULL (ENUM)"
        VARCHAR description "NULLABLE (Optional)"
        DECIMAL base_premium "NOT NULL"
        BOOLEAN active "NOT NULL DEFAULT TRUE"
    }

    POLICY {
        BIGINT policy_id PK "AUTO_INCREMENT"
        VARCHAR policy_number UK "NOT NULL"
        BIGINT customer_id FK "NOT NULL -> CUSTOMER"
        BIGINT product_id FK "NOT NULL -> INSURANCE_PRODUCT"
        DATE start_date "NOT NULL"
        DATE end_date "NOT NULL"
        DECIMAL premium_amount "NOT NULL"
        DECIMAL sum_insured "NOT NULL"
        VARCHAR policy_status "NOT NULL (ENUM)"
    }

    CLAIM {
        BIGINT claim_id PK "AUTO_INCREMENT"
        VARCHAR claim_number UK "NOT NULL"
        BIGINT policy_id FK "NOT NULL -> POLICY"
        DATE incident_date "NOT NULL"
        DATE claim_date "NOT NULL"
        DECIMAL claimed_amount "NOT NULL"
        DECIMAL approved_amount "NULLABLE (Optional until approved)"
        VARCHAR claim_status "NOT NULL (ENUM)"
        VARCHAR remarks "NULLABLE (Optional)"
    }

    CLAIM_DOCUMENT {
        BIGINT document_id PK "AUTO_INCREMENT"
        BIGINT claim_id FK "NOT NULL -> CLAIM"
        VARCHAR document_type "NOT NULL"
        VARCHAR document_reference UK "NOT NULL"
        DATE received_date "NULLABLE (Optional while PENDING)"
        VARCHAR verification_status "NOT NULL (ENUM)"
        VARCHAR remarks "NULLABLE (Optional)"
    }
```

## Relationships & Cardinality Summary

| Relationship | Cardinality | Optionality & Referential Integrity |
|---|---|---|
| `CUSTOMER` -> `POLICY` | One-to-Many (`1 : N`) | A customer may hold zero or more policies. Every policy MUST belong to one customer (`customer_id NOT NULL`, `ON DELETE RESTRICT`). |
| `INSURANCE_PRODUCT` -> `POLICY` | One-to-Many (`1 : N`) | A product may be used by zero or more policies. Every policy MUST reference one product (`product_id NOT NULL`, `ON DELETE RESTRICT`). |
| `POLICY` -> `CLAIM` | One-to-Many (`1 : N`) | A policy may have zero or more claims. Every claim MUST reference one existing policy (`policy_id NOT NULL`, `ON DELETE RESTRICT`), and `incident_date` must fall within `[start_date, end_date]`. |
| `CLAIM` -> `CLAIM_DOCUMENT` | One-to-Many (`1 : N`) | A claim may have zero or more document metadata records. Every document record MUST belong to one claim (`claim_id NOT NULL`, `ON DELETE RESTRICT`). `received_date` is optional while `verification_status = 'PENDING'`. |
