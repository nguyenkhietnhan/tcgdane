-- SCRUM-163: a picture removed on a takedown request. The mark stays, so the image copy never
-- brings it back; the key says which stored file was removed. A catalog import writes neither.

alter table public.product
  add column image_removed_at timestamptz,
  add column image_removed_key text;
alter table public.card_set
  add column logo_removed_at timestamptz,
  add column logo_removed_key text;
