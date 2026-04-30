-- =====================================================
-- Schéma Supabase pour le canvas "Goodbye Mathias"
-- À copier-coller dans : Supabase > SQL Editor > New query
-- =====================================================

-- 1) Table des éléments du canvas
create table if not exists canvas_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('postit', 'text', 'image', 'gif')),
  content text,
  color text,
  x double precision not null default 0,
  y double precision not null default 0,
  width double precision,
  height double precision,
  rotation double precision default 0,
  author_name text,
  created_at timestamptz default now()
);

-- 2) Active la diffusion temps réel (Realtime) sur cette table
alter publication supabase_realtime add table canvas_items;

-- 3) Active Row Level Security puis ouvre l'accès public
--    (canvas anonyme : tout le monde peut lire / écrire / éditer / supprimer)
alter table canvas_items enable row level security;

create policy "Lecture publique"
  on canvas_items for select
  using (true);

create policy "Écriture publique"
  on canvas_items for insert
  with check (true);

create policy "Mise à jour publique"
  on canvas_items for update
  using (true);

create policy "Suppression publique"
  on canvas_items for delete
  using (true);

-- =====================================================
-- 4) Bucket de stockage pour les images uploadées
--    À FAIRE DANS L'INTERFACE SUPABASE (Storage > New bucket) :
--    - Name : canvas-images
--    - Public bucket : OUI (coché)
--
--    Puis lance ces policies SQL :
-- =====================================================

-- Policy : tout le monde peut uploader dans le bucket
create policy "Upload public"
  on storage.objects for insert
  with check (bucket_id = 'canvas-images');

-- Policy : tout le monde peut lire les images
create policy "Lecture publique storage"
  on storage.objects for select
  using (bucket_id = 'canvas-images');
