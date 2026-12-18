# Code0 development activity log

**Project:** ApplyTrack — Placement Application Tracker  
**Assessment:** Frigga Cloud Labs — Software Developer Intern  
**Date:** 18 December 2026  
**Tool:** Code0 VS Code extension, Codex provider

The initial project was scaffolded with ChatGPT assistance; the following three real activities were then carried out in Code0. These are based on the actual Code0 conversations and local terminal/browser evidence.

## C0-01 — Understand application architecture

**Goal:** Understand the source before editing it.

**Request:** Analyse the MERN project currently open in the workspace, explain architecture, React components, Express APIs, MongoDB schema and the complete data flow; provide actual files and functions; do not modify files.

**Code0 findings:** The frontend uses `client/src/App.jsx`, a dedicated API client and React state. The API routes/controllers validate data before reading or writing the `Application` Mongoose model in `server/models/Application.js`. Code0 also described the centralized error handling in `server/middleware/errors.js` and the `validateApplication` routine.

**Independent verification:** Reviewed the architecture and compared it with the running application and the existing passing REST/MongoDB integration tests. Code0 reported no edits or test runs during this read-only activity.

**Outcome:** A clearer understanding of the structure, responsibilities, data flow and limitations; identified the deadline-display inconsistency for further investigation.

## C0-02 — Diagnose and improve the deadline display

**Problem:** `upcomingCount` counts only eligible deadlines today or later, but `DeadlineList` included past dates. Sorting and taking the first four could hide upcoming applications behind overdue ones.

**Code0 request:** Review the calculation and component in `client/src/App.jsx`; propose a minimal change preserving overdue visibility. Then implement separate Upcoming and Overdue groups, with up to four records per group, sorted by deadline, excluding Offer and Rejected, preserving the existing styling, badges and count calculation.

**Code0 output:** Edited only `client/src/App.jsx`, added two groups and empty-state messages; reported JSX compilation and grouping/sorting/status checks passed.

**Independent verification:** Production build succeeded; the original 13 tests passed. Restarted the demo after a localhost connection-refused error and verified that it loaded. The final browser screenshot shows the Overdue section and its empty state. An actual overdue record was not independently demonstrated in the screenshots.

**Outcome:** Upcoming records are no longer displaced by overdue records in the same four-slot list. The count semantics and overdue visibility are preserved.

## C0-03 — Improve API regression-test coverage

**Goal:** Add a genuine missing validation edge case.

**Request:** Review `tests/applications.test.js`; add one integration test for an empty PATCH request returning HTTP 400 and preserving the original MongoDB record. Modify only the test file; do not change application logic or dependencies.

**Code0 output:** Added a test that creates an application, sends an empty PATCH body, checks HTTP 400, and compares the complete stored record before and after. Syntax check passed; the AI tool's integration execution was blocked by temporary-directory filesystem permissions.

**Independent verification:** Ran `npm test` directly in the Windows PowerShell terminal. Result: **14 tests, 14 passed, 0 failed, 0 skipped**.

**Outcome:** Expanded coverage from 13 to 14 integration tests; no application-logic or dependency changes were reported for this activity.

## Tool access and transparency

Initial OpenRouter requests reached the free-model quota; the alternate Copilot provider encountered authentication/authorization errors. I switched to Codex within Code0, which produced the three successful activities above. Provider failures are not counted as completed activities. The supplied screenshots document the successful conversations and independent test run. Browser CRUD smoke checks support the project verification but are not counted as a fourth Code0 activity.
