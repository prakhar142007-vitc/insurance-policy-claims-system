# Academic Submission & Test Evidence Template

## 1. Student and Project Details

| Field | Details |
|---|---|
| Group / Team / Batch Name | [Enter Group/Team/Batch name] |
| Student Name | [Enter full name] |
| Student ID / Register Number | [Enter ID] |
| Project Title | 15. Insurance Policy and Claims Administration System |
| Course / Lab / Batch | [Enter details] |
| Submission Date | [DD-MM-YYYY] |
| GitHub Repository URL | [Insert GitHub repository URL] |

---

## 2. Testing and Results

| Test Case | Steps / Input | Expected Result | Actual Result |
|---|---|---|---|
| Create / Read | Create one valid customer, product, policy, and open list/detail view | Record persists in MySQL and displays in Angular UI | Pass / Fail |
| Update | Modify an existing customer, policy, or claim record | Updated value persists after browser refresh | Pass / Fail |
| Delete / Status | Delete an unreferenced document/customer or cancel a policy with claims | Permitted delete succeeds; policy with claims rejects `DELETE` (`409`) and cancels via status update | Pass / Fail |
| Invalid Input | Submit blank required fields, invalid email, or `endDate <= startDate` | Field-level Angular validation error and `400 Bad Request`; no invalid row saved | Pass / Fail |
| Business Rule — Valid Claim | Register claim with `incidentDate` inside `[policy.startDate, policy.endDate]` | Claim created (`201 Created`) and shown on Dashboard | Pass / Fail |
| Business Rule — Invalid Claim | Register claim with `incidentDate` outside policy validity dates | Rejected (`400 Bad Request`) with policy validity period error | Pass / Fail |
| Document Metadata & Dashboard | Add `PENDING` document, verify via `PATCH /verify`, update claim status | Document status becomes `VERIFIED`; Dashboard pending count & claim status grouping update | Pass / Fail |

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
