# Code0 development activities — evidence log

FRIGGA requires 3–5 actual development activities with Code0 and independent verification. The following are proposed tasks, not completed claims. Perform them in VS Code against the ApplyTrack source, capture actual responses, and record the results. Do not paste credentials or confidential files into any AI tool.

| ID | Development activity | Actual Code0 response | Independent verification | Final outcome / screenshot |
|---|---|---|---|---|
| C0-01 | Architecture exploration | Pending | Pending | Pending |
| C0-02 | API input validation review | Pending | Pending | Pending |
| C0-03 | Debugging and test design | Pending | Pending | Pending |
| C0-04 | Frontend-to-database data flow | Pending | Pending | Pending |

## Suggested prompts and checks

### C0-01 — Understand the project architecture
Prompt: "Inspect this ApplyTrack workspace. Explain how the React frontend, Express routes, controllers, validation, Mongoose model and MongoDB are connected. Cite exact existing file paths. Do not edit files."

Verify: open client/src/api.js, server/app.js, server/routes/applications.js, server/controllers/applications.js and server/models/Application.js. Check whether the described routes and file paths match.

### C0-02 — Review API validation and suggest a precise improvement
Prompt: "Review server/utils/validation.js and server/models/Application.js. Identify one edge case or redundant check in create/update validation. Explain its effect and propose a minimal fix. Do not edit files yet."

Verify: inspect the cited lines and run tests. If a suggestion is appropriate, make the small change, add an independently verified test and rerun npm test. Reject inaccurate suggestions and record why.

### C0-03 — Improve testing/debugging
Prompt: "Inspect tests/applications.test.js and the application routes. Suggest one additional integration test that covers a genuine missing edge case. Specify request, expected HTTP status and database assertion. Do not modify the code."

Verify: compare with existing tests, add a valid missing test if useful, run npm test, and record its actual result.

### C0-04 — Trace a real user workflow
Prompt: "Trace creating an application through client/src/App.jsx, client/src/api.js, POST /api/applications, validation and the Mongoose model. Identify how errors reach the UI. Cite actual methods and file paths; do not make changes."

Verify: create a fictional record in the browser, reload, edit it and delete it. Test an invalid company and confirm the error message. Compare the flow to source.

## Evidence format

For each task, save a screenshot showing the prompt and Code0 response. Write what Code0 suggested, what you independently checked, whether you accepted or rejected the advice, and the actual result. If a task is blocked by provider quota, record it as blocked instead of claiming usage.
