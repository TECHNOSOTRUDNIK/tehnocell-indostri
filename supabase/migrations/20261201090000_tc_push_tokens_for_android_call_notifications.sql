create table if not exists public.tc_push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token text not null unique,
  platform text not null default 'android' check (platform in ('android')),
  device_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tc_push_tokens_user_id_idx
  on public.tc_push_tokens(user_id);

alter table public.tc_push_tokens enable row level security;

drop policy if exists "Users can view their own push tokens" on public.tc_push_tokens;
create policy "Users can view their own push tokens"
  on public.tc_push_tokens for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can register their own push tokens" on public.tc_push_tokens;
create policy "Users can register their own push tokens"
  on public.tc_push_tokens for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own push tokens" on public.tc_push_tokens;
create policy "Users can update their own push tokens"
  on public.tc_push_tokens for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own push tokens" on public.tc_push_tokens;
create policy "Users can delete their own push tokens"
  on public.tc_push_tokens for delete to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.tc_push_tokens to authenticated;
