-- Drop existing restrictive policies
drop policy if exists "Enable insert for authenticated users only" on public.novels;
drop policy if exists "Enable update for authenticated users only" on public.novels;
drop policy if exists "Enable all access for authenticated users" on public.chapters;

-- Create permissive policies for "anon" (public) access
-- meaningful for a single-user app or during development

-- NOVELS
create policy "Enable insert for all" on public.novels for insert with check (true);
create policy "Enable update for all" on public.novels for update using (true);
create policy "Enable delete for all" on public.novels for delete using (true);

-- CHAPTERS
create policy "Enable insert for all" on public.chapters for insert with check (true);
create policy "Enable update for all" on public.chapters for update using (true);
create policy "Enable delete for all" on public.chapters for delete using (true);
create policy "Enable select for all" on public.chapters for select using (true);
