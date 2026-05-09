-- Add unique constraint on page_links(page_id, link_id) to prevent duplicate link assignments.
-- This constraint is defined in the schema but was never created in a migration.
-- It ensures a link can only be assigned to a given page once.

-- First remove any duplicates that may exist (keep the one with the lowest position)
DELETE FROM page_links
WHERE ctid NOT IN (
  SELECT DISTINCT ON (page_id, link_id) ctid
  FROM page_links
  ORDER BY page_id, link_id, position ASC
);

-- Now create the unique index
CREATE UNIQUE INDEX IF NOT EXISTS "idx_page_links_page_id_link_id" ON "page_links" ("page_id", "link_id");
