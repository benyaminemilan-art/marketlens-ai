-- Phase 2.1: AI analysis results, stored apart from the original observations.
alter table public.observations add constraint observations_id_owner_key unique (id, owner_id);
create table public.observation_ai_analyses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id),
  observation_id uuid not null,
  source_text text not null,
  source_context jsonb not null,
  source_hash text not null,
  source_updated_at timestamptz not null,
  engine text not null check (engine in ('api','chat')),
  model text not null,
  prompt_version text not null,
  status text not null default 'pending' check (status in ('pending','succeeded','failed')),
  result jsonb,
  error_code text,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  foreign key (observation_id, owner_id) references public.observations (id, owner_id) on delete cascade,
  check ((status = 'succeeded') = (result is not null))
);
create unique index one_live_analysis on public.observation_ai_analyses (observation_id, source_hash, prompt_version) where status in ('pending','succeeded');
alter table public.observation_ai_analyses enable row level security;
create policy owner_only on public.observation_ai_analyses for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
revoke all on public.observation_ai_analyses from anon, authenticated;
grant select, insert, update on public.observation_ai_analyses to authenticated;
create function public.lock_finished_analysis() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status <> 'pending' then raise exception 'analysis is final'; end if;
  return new;
end $$;
create trigger analyses_final before update on public.observation_ai_analyses for each row execute function public.lock_finished_analysis();
