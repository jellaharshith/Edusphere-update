-- Add columns for external-source sync (GitHub internship lists, etc.)
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS apply_url TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'manual';
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS source_id TEXT;

-- Full unique constraint (PostgreSQL allows multiple NULLs in UNIQUE columns)
ALTER TABLE public.listings ADD CONSTRAINT listings_source_id_unique UNIQUE (source_id);

-- Allow any authenticated user to insert externally-synced listings
DROP POLICY IF EXISTS "Users insert synced listings" ON public.listings;
CREATE POLICY "Users insert synced listings" ON public.listings FOR INSERT
  WITH CHECK (source <> 'manual' AND auth.uid() IS NOT NULL);
