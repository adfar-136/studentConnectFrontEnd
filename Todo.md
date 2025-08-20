# TODO

- [x] Add backend controller and route for creating valid student IDs (ValidStudentId) for student registration
- [x] Add UI in Admin Dashboard for creating valid student IDs
- [x] Add UI for listing valid student IDs in Admin Dashboard with pagination and search
- [ ] Add UI and backend for deleting valid student IDs in Admin Dashboard (future enhancement)
- [x] Seed cloud MongoDB database with sample data for all collections ✅
- [x] Fix admin password login issue ✅
- [x] Prepare server for Render deployment ✅
- [x] Centralize frontend API requests and update to use live backend ✅
- [x] Update all remaining frontend components to use centralized API configuration ✅
- [x] Fix null reference error in DutyManagement component ✅
- [x] Fix horizontal scrolling issue in student queries table ✅
- [x] Enhance tooltip functionality for truncated content in queries table ✅
- [x] Update CORS configuration to allow deployed Netlify frontend ✅
- [x] Create comprehensive project documentation for college submission ✅

# Student Query/Complaint System
- [ ] Design and implement a Query schema/model (fields: student, subject, description, status, adminReply, forwardedTo, createdAt, updatedAt, etc.)
- [ ] Add backend endpoints for students to raise queries and for admins to view, reply, update status, and forward queries
- [ ] Add UI for students to raise queries from their dashboard and view status/replies
- [ ] Add UI for admins to view all queries, reply, update status, and forward as email if needed
- [ ] Integrate email sending for forwarding queries to concerned persons
- [ ] Ensure all query actions/replies are reflected in the student dashboard 