# Incidents

## Before starting: `npm test` did not run

**How it was found:** Ran `npm test` on a clean clone with Node 22.24. It failed with MODULE_NOT_FOUND.

**Cause:** Node 22 does not accept a directory as the argument to `node --test`.

**Fix:** The script now names the test files with a pattern.

## 1. Late-night leads missing from the summary

**How it was found:** Read `digest.js`: the start of the window had no time zone offset but the end did. Confirmed with a test run under `TZ=UTC`.

**Cause:** The code assumed a server in Mumbai runs on IST. AWS Lambda runs on UTC in every region, so the window started at 05:30 IST and leads from 00:00 to 05:30 were in no summary. A laptop set to IST hides this. The README repeated the same wrong assumption.

**Fix:** Added `+05:30` to the start time and corrected the README. Summaries already sent are not re-sent.
