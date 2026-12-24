-- Keep existing duplicate leads (they may have notes), but leave the id on the earliest only.
UPDATE leads SET submission_id = NULL
WHERE id NOT IN (SELECT MIN(id) FROM leads GROUP BY submission_id);

CREATE UNIQUE INDEX leads_submission_id ON leads (submission_id);
