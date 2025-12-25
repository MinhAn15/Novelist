-- Add missing columns to novels table
ALTER TABLE public.novels 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'draft',
ADD COLUMN IF NOT EXISTS genre text DEFAULT 'General';

-- Verify the columns (optional)
comment on column public.novels.status is 'Novel status: draft, published, archived';
comment on column public.novels.genre is 'Novel genre: Tien Hiep, Ngon Tinh, etc.';
