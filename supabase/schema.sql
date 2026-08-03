create extension if not exists "pgcrypto";

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  google_book_id text unique,
  title text not null check (char_length(title) between 1 and 300),
  author text,
  description text,
  cover_url text,
  status text not null default 'to_read' check (status in ('to_read', 'reading', 'finished')),
  is_favorite boolean not null default false,
  personal_note text check (personal_note is null or char_length(personal_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists books_set_updated_at on public.books;
create trigger books_set_updated_at
before update on public.books
for each row execute function public.set_updated_at();

alter table public.books enable row level security;

-- Public policies are acceptable only for this short-lived demonstration without accounts.
-- In production, add authentication and restrict each row to auth.uid().
drop policy if exists "demo read books" on public.books;
create policy "demo read books" on public.books for select to anon using (true);
drop policy if exists "demo insert books" on public.books;
create policy "demo insert books" on public.books for insert to anon with check (true);
drop policy if exists "demo update books" on public.books;
create policy "demo update books" on public.books for update to anon using (true) with check (true);
drop policy if exists "demo delete books" on public.books;
create policy "demo delete books" on public.books for delete to anon using (true);
