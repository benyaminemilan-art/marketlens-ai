create extension if not exists pg_trgm;

create type observation_source as enum ('retailer', 'consumer_via_retailer', 'field_observation');
create type input_method as enum ('typed', 'keyboard_dictation', 'in_app_voice');

-- Arabic-aware normalization for search and duplicate detection
create function normalize_text(t text) returns text language sql immutable parallel safe as $$
  select translate(
    regexp_replace(lower(coalesce(t, '')), '[\u064B-\u0652\u0640]', '', 'g'),
    'أإآىة', 'ااايه')
$$;

create table areas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users,
  name_ar text not null,
  name_fr text,
  unique (owner_id, name_ar)
);

create table product_categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users,
  name_ar text not null,
  name_fr text,
  unique (owner_id, name_ar)
);

create table products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users,
  category_id uuid not null references product_categories,
  name text not null,
  unique (owner_id, category_id, name)
);

create table package_sizes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users,
  product_id uuid not null references products,
  label text not null,              -- '250 g', or 'غير محدد'
  unique (product_id, label),
  unique (id, product_id)
);

create table retailers (            -- pseudonymous: no names or phones
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users,
  code text not null,
  area_id uuid not null references areas,
  is_sample boolean not null default false,
  unique (owner_id, code),
  unique (id, is_sample)
);

create table feedback_categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users,
  key text not null,                -- price, availability, quality...
  name_ar text not null,
  name_fr text not null,
  unique (owner_id, key)
);

create table observations (
  id uuid primary key default gen_random_uuid(),  -- set by the client, so retries don't duplicate
  owner_id uuid not null default auth.uid() references auth.users,
  observed_on date not null default ((now() at time zone 'Africa/Algiers')::date),
  area_id uuid not null references areas,
  product_id uuid not null references products,   -- product category comes from the product
  package_size_id uuid not null,
  source observation_source not null,
  retailer_id uuid,
  feedback_category_id uuid not null references feedback_categories,
  statement text not null check (length(btrim(statement)) > 0),  -- exact words
  severity smallint check (severity between 1 and 3),
  follow_up_notes text,
  input_method input_method not null default 'typed',
  is_sample boolean not null default false,
  search_text text generated always as
    (normalize_text(statement || ' ' || coalesce(follow_up_notes, ''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (package_size_id, product_id) references package_sizes (id, product_id),
  foreign key (retailer_id, is_sample) references retailers (id, is_sample),
  check (source = 'field_observation' or retailer_id is not null)
);

create index on observations (observed_on desc);
create index on observations (area_id, product_id);
create index on observations using gin (search_text gin_trgm_ops);

create table observation_revisions (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid() references auth.users,
  observation_id uuid not null references observations on delete cascade,
  previous jsonb not null,
  changed_at timestamptz not null default now()
);

create function keep_revision() returns trigger language plpgsql as $$
begin
  insert into observation_revisions (owner_id, observation_id, previous)
  values (old.owner_id, old.id, to_jsonb(old));
  new.updated_at := now();
  return new;
end $$;

create trigger observations_history before update on observations
  for each row execute function keep_revision();

do $$
declare t text;
begin
  foreach t in array array['areas','product_categories','products','package_sizes',
    'retailers','feedback_categories','observations','observation_revisions']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy owner_only on %I for all to authenticated
      using (owner_id = (select auth.uid()))
      with check (owner_id = (select auth.uid()))', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
  end loop;
end $$;

create view real_observations with (security_invoker = true) as
  select * from observations where not is_sample and deleted_at is null;
grant select on real_observations to authenticated;
