-- Assign orphan links (links without any page_links entry) to their owner's main page.
-- This is a one-time migration to ensure all existing links have proper page associations.

INSERT INTO page_links (id, page_id, link_id, position, created_at)
SELECT
  gen_random_uuid(),
  p.id AS page_id,
  l.id AS link_id,
  l.position,
  NOW()
FROM links l
JOIN pages p ON p.user_id = l.user_id AND p.is_main = true
WHERE NOT EXISTS (
  SELECT 1 FROM page_links pl WHERE pl.link_id = l.id
);
