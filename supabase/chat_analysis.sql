-- Template used when an analysis is produced in a Claude chat (no API key).
-- :obs = observation id, :model = model id, :result = JSON matching src/lib/analysis.ts
-- The owner and source snapshot come from the observation itself; nothing is saved
-- if any evidence or customer statement is not an exact part of the original text.
with o as (
  select *, jsonb_build_object(
    'observed_on', observed_on, 'source', source, 'severity', severity, 'follow_up_notes', follow_up_notes,
    'area_id', area_id, 'product_id', product_id, 'package_size_id', package_size_id,
    'feedback_category_id', feedback_category_id) as context
  from public.observations where id = :'obs' and deleted_at is null
), r as (select :'result'::jsonb as result)
insert into public.observation_ai_analyses
  (owner_id, observation_id, source_text, source_context, source_hash, source_updated_at,
   engine, model, prompt_version, status, result, completed_at)
select o.owner_id, o.id, o.statement, o.context, md5(o.statement || o.context::text), o.updated_at,
  'chat', :'model', 'v1', 'succeeded', r.result, now()
from o, r
where not exists (
  select 1 from jsonb_array_elements_text((r.result->'evidence') || (r.result->'customer_statements')) q
  where position(q in o.statement) = 0)
and (o.source <> 'field_observation' or r.result->'customer_statements' = '[]'::jsonb)
returning id;
