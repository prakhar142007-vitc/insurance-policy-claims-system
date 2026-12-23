# 15. Insurance Policy and Claims Administration System

An internal **Insurance Operations** web application built with **Angular**, **Spring Boot**, and **MySQL (InnoDB)** for managing customers, insurance products, policies, claims, and claim document metadata.

**Team Members:**
- Prakhar Agrawal (`1BM25AI119`)
- Piyush Kumar (`1BM25AI115`)
- Prakhyat Nath (`1BM25AI120`)

---

## 1. Problem Statement & Scope

Spreadsheet-based administration makes it difficult for insurance operations staff to track policy validity periods, claim lifecycle statuses, and outstanding claim documents. This system provides:

- **Customer & Insurance Product Master**: CRUD, search, and product activation/deactivation.
- **Policy Lifecycle Administration**: Policy issuance, renewal, status tracking (`ACTIVE`, `PENDING_RENEWAL`, `EXPIRED`, `CANCELLED`), and deletion protection when claims exist.
- **Claims Registration & Validation**: Claims registered against an existing policy with strict enforcement that `incidentDate` falls within `[policy.startDate, policy.endDate]` and `claimedAmount <= policy.sumInsured`.
- **Claim Document Metadata Checklist**: Metadata tracking (`PENDING`, `RECEIVED`, `VERIFIED`, `REJECTED`) without external file storage integration.
- **Operations Dashboard**: Live counts by status, upcoming renewals (next 45 days), and pending/rejected documents.

**Out of scope**: Underwriting automation, premium payment gateways, legal decisions, binary file storage, and authentication/authorization.

---

## 2. Project Structure

```text
insurance-policy-claims-system/
├── backend/                          # Spring Boot 3 REST API (Java 21 target, Spring Data JPA)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/insurance/ops/
│       │   ├── config/WebConfig.java
│       │   ├── controller/           # REST Controllers (/api/*)
│       │   ├── dto/                  # Request/Response DTOs with Jakarta Validation
│       │   ├── entity/               # 5 JPA Entities (Customer, InsuranceProduct, Policy, Claim, ClaimDocument)
│       │   ├── enums/                # InsuranceType, PolicyStatus, ClaimStatus, VerificationStatus
│       │   ├── exception/            # GlobalExceptionHandler & structured ApiErrorResponse
│       │   ├── repository/           # Spring Data JPA Repositories
│       │   └── service/              # Business rules & transaction services
│       ├── main/resources/application.properties
│       └── test/java/com/insurance/ops/ClaimValidationServiceTest.java
├── frontend/                         # Angular 19 Standalone Application (Bootstrap 5 + Reactive Forms)
│   ├── package.json
│   ├── angular.json
│   └── src/app/
│       ├── models/                   # TypeScript interfaces & status union types
│       ├── pages/                    # Dashboard, Customers, Products, Policies, Claims, ClaimDocuments
│       ├── services/                 # Centralized HttpClient services
│       └── shared/                   # Navbar, StatusBadge, ConfirmDialog, AlertBanner, SearchToolbar
├── database/
│   ├── schema.sql                    # MySQL 8.0 InnoDB DDL (PKs, FKs, UNIQUE, CHECK, Indexes)
│   ├── sample-data.sql               # Seed records for all 5 tables
│   └── er-diagram.md                 # Mermaid ER diagram & cardinality notes
├── postman/
│   └── Insurance_Policy_Claims_API.postman_collection.json
└── README.md
```

---

## 3. Database & ER Diagram

See [database/er-diagram.md](database/er-diagram.md) for the full Mermaid ER diagram and cardinality table, and [database/schema.sql](database/schema.sql) for the MySQL InnoDB DDL.

### Initialize MySQL Database

```sql
SOURCE database/schema.sql;
SOURCE database/sample-data.sql;
```

Or via command line:

```bash
mysql -h 127.0.0.1 -P 3506 -u root -p < database/schema.sql
mysql -h 127.0.0.1 -P 3506 -u root -p < database/sample-data.sql
```

---

## 4. REST API Endpoints Summary

| Resource | Base Path | Supported Operations & Rules |
|---|---|---|
| **Dashboard** | `/api/dashboard/summary` | `GET` aggregated counts, status breakdowns, upcoming renewals, pending docs |
| **Customers** | `/api/customers` | `GET` (with `?search=`), `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` (blocked with `409` if policies exist) |
| **Insurance Products** | `/api/insurance-products` | `GET` (with `?search=`), `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` (blocked with `409` if referenced by policies; deactivate instead) |
| **Policies** | `/api/policies` | `GET` (with `?search=`), `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/status`, `PATCH /{id}/renew`, `DELETE /{id}` (blocked with `409` if claims exist) |
| **Claims** | `/api/claims` | `GET` (with `?search=`), `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` (validates `incidentDate` within policy period; blocks delete if documents exist or `SETTLED`) |
| **Claim Documents** | `/api/claim-documents` | `GET` (`?claimId=`, `?pendingOnly=true`, `?search=`), `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/verify`, `DELETE /{id}` |

---

## 5. Running the Application

### Prerequisites
- Java 21+ (compiled with `--release 21`) & Apache Maven 3.9+
- MySQL Server 8.0+
- Node.js 20+ & npm 10+

### Start Spring Boot Backend (`http://localhost:8080`)

Set your database credentials via environment variables (do not hardcode secrets in `application.properties`):

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
cd backend
mvn spring-boot:run
```

Run backend unit tests:

```powershell
cd backend
mvn test
```

### Start Angular Frontend (`http://localhost:4200`)

```powershell
cd frontend
npm install
npm start
```

Open `http://localhost:4200` in your browser.

---

## 6. Verification & Postman Testing

Import [postman/Insurance_Policy_Claims_API.postman_collection.json](postman/Insurance_Policy_Claims_API.postman_collection.json) into Postman and verify:

1. **Create customer/product and issue a policy** (`POST /api/customers`, `POST /api/policies`).
2. **Register a valid claim** within `[policy.startDate, policy.endDate]` (`201 Created`).
3. **Register an invalid claim** outside policy dates (`400 Bad Request` with descriptive JSON error).
4. **Attempt to delete a policy with claims** (`409 Conflict`), then cancel via `PATCH /api/policies/{id}/status`.
5. **Add & verify document metadata** (`POST /api/claim-documents`, `PATCH /api/claim-documents/{id}/verify`).
6. **Update claim status** (`PATCH /api/claims/{id}/status`) and confirm Dashboard grouping updates.

---

## 7. Submission Checklist & Screenshots

See [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md) and the `screenshots/` folder for all 8 verification screenshots (`01_project_setup.png` through `08_database_mysql.png`).
