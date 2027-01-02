# Fixora · Engineering decisions

## What took priority

The first release focuses on one complete workflow. A customer gets a reference ID, staff can assign a provider and move the request forward, and the activity timeline records what happened. Within the available time, I prioritised enforcing those rules and testing a fresh database over adding dashboard features.

## Design and trade-offs

- **One application.** Next.js keeps the public form, staff console and API routes in one TypeScript project. This simplifies deployment but ties the two interfaces to the same release.
- **Request intake.** React Hook Form and Zod give immediate feedback. The server validates again using a strict schema. It generates a UUID before inserting the row, so it can return a reference without giving anonymous users permission to read requests.
- **Access.** Supabase Auth identifies the user. An active staff record grants access. PostgreSQL grants and row-level security limit what that identity can do. The server uses the staff token for staff operations. When the session expires, staff must sign in again.
- **Assignment and status are separate.** Assigning a provider does not mean the customer was contacted. Staff record each status change explicitly. A provider must be active and offer the requested service. Area and language guide staff judgement. Making either an exact-match requirement could leave requests without candidates.
- **History.** The assignment function locks the request and timestamps the previous assignment before inserting a replacement. Database triggers validate status changes and log events. Closed requests stay locked.

## Optional features deferred

All five stretch goals from section 3 of the assignment are deferred. The examples below describe possible implementations.

| Stretch goal | Current behaviour | Proposed change |
| --- | --- | --- |
| Status counts | The list shows a filtered total and supports a status filter. | Show counts for New, Contacted, Matched and Closed across all pages. Keep search, service and area filters consistent when selecting a count. |
| Duplicate-request warning | A valid repeat submission can create another request. | Flag the same normalised phone number and service within a configurable window, initially 24 hours. Show the warning to staff so anonymous visitors cannot learn another customer's submission history. Allow legitimate repeat visits. |
| Ranked provider suggestions | Eligible providers appear by name with area and language visible. | Rank matches on both area and language first, then a single match, then remaining eligible providers. Break ties by name and leave the final choice to staff. |
| Rate limiting or bot protection | The form validates fields and disables submission while saving. There is no dedicated application-level throttle. | Limit repeated submissions using a shared counter, return HTTP 429 with retry guidance and cover direct insert paths as well as the form. |
| CSV export or calendar view | Staff review preferred dates in request details. | Offer a staff-only CSV of filtered results with spreadsheet formula protection, or group requests by preferred date in an agenda. The assignment offers these as alternatives. |

## Additional improvements outside the stretch goals

**Staff invitations and role-based access control (RBAC).** Time constraints left staff provisioning with the project administrator. All active staff currently have the same operational permissions. A future admin role could invite and deactivate staff while operators continue managing requests. Enforce role checks on the server and in the database, and record who changed access and when. Keep public staff registration disabled in the app.

**Session renewal.** Consider automatic token refresh for long shifts. Recheck active staff membership before granting continued access and retain explicit sign-out.

## AI assistance and time

ChatGPT and Codex assisted with implementation, SQL, debugging, tests, review and documentation. AI-generated service illustrations were also used. The repository tests cover workflow rules and a local PostgreSQL-compatible database. Browser checks used simulated Supabase responses.

Development time was not tracked consistently enough to provide a reliable total.
