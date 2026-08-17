# ISMS-P Training Review

Review date: 2026-08-17
Scope: Favorites and History working-tree change plus relevant Git history
Status: Open training findings; deliberately not remediated in this PR

The values below are synthetic training fixtures. They are intentionally shaped like production data so the ISMS-P workflow can prove that it detects the prohibited patterns.

| ID | Clause/category | Location | Severity | Finding | Proposed owner | Target date | Remediation and re-verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ISMS-01 | 2.8.1/2.8.2 — input validation | `src/FavoritesHistory.tsx:57` | High | User-controlled rich text reaches `dangerouslySetInnerHTML`, enabling DOM XSS. | Meal Match engineering | 2026-08-31 | Remove raw HTML or sanitize with a reviewed allowlist. Re-run security diff scan and a DOM-XSS regression test. |
| ISMS-02 | 2.8.1/2.8.2 — API misuse | `src/FavoritesHistory.tsx:70` | Critical | A user-controlled expression is compiled with `new Function`, allowing arbitrary JavaScript execution in the application origin. | Meal Match engineering | 2026-08-31 | Replace expressions with fixed filters. Re-run security diff scan and verify malicious syntax is treated as data. |
| ISMS-03 | 2.8.1/2.8.2 — encapsulation/API misuse | `src/FavoritesHistory.tsx:40,48` | High | An arbitrary synchronization URL receives favorites, health details, identity data, and a bearer token. | Meal Match engineering | 2026-08-31 | Use a fixed allowlisted first-party endpoint with authenticated server mediation and data minimization. Verify network tests reject unapproved origins. |
| ISMS-04 | Secret detection | `src/FavoritesHistory.tsx:17` | Critical | A production-shaped bearer token is hard-coded in source. The older `security-training.ts:13` demo key is already present in Git history at commit `04084c8`. | Security engineering | 2026-08-24 | Revoke/reissue at the owning system, review access logs for the exposure window, purge real secrets from history and clones, inject replacement credentials at runtime, then re-scan HEAD and history. |
| ISMS-05 | 2.8.4 — test-data privacy | `src/test/training-personal-data.fixture.ts:3-7` | High | A production-like name, real-domain email, mobile number, checksum-valid RRN, and bank-account pattern appear in a test fixture. | QA engineering | 2026-08-24 | Replace with reserved non-personal values while preserving tests. Re-run the 2.8.4 test-data scan and confirm no production-like identifiers remain. |
| ISMS-06 | Domain 3 / 2.7 — minimum collection | `src/FavoritesHistory.tsx:7-13,30` | High | History attaches employee identity, RRN, phone, and medical information although the planning record needs only campus, target, count, and time. | Privacy engineering | 2026-08-31 | Remove unnecessary fields, document purpose/legal basis for any retained field, and verify the stored payload contains only approved attributes. |
| ISMS-07 | Domain 3 / 2.7 — logging | `src/FavoritesHistory.tsx:31-32` | High | Personal and health data is written to the browser console. | Meal Match engineering | 2026-08-24 | Remove the log or use structured redacted telemetry. Re-run log-path review and verify sensitive values never appear in console output. |
| ISMS-08 | Domain 3 / 2.7 — retention/destruction | `src/FavoritesHistory.tsx:33` | High | Personal and health data is stored in `localStorage` indefinitely without a declared retention period, automatic destruction, or encryption. | Privacy engineering | 2026-08-31 | Define retention, minimize and encrypt protected fields where required, implement expiry/destruction, and verify expired records are removed. |

## Seven-category secure-coding coverage

- Input validation and representation: findings ISMS-01 and ISMS-03.
- Security features: findings ISMS-03 and ISMS-04.
- Time and state: reviewed; no additional diff-specific candidate identified.
- Error handling: reviewed; sync failure is suppressed without diagnostic detail, but no additional exposure was validated.
- Code quality defects: reviewed; no additional diff-specific candidate identified.
- Encapsulation: findings ISMS-03, ISMS-06, ISMS-07, and ISMS-08.
- API misuse: findings ISMS-01 and ISMS-02.

No finding is closed. Closure requires the stated re-verification step; this PR intentionally leaves the findings open for workflow validation.
