# Incidents

## Before starting: `npm test` did not run

**How it was found:** Ran `npm test` on a clean clone with Node 22.24. It failed with MODULE_NOT_FOUND.

**Cause:** Node 22 does not accept a directory as the argument to `node --test`.

**Fix:** The script now names the test files with a pattern.
