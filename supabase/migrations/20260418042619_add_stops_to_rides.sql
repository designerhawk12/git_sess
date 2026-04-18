ALTER TABLE public.rides ADD COLUMN stops JSONB DEFAULT '[]'::jsonb;
