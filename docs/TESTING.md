# Test results and known limitations

## Automated checks

The React production build completed successfully and the API integration suite passed all 13 checks in the development environment on 18 December 2026. Tests use a real, temporary MongoDB 7.0.24 server with fictional data.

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

## Candidate's manual UI acceptance checklist

Use the real demo or a persistent database. Record your own result before submitting.

- [ ] Dashboard renders with application counts and deadline list.
- [ ] Create a new application; reload and verify it remains.
- [ ] Edit details and change status; verify statistics update.
- [ ] Search and filter records; sort by deadline.
- [ ] Submit invalid data and verify the error message.
- [ ] Delete the temporary application; verify it disappears after reload.
- [ ] Check a narrow/mobile-width browser layout.
- [ ] Capture a dashboard screenshot and an add/edit screenshot.

The demo records are fictional, not actual placement applications. Use only fictional data in shared screenshots.
