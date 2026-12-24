# Incidents

## Before starting: `npm test` did not run

**How it was found:** Ran `npm test` on a clean clone with Node 22.24. It failed with MODULE_NOT_FOUND.

**Cause:** Node 22 does not accept a directory as the argument to `node --test`.

**Fix:** The script now names the test files with a pattern.

## 1. Late-night leads missing from the summary

**How it was found:** Read `digest.js`: the start of the window had no time zone offset but the end did. Confirmed with a test run under `TZ=UTC`.

**Cause:** The code assumed a server in Mumbai runs on IST. AWS Lambda runs on UTC in every region, so the window started at 05:30 IST and leads from 00:00 to 05:30 were in no summary. A laptop set to IST hides this. The README repeated the same wrong assumption.

**Fix:** Added `+05:30` to the start time and corrected the README. Summaries already sent are not re-sent.

## 2. "Leads today" drops to zero on the live site

**How it was found:** The report said it only happens live. The README says Lambda runs several copies of the API and shuts idle ones down; `app.js` kept the count in a variable.

**Cause:** Each copy had its own count, starting at zero. A new copy, or one that had not received a lead, reported zero. A laptop runs one long-lived copy, so it looked fine. The day also rolled over at UTC midnight (05:30 IST).

**Fix:** The count is now read from the database, from midnight IST. It costs one query per request.

## 3. The leads list takes several seconds

**How it was found:** Counted the queries behind `GET /api/leads`, using the README figure of about 10 ms per query.

**Cause:** After fetching the list, the code ran up to two more queries for every lead (owner name, note count). With 400 leads that is up to about 800 round trips, or roughly 8 seconds. A local database has no round trip, so it looked fast.

**Fix:** One query with a join and a count subquery, plus indexes on `notes.lead_id` and `leads.created_at`. Pagination would be the next step if the list keeps growing; it changes the UI, so it was left out.

## 4. A sales manager can see Accounts leads

**How it was found:** Compared `leadScope` with the rules in its own comment, then checked every route that returns lead data.

**Cause:** Managers were treated like admins. Separately, opening a lead or adding a note by id had no access check at all, and the summary endpoint returned every lead to any caller.

**Fix:** Managers are limited to their team, both by-id routes use the same rule as the list, and the summary endpoint returns only the date and count.

**Still open:** the `x-user-id` header is trusted without any login, and `/api/internal/digest` can be triggered by anyone. Both need real authentication (a login, and a secret for the scheduler) before this is safe on the internet.

## 5. Notes show empty after the migration

**How it was found:** The API reads `notes.content`, so read the migration that created that column.

**Cause:** `003` ran `UPDATE ... WHERE content IS NOT NULL` on a column that had just been added and was empty everywhere, so nothing was copied. The text is still safe in `body`. The seed script also wrote only `body`.

**Fix:** A new migration, `005`, copies `body` into `content` where it is missing. `003` is unchanged because it has already run in production. The seed script writes both columns.

## 6. Duplicate leads and thank-you messages

**How it was found:** The README says mobile users tap Send more than once. The form sends a `submission_id`, so followed it through the API.

**Cause:** The id was stored but never checked, so every tap created a lead and sent an email.

**Fix:** A unique index on `submission_id`; the email is sent only when a row is actually inserted. The database enforces this, so it holds across Lambda copies, where a check-then-insert would not. Because the lead is now saved before the email, a failed email is logged and not retried. Existing duplicate rows are left for the team to review. This relies on every embedded form sending a `submission_id`.
