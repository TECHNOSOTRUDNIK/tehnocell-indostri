create table if not exists public.ennie_image_analysis_cache (
  user_id uuid not null references auth.users(id) on delete cascade,
  image_path text not null,
  analysis text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, image_path),
  constraint ennie_image_analysis_cache_path_owner check (position(user_id::text || '/' in image_path) = 1),
  constraint ennie_image_analysis_cache_analysis_length check (char_length(analysis) between 1 and 20000)
);
create index if not exists ennie_image_analysis_cache_updated_at_idx on public.ennie_image_analysis_cache (updated_at);
alter table public.ennie_image_analysis_cache enable row level security;
revoke all on table public.ennie_image_analysis_cache from anon, authenticated;
grant all on table public.ennie_image_analysis_cache to service_role;