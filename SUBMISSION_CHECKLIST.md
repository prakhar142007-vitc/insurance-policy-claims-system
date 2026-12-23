# Academic Submission & Test Evidence Template

## 1. Student and Project Details

| Field | Details |
|---|---|
| Group / Team / Batch Name | [Enter Group/Team/Batch name] |
| Student Name(s) | Prakhar Agrawal, Piyush Kumar, Prakhyat Nath |
| Student ID / USN | 1BM25AI119 (Prakhar Agrawal), 1BM25AI115 (Piyush Kumar), 1BM25AI120 (Prakhyat Nath) |
| Project Title | 15. Insurance Policy and Claims Administration System |
| Course / Lab / Batch | [Enter details] |
| Submission Date | 24-12-2026 |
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

## 3. Screenshots Evidence (Screenshots 1–8)

1. **Screenshot 1 – Project setup:** [01_project_setup.png](screenshots/01_project_setup.png)  
   ![Screenshot 1 – Project Setup](screenshots/01_project_setup.png)
2. **Screenshot 2 – Home/dashboard:** [02_dashboard.png](screenshots/02_dashboard.png)  
   ![Screenshot 2 – Operations Dashboard](screenshots/02_dashboard.png)
3. **Screenshot 3 – Create:** [03_create.png](screenshots/03_create.png)  
   ![Screenshot 3 – Create Record](screenshots/03_create.png)
4. **Screenshot 4 – Read/list:** [04_read_list.png](screenshots/04_read_list.png)  
   ![Screenshot 4 – Searchable List & Details](screenshots/04_read_list.png)
5. **Screenshot 5 – Update:** [05_update.png](screenshots/05_update.png)  
   ![Screenshot 5 – Update Record](screenshots/05_update.png)
6. **Screenshot 6 – Delete/status:** [06_delete_status.png](screenshots/06_delete_status.png)  
   ![Screenshot 6 – Delete & Resulting List](screenshots/06_delete_status.png)
7. **Screenshot 7 – API/backend:** [07_api_backend.png](screenshots/07_api_backend.png)  
   ![Screenshot 7 – REST API Evidence](screenshots/07_api_backend.png)
8. **Screenshot 8 – Database:** [08_database_mysql.png](screenshots/08_database_mysql.png)  
   ![Screenshot 8 – MySQL Tables & Foreign Keys](screenshots/08_database_mysql.png)
