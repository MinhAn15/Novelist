-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Novels Table
create table public.novels (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  author text,
  description text,
  cover_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Chapters Table
create table public.chapters (
  id uuid default uuid_generate_v4() primary key,
  novel_id uuid references public.novels(id) on delete cascade not null,
  title text not null,
  content text, 
  translated_content text,
  chapter_number integer not null,
  status text check (status in ('draft', 'published', 'translating')) default 'draft',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Translation Jobs (Optional, for tracking background tasks)
create table public.translation_jobs (
  id uuid default uuid_generate_v4() primary key,
  chapter_id uuid references public.chapters(id) on delete cascade not null,
  status text check (status in ('pending', 'processing', 'completed', 'failed')) default 'pending',
  error_message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies (Simple for now, can be expanded)
alter table public.novels enable row level security;
alter table public.chapters enable row level security;
alter table public.translation_jobs enable row level security;

create policy "Enable read access for all users" on public.novels for select using (true);
create policy "Enable insert for authenticated users only" on public.novels for insert with check (auth.role() = 'authenticated');
create policy "Enable update for authenticated users only" on public.novels for update using (auth.role() = 'authenticated');

create policy "Enable read access for all users" on public.chapters for select using (status = 'published');
create policy "Enable all access for authenticated users" on public.chapters for all using (auth.role() = 'authenticated');
