-- PivotNPress Letters — Initial Schema, RLS Policies & Private Storage
-- Migration: 001_initial_schema.sql

-- Enable pgcrypto if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Automatic updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Collections table
CREATE TABLE IF NOT EXISTS public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  postmark_date text NOT NULL DEFAULT 'DEC 09 · YR 01',
  postmark_location text NOT NULL DEFAULT 'PIVOTNPRESS POST',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_collections_status ON public.collections (status);

DROP TRIGGER IF EXISTS trg_collections_updated_at ON public.collections;
CREATE TRIGGER trg_collections_updated_at
  BEFORE UPDATE ON public.collections
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. Recipients table
CREATE TABLE IF NOT EXISTS public.recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  name text NOT NULL,
  role_or_title text NOT NULL DEFAULT '',
  envelope_note text NOT NULL DEFAULT '',
  salutation text NOT NULL,
  signature text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  token_hash text NOT NULL UNIQUE,
  token_expires_at timestamptz,
  is_revoked boolean NOT NULL DEFAULT false,
  opened_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recipients_collection_id ON public.recipients (collection_id);
CREATE INDEX IF NOT EXISTS idx_recipients_status ON public.recipients (status);

DROP TRIGGER IF EXISTS trg_recipients_updated_at ON public.recipients;
CREATE TRIGGER trg_recipients_updated_at
  BEFORE UPDATE ON public.recipients
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Cards table
CREATE TABLE IF NOT EXISTS public.cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id uuid NOT NULL REFERENCES public.recipients(id) ON DELETE CASCADE,
  order_index integer NOT NULL CHECK (order_index >= 0),
  type text NOT NULL CHECK (type IN ('text', 'image', 'quote')),
  title text NOT NULL,
  body text NOT NULL,
  caption text,
  image_path text,
  is_closing boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_cards_recipient_order UNIQUE (recipient_id, order_index)
);

CREATE INDEX IF NOT EXISTS idx_cards_recipient_order ON public.cards (recipient_id, order_index);

DROP TRIGGER IF EXISTS trg_cards_updated_at ON public.cards;
CREATE TRIGGER trg_cards_updated_at
  BEFORE UPDATE ON public.cards
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 5. Row Level Security (RLS)
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;

-- Explicitly revoke direct anon access; all recipient reads go through validated server-only Letter Service.
REVOKE ALL ON public.collections FROM anon;
REVOKE ALL ON public.recipients FROM anon;
REVOKE ALL ON public.cards FROM anon;

-- Ensure server-only service_role has full access
GRANT ALL ON public.collections, public.recipients, public.cards TO service_role;

-- Authenticated creator policies (creator-only Supabase Auth)
DROP POLICY IF EXISTS "Authenticated admin full access on collections" ON public.collections;
CREATE POLICY "Authenticated admin full access on collections"
  ON public.collections
  FOR ALL
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated admin full access on recipients" ON public.recipients;
CREATE POLICY "Authenticated admin full access on recipients"
  ON public.recipients
  FOR ALL
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated admin full access on cards" ON public.cards;
CREATE POLICY "Authenticated admin full access on cards"
  ON public.cards
  FOR ALL
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- 6. Private Storage Bucket for Card Media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'letter-images',
  'letter-images',
  false,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage RLS: Only authenticated admin can insert/update/delete/select directly;
-- recipients receive short-lived server-generated signed URLs.
DROP POLICY IF EXISTS "Authenticated admin manage letter-images" ON storage.objects;
CREATE POLICY "Authenticated admin manage letter-images"
  ON storage.objects
  FOR ALL
  TO authenticated
  USING (bucket_id = 'letter-images' AND auth.uid() IS NOT NULL)
  WITH CHECK (bucket_id = 'letter-images' AND auth.uid() IS NOT NULL);
