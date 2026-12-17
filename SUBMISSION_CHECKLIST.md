# Academic Submission & Test Evidence Template

## 1. Student and Project Details

| Field | Details |
|---|---|
| Group / Team / Batch Name | [Enter Group/Team/Batch name] |
| Student Name | Prakhar Agrawal |
| Student ID / Register Number | [Enter ID] |
| Project Title | 15. Insurance Policy and Claims Administration System |
| Course / Lab / Batch | [Enter details] |
| Submission Date | [DD-MM-YYYY] |
| GitHub Repository URL | https://github.com/prakhar142007-vitc/insurance-policy-claims-system |

---

## 2. Testing and Results

| Test Case | Steps / Input | Expected Result | Actual Result |
|---|---|---|---|
| Create / Read | Create one valid customer, product, policy, and open list/detail view | Record persists in MySQL and displays in Angular UI | **Pass** — Verified via UI (`CUST-UI01`) and REST API (`CUST-API99`, `POL-API99`, `CLM-API99`) |
| Update | Modify an existing customer, policy, or claim record | Updated value persists after browser refresh | **Pass** — Updated `CUST-UI01` in Angular UI and confirmed persistence across full page reload |
| Delete / Status | Delete an unreferenced document/customer or cancel a policy with claims | Permitted delete succeeds; policy with claims rejects `DELETE` (`409`) and cancels via status update | **Pass** — Unreferenced delete succeeded (`204 No Content`); `DELETE /api/policies/1` returned `409 Conflict` |
| Invalid Input | Submit blank required fields, invalid email, or `endDate <= startDate` | Field-level Angular validation error and `400 Bad Request`; no invalid row saved | **Pass** — Reactive form validation and `GlobalExceptionHandler` enforced field and date rules |
| Business Rule — Valid Claim | Register claim with `incidentDate` inside `[policy.startDate, policy.endDate]` | Claim created (`201 Created`) and shown on Dashboard | **Pass** — Verified in UI (`CLM-UI01`, `2026-08-20`) and API (`CLM-API99`, `2026-06-10`) |
| Business Rule — Invalid Claim | Register claim with `incidentDate` outside policy validity dates | Rejected (`400 Bad Request`) with policy validity period error | **Pass** — `2027-02-15` on `POL-2026-0001` rejected with `400` in both UI error banner and API |
| Document Metadata & Dashboard | Add `PENDING` document, verify via `PATCH /verify`, update claim status | Document status becomes `VERIFIED`; Dashboard pending count & claim status grouping update | **Pass** — `DOC-API99` created `PENDING`, verified to `VERIFIED` via `PATCH`, and Dashboard counts updated from MySQL |

---

## 3. Screenshots Checklist

- **Screenshot 1 – Project setup**: Angular (`frontend/`) and Spring Boot (`backend/`) folders, `pom.xml`, `package.json`, `application.properties`
- **Screenshot 2 – Home/dashboard**: Operations Dashboard KPIs, Policies/Claims by status, Upcoming Renewals, Pending Docs
- **Screenshot 3 – Create**: Valid policy or claim creation form and newly saved record
- **Screenshot 4 – Read/list**: Searchable list table and detail side panel
- **Screenshot 5 – Update**: Editing an existing record and updated persisted value after refresh
- **Screenshot 6 – Delete/status**: Permitted delete or status-based cancellation/deactivation and updated list
- **Screenshot 7 – API/backend**: Postman `GET`, `POST`, `PUT`, `DELETE`/status requests & JSON responses (including `400`/`409` error test)
- **Screenshot 8 – Database**: MySQL Workbench / CLI showing `SHOW TABLES`, `SELECT *`, and `FOREIGN KEY` constraints
