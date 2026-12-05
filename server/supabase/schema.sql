-- Run this once in the Supabase SQL Editor before starting the app.

create table if not exists public.app_records (
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  primary key (collection, id)
);

alter table public.app_records enable row level security;

grant select, insert, update, delete on public.app_records to anon, authenticated, service_role;

-- Photos are viewed by link. The server uploads them with the secret key.
insert into storage.buckets (id, name, public)
values ('wardrobe-images', 'wardrobe-images', true)
on conflict (id) do update set public = true;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Public read wardrobe images'
  ) then
    create policy "Public read wardrobe images"
    on storage.objects
    for select
    to public
    using (bucket_id = 'wardrobe-images');
  end if;
end $$;
