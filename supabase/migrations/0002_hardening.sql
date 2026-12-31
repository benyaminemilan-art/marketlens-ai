alter function public.normalize_text(text) set search_path = '';
alter function public.keep_revision() set search_path = public;
create schema if not exists extensions;
alter extension pg_trgm set schema extensions;
revoke all on all tables in schema public from anon;
