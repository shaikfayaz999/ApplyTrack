# Test results and known limitations

## Baseline automated checks

The React production build completed successfully and the API integration suite passed all 13 checks in the development environment on 18 December 2026, before the Code0 test improvement. Tests use a real, temporary MongoDB 7.0.24 server with fictional data.

| ID | Check | Result |
|---|---|---|
| API-01 | API health confirms MongoDB connection | Pass |
| API-02 | Create; inspect actual document in database | Pass |
| API-03 | Empty/list collection | Pass |
| API-04 | Retrieve application by ID | Pass |
| API-05 | Patch status and preserve other fields | Pass |
| API-06 | Delete record and check MongoDB | Pass |
| API-07 | Required-field and whitespace validation | Pass |
| API-08 | Invalid enum, date and unsafe URL | Pass |
| API-09 | Unknown field and non-string input rejection | Pass |
| API-10 | Status filter, case-insensitive search and literal regex characters | Pass |
| API-11 | Invalid/missing ID returns 400/404 | Pass |
| API-12 | Invalid update leaves original record unchanged | Pass |
| API-13 | Malformed JSON and unknown API route | Pass |

## Final local verification — 18 December 2026

| Command / check | Observed result |
|---|---|
| `npm run build` after the deadline-display improvement | Successful Vite production build |
| `npm test` before adding the new test | 13 passed, 0 failed |
| `npm run demo` | App served at http://127.0.0.1:5000 using real temporary MongoDB |
| API-14: Empty PATCH returns 400 and preserves complete stored record | Added using Code0; final Windows integration run passed |
| `npm test` after API-14 | **14 passed, 0 failed, 0 cancelled, 0 skipped** |

The baseline `API_TEST_RESULTS.txt` and `UI_TEST_RESULTS.txt` remain historical logs from the initial development environment. The final 14-test result is documented by the candidate's actual terminal screenshot in the submission evidence PDF.

Code0 could not run its integration suite within the tool's filesystem permissions; the candidate's own PowerShell run succeeded. A browser connection-refused error occurred when the demo process was not running. Running `npm run demo` restored the site; the terminal must stay open while demonstrating the temporary server.

## Debugging

An initial temporary MongoDB boot failed with an OS-level "Operation not permitted" error. The disposable demo/test instance was configured without Unix-domain socket creation (on non-Windows) and diagnostic data collection. After restarting, MongoDB accepted connections and the full suite passed. Normal-mode MongoDB remains independently configured through MONGO_URI.

## Browser smoke tests

The following checks passed using a real Chromium browser against the locally running React/Express/MongoDB demo on 18 December 2026:

| ID | Workflow | Observed result |
|---|---|---|
| UI-01 | Load six records | All six fictional MongoDB records render |
| UI-02 | Add a record, reload | New record remains available after reload |
| UI-03 | Edit role, change status | Both changes reflected in browser |
| UI-04 | Search, filter, sort, clear | Results match current controls |
| UI-05 | Delete | Record removed and dashboard refreshes |
| UI-06 | Whitespace-only company | API validation shown in the form |
| UI-07 | 390px mobile viewport | No document overflow; rows display as cards |
| UI-08 | Browser errors | No uncaught browser page errors observed |

A first browser test could not locate the status select by its exact accessible name. The form select was given an explicit accessible label, and the revised smoke test passed. The mobile layout was also improved from a scrolling table to vertically stacked record cards.

The screenshots in this directory are from the verified demo, not mockups.

## Final manual browser checks (candidate Windows session)

| Workflow | Evidence and result |
|---|---|
| Dashboard | Displayed seven demo applications after adding a sample record |
| Add a sample application | Form populated with company, role, type, status and dates; new record present in the table |
| Inline status update | Changed sample application from Applied to Interview; “Status updated.” shown |
| Status dropdown | Saved, Applied, Assessment, Interview, Offer and Rejected visible |
| Delete a record | Confirmation shown; after confirmation, count decreased from seven to six and “Application deleted.” appeared |
| Overdue deadline section | Overdue heading and “No overdue deadlines.” empty state visible |

These observations supplement the initial automated browser smoke run above. The final screenshots do not independently prove an actual overdue-record example, or a fresh final run of search/filter, editing all fields or mobile layout.

The demo is a local single-user workspace; no authentication or authorization, no remote public deployment, and the temporary database is discarded on shutdown. Use sample records in evaluation demonstrations.
