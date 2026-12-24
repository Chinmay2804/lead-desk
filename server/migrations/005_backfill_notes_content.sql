-- 003 copied nothing: its WHERE clause matched only rows that already had content.
UPDATE notes SET content = body WHERE content IS NULL;
