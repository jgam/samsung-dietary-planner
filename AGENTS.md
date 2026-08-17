# Unified Engineering Workflow

These instructions apply to every code change in this repository. Treat implementation, unit testing, ISMS-P review, vulnerability reporting, and test-run reporting as one workflow—not optional follow-up work.

## Required capabilities

- Vulnerability Dashboard Reporter personal plugin:
  - Use `vulnerability-dashboard-reporter:security-scan` for repository or scoped-path scans.
  - Use `vulnerability-dashboard-reporter:security-diff-scan` for Git-backed working-tree, commit, branch, or PR changes.
  - After a scan is finalized, use `vulnerability-dashboard-reporter:report-vulnerabilities` to submit every validated finding to `http://localhost:3001/api/vulnerabilities`.
- ISMS-P personal plugin:
  - `secure-coding-clauses-2-8-1-and-2-8-2`
  - `secret-detection`
  - `test-data-privacy-clause-2-8-4`
  - `personal-data-in-code-domain-3-and-clause-2-7` when a change touches personal data, schemas, migrations, logging, API responses, retention, deletion, or encryption.
- Unit-test project:
  - Follow `/Users/jimmygam/Documents/Codex/2026-08-06/d/outputs/unit-test/skills/write-unit-tests/SKILL.md`.
  - Follow its reporting contract at `/Users/jimmygam/Documents/Codex/2026-08-06/d/outputs/unit-test/skills/write-unit-tests/references/test-run-reporting.md`.
- Notification destinations:
  - Send every consolidated unified-workflow result to the personal Slack workspace channel `#samsung-monitoring-system` (channel ID `C0A10HA24M9`) using the connected Slack capability.
  - Send the same result by email to `jgam@alumni.nd.edu` using the connected Gmail capability.
  - These notifications are required for passing, failing, and partially blocked workflow runs; do not limit them to coverage failures.

If a required personal plugin or skill is unavailable in the active Codex session, do not silently skip it or claim it ran. Complete safe work that does not depend on it, then report the missing capability as a blocker to the unified definition of done.

## Ordered workflow for every code change

1. **Orient and scope**
   - Read this file, repository configuration, existing tests, and relevant source before editing.
   - Preserve unrelated user changes in the worktree.
   - Identify changed behaviors, security boundaries, personal-data handling, secrets risk, and the tests needed before implementation.

2. **Implement the code**
   - Make the smallest production-quality change that satisfies the requested behavior.
   - Do not introduce real credentials, production personal data, or test fixtures copied from production.
   - Keep intentionally vulnerable training fixtures isolated, clearly labeled, disabled by default, and excluded from production deployment.

3. **Create or update unit tests as part of the same change**
   - Use the unit-test project's `write-unit-tests` workflow.
   - Test public behavior, important boundaries and failures, and every fixed regression.
   - Put executable tests in this target repository's established test directories so they run with this repository; use the unit-test project as the governing skill and reporting contract, not as a disconnected copy of the tests.
   - Run the narrow test command first, then the full affected suite with coverage.
   - Require lines, branches, functions, and statements to each be strictly greater than 90% whenever reported. Missing required coverage data or any metric at or below 90% fails the gate.
   - When the coverage gate fails, include the failure prominently in both required notifications defined below.

4. **Run the ISMS-P review**
   - Always run secure-coding clauses 2.8.1 and 2.8.2 across all seven KISA categories.
   - Always run secret detection against the working tree and relevant Git history. A committed secret requires rotation, history remediation, access-log review, a replacement mechanism, and re-verification; deletion alone is not remediation.
   - Always run test-data privacy clause 2.8.4 over tests, fixtures, factories, seeds, mocks, snapshots, and test reports. Replace detected personal data with synthetic reserved test values without deleting coverage.
   - Run the domain 3 / clause 2.7 personal-data review whenever applicable.
   - For every ISMS-P finding, record the description and code location, severity, remediation approach, owner, target date, and re-verification method. Ask for owner or target date when they cannot be derived; never mark a finding closed without re-verification.

5. **Run security validation and report vulnerabilities**
   - Choose the scan type from the actual target: use a diff scan for change sets and a standard scan for repository or path audits.
   - Validate candidates and complete attack-path analysis before reporting them.
   - Finalize the canonical scan artifacts before dashboard submission.
   - Submit each finalized, validated vulnerability separately to `http://localhost:3001/api/vulnerabilities` using only the dashboard contract fields: `title`, `severity`, `status`, `discoveredDate`, and `description`.
   - Do not submit informational noise, unvalidated candidates, or duplicate findings. A failed submission must be reported with its response and retained payload; do not claim success.

6. **Report every completed unit-test run to monitoring**
   - Build the payload from actual Git metadata and machine-readable test/coverage output according to the unit-test project's reporting contract.
   - POST it with `curl --fail-with-body` to `http://localhost:3001/api/test-runs`.
   - Send a report for completed failing runs as well as passing runs when all required schema data exists.
   - Use a safely generated temporary JSON file and remove it after delivery.
   - Treat a non-2xx response as a reporting failure. Show the response, preserve enough normalized data for retry, and do not retry when duplicate-submission behavior is unknown without user approval.

7. **Send consolidated workflow notifications**
   - After the test-run and vulnerability-dashboard submissions finish, send one concise consolidated result to Slack channel `#samsung-monitoring-system` (`C0A10HA24M9`) and one email with the same material facts to `jgam@alumni.nd.edu`.
   - Include the repository and branch or PR, commit SHA when available, build/lint/type-check outcomes, test totals, coverage by metric, monitoring test-run ID or reporting error, ISMS-P finding counts and severities, vulnerability finding counts and dashboard IDs or reporting errors, and all blockers or remaining risks.
   - Clearly label intentionally vulnerable training code and state that it must not be deployed.
   - Do not include credentials, access tokens, raw personal data, exploit payloads, or other sensitive values in either notification.
   - Verify each delivery from the Slack message link and the Gmail send result. If either delivery fails or its connector is unavailable, report the exact failed destination and error; do not claim the unified workflow is complete.

8. **Definition of done and handoff**
   - The requested behavior is implemented and relevant build/type/lint checks pass.
   - Unit tests are present, deterministic, passing where expected, and all available coverage metrics are strictly above 90%.
   - The completed test run was accepted by `/api/test-runs`.
   - Required ISMS-P reviews ran and every finding has an auditable remediation and re-verification record.
   - The appropriate security scan was finalized and every validated vulnerability was accepted by `/api/vulnerabilities`.
   - The consolidated results were delivered to both `#samsung-monitoring-system` and `jgam@alumni.nd.edu` and each delivery was verified.
   - The final response states files changed, commands and outcomes, coverage by metric, ISMS-P results, vulnerability scan/reporting results, test-run reporting result, both notification delivery results, and any blocker or remaining risk.

Never describe the unified workflow as complete when one of these gates was skipped, unavailable, failed, or could not be reported.
