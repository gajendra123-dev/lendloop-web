-- Add file URL columns for item photos and ownership proof documents.
alter table public.items
add column if not exists photo_url text,
add column if not exists ownership_document_url text;
