-- Adds the "draft" painting status: a work that exists in admin but is not shown to visitors.
-- Run this file on its own, before 202612121001_hide_draft_paintings.sql: Postgres does not allow
-- a new enum value to be used in the same transaction that adds it.
-- Re-runnable.

alter type public.painting_status add value if not exists 'draft';
