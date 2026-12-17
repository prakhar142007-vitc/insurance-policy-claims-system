-- ============================================================================
-- Sample Seed Data for Insurance Policy and Claims Administration System
-- ============================================================================

USE insurance_ops_db;

-- Customers
INSERT INTO customers (customer_code, full_name, date_of_birth, phone, email, address) VALUES
('CUST-1001', 'Aarav Kulkarni', '1988-04-12', '+91-9876543210', 'aarav.kulkarni@example.com', '42 Indiranagar 2nd Stage, Bengaluru'),
('CUST-1002', 'Meera Nair', '1992-09-25', '+91-9811223344', 'meera.nair@example.com', '18 Marine Drive, Kochi'),
('CUST-1003', 'Rohan Deshmukh', '1984-01-19', '+91-9822334455', 'rohan.deshmukh@example.com', '77 Kothrud Road, Pune'),
('CUST-1004', 'Priya Menon', '1995-07-03', '+91-9845011223', 'priya.menon@example.com', '115 Adyar Main Road, Chennai'),
('CUST-1005', 'Vikram Sethi', '1979-11-30', '+91-9899001122', 'vikram.sethi@example.com', '9 Vasant Vihar, New Delhi');

-- Insurance Products
INSERT INTO insurance_products (product_code, product_name, insurance_type, description, base_premium, active) VALUES
('PROD-HLT-01', 'Family Health Guard', 'HEALTH', 'Comprehensive hospitalization and surgical cover for individuals and families.', 12500.00, TRUE),
('PROD-MTR-01', 'Comprehensive Motor Secure', 'MOTOR', 'Covers accidental damage, theft, and third-party liability for private vehicles.', 8900.00, TRUE),
('PROD-PRP-01', 'Home Asset Protector', 'PROPERTY', 'Covers residential structure and household contents against fire and natural perils.', 6500.00, TRUE),
('PROD-TRV-01', 'Global Travel Assist', 'TRAVEL', 'Trip cancellation, baggage delay, and overseas emergency medical assistance.', 3200.00, TRUE),
('PROD-LIF-99', 'Legacy Term Plan (Retired)', 'LIFE', 'Older term assurance plan retained for historical policy reference only.', 15000.00, FALSE);

-- Policies
INSERT INTO policies (policy_number, customer_id, product_id, start_date, end_date, premium_amount, sum_insured, policy_status) VALUES
('POL-2026-0001', 1, 1, '2026-01-01', '2026-12-31', 14200.00, 500000.00, 'ACTIVE'),
('POL-2026-0002', 2, 2, '2026-03-01', '2027-02-28', 9400.00, 750000.00, 'ACTIVE'),
('POL-2026-0003', 3, 3, '2026-01-15', '2027-01-14', 6800.00, 1200000.00, 'PENDING_RENEWAL'),
('POL-2025-0004', 4, 4, '2025-05-01', '2026-04-30', 3200.00, 200000.00, 'EXPIRED'),
('POL-2026-0005', 5, 1, '2026-06-01', '2027-05-31', 16000.00, 800000.00, 'ACTIVE'),
('POL-2026-0006', 1, 2, '2026-07-01', '2027-06-30', 8900.00, 600000.00, 'CANCELLED');

-- Claims (all incident_dates fall inside corresponding policy start_date..end_date)
INSERT INTO claims (claim_number, policy_id, incident_date, claim_date, claimed_amount, approved_amount, claim_status, remarks) VALUES
('CLM-2026-0101', 1, '2026-08-14', '2026-08-17', 65000.00, 58000.00, 'APPROVED', 'Hospital discharge summary and final bill verified.'),
('CLM-2026-0102', 2, '2026-10-05', '2026-10-07', 42000.00, NULL, 'DOCS_PENDING', 'Awaiting signed garage repair estimate and driving license copy.'),
('CLM-2026-0103', 3, '2026-11-12', '2026-11-14', 110000.00, NULL, 'UNDER_REVIEW', 'Surveyor inspection notes under review by claims officer.'),
('CLM-2025-0104', 4, '2025-11-20', '2025-11-23', 28000.00, 28000.00, 'SETTLED', 'Baggage delay & emergency clinic reimbursement completed.'),
('CLM-2026-0105', 5, '2026-12-01', '2026-12-03', 35000.00, NULL, 'SUBMITTED', 'Initial outpatient surgery claim registered.');

-- Claim Documents Metadata
INSERT INTO claim_documents (claim_id, document_type, document_reference, received_date, verification_status, remarks) VALUES
(1, 'CLAIM_FORM', 'DOC-REF-2026-9001', '2026-08-17', 'VERIFIED', 'Signed by policyholder.'),
(1, 'HOSPITAL_BILL', 'DOC-REF-2026-9002', '2026-08-18', 'VERIFIED', 'Itemized invoice verified against discharge summary.'),
(2, 'INCIDENT_REPORT', 'DOC-REF-2026-9003', '2026-10-07', 'RECEIVED', 'Police GD entry received; awaiting verification.'),
(2, 'REPAIR_ESTIMATE', 'DOC-REF-2026-9004', NULL, 'PENDING', 'Requested from authorized service center.'),
(3, 'PROPERTY_DAMAGE_PHOTOS', 'DOC-REF-2026-9005', '2026-11-14', 'VERIFIED', 'Timestamped inspection photos attached in physical dossier.'),
(3, 'ID_PROOF', 'DOC-REF-2026-9006', '2026-11-15', 'REJECTED', 'Image illegible; requested clearer copy.'),
(5, 'CLAIM_FORM', 'DOC-REF-2026-9007', NULL, 'PENDING', 'Customer notified to submit signed claim form.');
