-- ============================================================================
-- Insurance Policy and Claims Administration System
-- MySQL 8.0 InnoDB Schema Script
-- ============================================================================

CREATE DATABASE IF NOT EXISTS insurance_ops_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE insurance_ops_db;

-- Drop tables in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS claim_documents;
DROP TABLE IF EXISTS claims;
DROP TABLE IF EXISTS policies;
DROP TABLE IF EXISTS insurance_products;
DROP TABLE IF EXISTS customers;

-- 1. Customers Master Table
CREATE TABLE customers (
    customer_id   BIGINT       NOT NULL AUTO_INCREMENT,
    customer_code VARCHAR(30)  NOT NULL,
    full_name     VARCHAR(120) NOT NULL,
    date_of_birth DATE         NOT NULL,
    phone         VARCHAR(20)  NOT NULL,
    email         VARCHAR(120) NOT NULL,
    address       VARCHAR(255) NOT NULL,
    CONSTRAINT pk_customers PRIMARY KEY (customer_id),
    CONSTRAINT uk_customer_code UNIQUE (customer_code),
    CONSTRAINT uk_customer_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Insurance Products Master Table
CREATE TABLE insurance_products (
    product_id     BIGINT        NOT NULL AUTO_INCREMENT,
    product_code   VARCHAR(30)   NOT NULL,
    product_name   VARCHAR(120)  NOT NULL,
    insurance_type VARCHAR(30)   NOT NULL,
    description    VARCHAR(500)  NULL,
    base_premium   DECIMAL(12,2) NOT NULL,
    active         BOOLEAN       NOT NULL DEFAULT TRUE,
    CONSTRAINT pk_insurance_products PRIMARY KEY (product_id),
    CONSTRAINT uk_product_code UNIQUE (product_code),
    CONSTRAINT chk_product_base_premium CHECK (base_premium > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Policies Table
CREATE TABLE policies (
    policy_id      BIGINT        NOT NULL AUTO_INCREMENT,
    policy_number  VARCHAR(40)   NOT NULL,
    customer_id    BIGINT        NOT NULL,
    product_id     BIGINT        NOT NULL,
    start_date     DATE          NOT NULL,
    end_date       DATE          NOT NULL,
    premium_amount DECIMAL(12,2) NOT NULL,
    sum_insured    DECIMAL(14,2) NOT NULL,
    policy_status  VARCHAR(25)   NOT NULL,
    CONSTRAINT pk_policies PRIMARY KEY (policy_id),
    CONSTRAINT uk_policy_number UNIQUE (policy_number),
    CONSTRAINT fk_policy_customer FOREIGN KEY (customer_id)
        REFERENCES customers (customer_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_policy_product FOREIGN KEY (product_id)
        REFERENCES insurance_products (product_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_policy_dates CHECK (end_date > start_date),
    CONSTRAINT chk_policy_amounts CHECK (premium_amount > 0 AND sum_insured >= premium_amount)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_policies_customer ON policies (customer_id);
CREATE INDEX idx_policies_product  ON policies (product_id);
CREATE INDEX idx_policies_status   ON policies (policy_status);

-- 4. Claims Table
CREATE TABLE claims (
    claim_id        BIGINT        NOT NULL AUTO_INCREMENT,
    claim_number    VARCHAR(40)   NOT NULL,
    policy_id       BIGINT        NOT NULL,
    incident_date   DATE          NOT NULL,
    claim_date      DATE          NOT NULL,
    claimed_amount  DECIMAL(14,2) NOT NULL,
    approved_amount DECIMAL(14,2) NULL,
    claim_status    VARCHAR(30)   NOT NULL,
    remarks         VARCHAR(500)  NULL,
    CONSTRAINT pk_claims PRIMARY KEY (claim_id),
    CONSTRAINT uk_claim_number UNIQUE (claim_number),
    CONSTRAINT fk_claim_policy FOREIGN KEY (policy_id)
        REFERENCES policies (policy_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_claim_dates CHECK (claim_date >= incident_date),
    CONSTRAINT chk_claim_amounts CHECK (claimed_amount > 0 AND (approved_amount IS NULL OR (approved_amount >= 0 AND approved_amount <= claimed_amount)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_claims_policy ON claims (policy_id);
CREATE INDEX idx_claims_status ON claims (claim_status);

-- 5. Claim Documents Metadata Table
CREATE TABLE claim_documents (
    document_id         BIGINT       NOT NULL AUTO_INCREMENT,
    claim_id            BIGINT       NOT NULL,
    document_type       VARCHAR(80)  NOT NULL,
    document_reference  VARCHAR(100) NOT NULL,
    received_date       DATE         NULL,
    verification_status VARCHAR(25)  NOT NULL,
    remarks             VARCHAR(500) NULL,
    CONSTRAINT pk_claim_documents PRIMARY KEY (document_id),
    CONSTRAINT uk_document_reference UNIQUE (document_reference),
    CONSTRAINT fk_document_claim FOREIGN KEY (claim_id)
        REFERENCES claims (claim_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_claim_docs_claim  ON claim_documents (claim_id);
CREATE INDEX idx_claim_docs_status ON claim_documents (verification_status);
