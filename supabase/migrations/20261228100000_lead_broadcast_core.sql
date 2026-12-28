-- TIKORA Lead Broadcast core foundation.
-- Additive and isolated: no existing TIKORA tables are altered.
create table public.lead_broadcast_workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 100),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id),
  unique (owner_id, slug)
);

create table public.lead_broadcast_contacts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  full_name text, company text,
  phone text not null check (char_length(btrim(phone)) between 1 and 64),
  phone_normalized text not null check (phone_normalized ~ '^[0-9]{7,15}$'),
  phone_e164 text check (phone_e164 is null or phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  country_iso2 text check (country_iso2 is null or country_iso2 ~ '^[A-Z]{2}$'),
  email text, city text, region text, postal_code text, sic_description text, sic_code text,
  custom_fields jsonb not null default '{}'::jsonb check (jsonb_typeof(custom_fields)='object'),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (workspace_id,owner_id) references public.lead_broadcast_workspaces(id,owner_id) on delete cascade,
  unique (workspace_id,phone_normalized),
  unique (id,workspace_id,owner_id)
);

create table public.lead_broadcast_consent_records (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null, owner_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid not null, channel text not null check (channel in ('voice','sms','email')),
  purpose text not null check (char_length(btrim(purpose)) between 2 and 240),
  status text not null check (status in ('granted','revoked','unknown')),
  source text not null check (char_length(btrim(source)) between 2 and 120),
  evidence_ref text not null check (char_length(btrim(evidence_ref)) between 2 and 500),
  notice_version text, captured_by uuid not null references auth.users(id),
  captured_at timestamptz not null default now(), expires_at timestamptz, created_at timestamptz not null default now(),
  foreign key (workspace_id,owner_id) references public.lead_broadcast_workspaces(id,owner_id) on delete cascade,
  foreign key (contact_id,workspace_id,owner_id) references public.lead_broadcast_contacts(id,workspace_id,owner_id) on delete cascade
);

create table public.lead_broadcast_suppressions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null, owner_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid not null, phone_normalized text not null check (phone_normalized ~ '^[0-9]{7,15}$'),
  reason text not null check (char_length(btrim(reason)) between 2 and 240),
  source text not null check (char_length(btrim(source)) between 2 and 120),
  created_by uuid not null references auth.users(id), created_at timestamptz not null default now(),
  foreign key (workspace_id,owner_id) references public.lead_broadcast_workspaces(id,owner_id) on delete cascade,
  foreign key (contact_id,workspace_id,owner_id) references public.lead_broadcast_contacts(id,workspace_id,owner_id) on delete cascade,
  unique (workspace_id,phone_normalized)
);

create table public.lead_broadcast_campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null, owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 3 and 120),
  purpose text not null check (char_length(btrim(purpose)) between 2 and 500),
  status text not null default 'draft' check (status in ('draft','review','approved','scheduled','paused','stopped','completed')),
  time_zone text not null default 'America/Jamaica', starts_at timestamptz, stops_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (workspace_id,owner_id) references public.lead_broadcast_workspaces(id,owner_id) on delete cascade
);

create table public.lead_broadcast_message_assets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null, owner_id uuid not null references auth.users(id) on delete cascade,
  asset_type text not null check (asset_type in ('introduction','message_block','voicemail_prompt','incoming_voicemail')),
  title text not null check (char_length(btrim(title)) between 2 and 120), storage_path text, mime_type text,
  duration_ms integer check (duration_ms is null or duration_ms between 1 and 3600000),
  language_code text, version integer not null default 1 check (version>0),
  approval_status text not null default 'draft' check (approval_status in ('draft','pending_review','approved','retired')),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (workspace_id,owner_id) references public.lead_broadcast_workspaces(id,owner_id) on delete cascade
);

create table public.lead_broadcast_call_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null, owner_id uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid references public.lead_broadcast_campaigns(id) on delete set null,
  contact_id uuid references public.lead_broadcast_contacts(id) on delete set null,
  event_type text not null, reason_code text, provider text, provider_correlation_id text,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  foreign key (workspace_id,owner_id) references public.lead_broadcast_workspaces(id,owner_id) on delete cascade
);

create table public.lead_broadcast_audit_events (
  id bigint generated always as identity primary key,
  workspace_id uuid not null, owner_id uuid not null references auth.users(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null, entity_type text not null, entity_id uuid,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  created_at timestamptz not null default now(),
  foreign key (workspace_id,owner_id) references public.lead_broadcast_workspaces(id,owner_id) on delete cascade
);

create index lead_broadcast_contacts_workspace_created_idx on public.lead_broadcast_contacts(workspace_id,created_at desc);
create index lead_broadcast_consent_contact_channel_created_idx on public.lead_broadcast_consent_records(workspace_id,contact_id,channel,captured_at desc);
create index lead_broadcast_campaigns_workspace_created_idx on public.lead_broadcast_campaigns(workspace_id,created_at desc);
create index lead_broadcast_call_events_workspace_time_idx on public.lead_broadcast_call_events(workspace_id,occurred_at desc);
create index lead_broadcast_audit_events_workspace_time_idx on public.lead_broadcast_audit_events(workspace_id,created_at desc);

alter table public.lead_broadcast_workspaces enable row level security;
alter table public.lead_broadcast_contacts enable row level security;
alter table public.lead_broadcast_consent_records enable row level security;
alter table public.lead_broadcast_suppressions enable row level security;
alter table public.lead_broadcast_campaigns enable row level security;
alter table public.lead_broadcast_message_assets enable row level security;
alter table public.lead_broadcast_call_events enable row level security;
alter table public.lead_broadcast_audit_events enable row level security;

grant select,insert,update on public.lead_broadcast_workspaces to authenticated;
grant select,insert,update on public.lead_broadcast_contacts to authenticated;
grant select,insert on public.lead_broadcast_consent_records to authenticated;
grant select,insert on public.lead_broadcast_suppressions to authenticated;
grant select,insert,update on public.lead_broadcast_campaigns to authenticated;
grant select,insert,update on public.lead_broadcast_message_assets to authenticated;
grant select on public.lead_broadcast_call_events to authenticated;
grant select on public.lead_broadcast_audit_events to authenticated;

create policy lead_broadcast_workspace_owner_select on public.lead_broadcast_workspaces for select to authenticated using ((select auth.uid())=owner_id);
create policy lead_broadcast_workspace_owner_insert on public.lead_broadcast_workspaces for insert to authenticated with check ((select auth.uid())=owner_id);
create policy lead_broadcast_workspace_owner_update on public.lead_broadcast_workspaces for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);

create policy lead_broadcast_contacts_owner_select on public.lead_broadcast_contacts for select to authenticated using ((select auth.uid())=owner_id);
create policy lead_broadcast_contacts_owner_insert on public.lead_broadcast_contacts for insert to authenticated with check ((select auth.uid())=owner_id);
create policy lead_broadcast_contacts_owner_update on public.lead_broadcast_contacts for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);

create policy lead_broadcast_consent_owner_select on public.lead_broadcast_consent_records for select to authenticated using ((select auth.uid())=owner_id);
create policy lead_broadcast_consent_owner_insert on public.lead_broadcast_consent_records for insert to authenticated with check ((select auth.uid())=owner_id and captured_by=(select auth.uid()));

create policy lead_broadcast_suppression_owner_select on public.lead_broadcast_suppressions for select to authenticated using ((select auth.uid())=owner_id);
create policy lead_broadcast_suppression_owner_insert on public.lead_broadcast_suppressions for insert to authenticated with check ((select auth.uid())=owner_id and created_by=(select auth.uid()));

create policy lead_broadcast_campaign_owner_select on public.lead_broadcast_campaigns for select to authenticated using ((select auth.uid())=owner_id);
create policy lead_broadcast_campaign_owner_insert on public.lead_broadcast_campaigns for insert to authenticated with check ((select auth.uid())=owner_id and status='draft');
create policy lead_broadcast_campaign_owner_update_draft on public.lead_broadcast_campaigns for update to authenticated using ((select auth.uid())=owner_id and status='draft') with check ((select auth.uid())=owner_id and status='draft');

create policy lead_broadcast_message_owner_select on public.lead_broadcast_message_assets for select to authenticated using ((select auth.uid())=owner_id);
create policy lead_broadcast_message_owner_insert on public.lead_broadcast_message_assets for insert to authenticated with check ((select auth.uid())=owner_id);
create policy lead_broadcast_message_owner_update on public.lead_broadcast_message_assets for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);

create policy lead_broadcast_call_events_owner_select on public.lead_broadcast_call_events for select to authenticated using ((select auth.uid())=owner_id);
create policy lead_broadcast_audit_owner_select on public.lead_broadcast_audit_events for select to authenticated using ((select auth.uid())=owner_id);

-- Private SECURITY DEFINER function: not exposed via the Supabase Data API.
create schema if not exists private;
create or replace function private.lead_broadcast_audit_trigger()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_actor uuid; v_workspace uuid; v_owner uuid; v_id uuid;
begin
  v_actor:=auth.uid();
  if tg_op='DELETE' then v_workspace:=old.workspace_id; v_owner:=old.owner_id; v_id:=old.id;
  else v_workspace:=new.workspace_id; v_owner:=new.owner_id; v_id:=new.id; end if;
  insert into public.lead_broadcast_audit_events(workspace_id,owner_id,actor_user_id,action,entity_type,entity_id,metadata)
  values(v_workspace,v_owner,v_actor,lower(tg_table_name)||'.'||lower(tg_op),tg_table_name,v_id,jsonb_build_object('operation',tg_op));
  if tg_op='DELETE' then return old; end if;
  return new;
end; $$;
revoke all on function private.lead_broadcast_audit_trigger() from public,anon,authenticated;

create trigger lead_broadcast_contacts_audit after insert or update or delete on public.lead_broadcast_contacts for each row execute function private.lead_broadcast_audit_trigger();
create trigger lead_broadcast_consent_audit after insert on public.lead_broadcast_consent_records for each row execute function private.lead_broadcast_audit_trigger();
create trigger lead_broadcast_suppressions_audit after insert on public.lead_broadcast_suppressions for each row execute function private.lead_broadcast_audit_trigger();
create trigger lead_broadcast_campaigns_audit after insert or update on public.lead_broadcast_campaigns for each row execute function private.lead_broadcast_audit_trigger();
create trigger lead_broadcast_messages_audit after insert or update on public.lead_broadcast_message_assets for each row execute function private.lead_broadcast_audit_trigger();

-- Invoker-rights RPC: transactionally insert up to 500 rows while RLS stays active.
create function public.lead_broadcast_import_contacts(p_workspace_id uuid,p_rows jsonb)
returns jsonb language plpgsql security invoker set search_path=''
as $$
declare v_owner uuid; v_total integer; v_inserted integer;
begin
  v_owner:=auth.uid();
  if v_owner is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_rows is null or jsonb_typeof(p_rows)<>'array' then raise exception 'Rows must be an array' using errcode='22023'; end if;
  v_total:=jsonb_array_length(p_rows);
  if v_total<1 or v_total>500 then raise exception 'Import accepts 1 to 500 rows per transaction' using errcode='22023'; end if;
  if not exists(select 1 from public.lead_broadcast_workspaces where id=p_workspace_id and owner_id=v_owner) then
    raise exception 'Workspace not found or not owned by caller' using errcode='42501';
  end if;
  insert into public.lead_broadcast_contacts(workspace_id,owner_id,full_name,company,phone,phone_normalized,phone_e164,country_iso2,email,city,region,postal_code,sic_description,sic_code,custom_fields)
  select p_workspace_id,v_owner,nullif(btrim(x.full_name),''),nullif(btrim(x.company),''),btrim(x.phone),x.phone_normalized,nullif(x.phone_e164,''),nullif(upper(x.country_iso2),''),nullif(lower(btrim(x.email)),''),nullif(btrim(x.city),''),nullif(btrim(x.region),''),nullif(btrim(x.postal_code),''),nullif(btrim(x.sic_description),''),nullif(btrim(x.sic_code),''),coalesce(x.custom_fields,'{}'::jsonb)
  from jsonb_to_recordset(p_rows) as x(full_name text,company text,phone text,phone_normalized text,phone_e164 text,country_iso2 text,email text,city text,region text,postal_code text,sic_description text,sic_code text,custom_fields jsonb)
  on conflict(workspace_id,phone_normalized) do nothing;
  get diagnostics v_inserted=row_count;
  return jsonb_build_object('inserted',v_inserted,'duplicates_skipped',v_total-v_inserted);
end; $$;
revoke all on function public.lead_broadcast_import_contacts(uuid,jsonb) from public,anon;
grant execute on function public.lead_broadcast_import_contacts(uuid,jsonb) to authenticated;

create view public.lead_broadcast_contact_voice_eligibility with (security_invoker=true) as
select c.id as contact_id,c.workspace_id,c.phone_normalized,consent.status as latest_voice_consent_status,
(consent.expires_at is null or consent.expires_at>now()) as consent_not_expired,
exists(select 1 from public.lead_broadcast_suppressions s where s.workspace_id=c.workspace_id and s.phone_normalized=c.phone_normalized) as is_suppressed,
(consent.status='granted' and (consent.expires_at is null or consent.expires_at>now()) and not exists(select 1 from public.lead_broadcast_suppressions s where s.workspace_id=c.workspace_id and s.phone_normalized=c.phone_normalized)) as eligible_for_voice
from public.lead_broadcast_contacts c
left join lateral(select cr.status,cr.expires_at from public.lead_broadcast_consent_records cr where cr.workspace_id=c.workspace_id and cr.contact_id=c.id and cr.channel='voice' order by cr.captured_at desc,cr.id desc limit 1) consent on true;
grant select on public.lead_broadcast_contact_voice_eligibility to authenticated;


-- Restrictive guards ensure another permissive Storage policy cannot widen access
-- to this private bucket in the future.
create policy lead_broadcast_media_restrict_select on storage.objects as restrictive
  for select to authenticated
  using (bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy lead_broadcast_media_restrict_insert on storage.objects as restrictive
  for insert to authenticated
  with check (bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy lead_broadcast_media_restrict_update on storage.objects as restrictive
  for update to authenticated
  using (bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check (bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy lead_broadcast_media_restrict_delete on storage.objects as restrictive
  for delete to authenticated
  using (bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('lead-broadcast-media','lead-broadcast-media',false,52428800,array['audio/mpeg','audio/wav','audio/x-wav','audio/mp4','audio/ogg','audio/webm'])
on conflict(id) do nothing;
create policy lead_broadcast_media_select on storage.objects for select to authenticated using(bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy lead_broadcast_media_insert on storage.objects for insert to authenticated with check(bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy lead_broadcast_media_update on storage.objects for update to authenticated using(bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text) with check(bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy lead_broadcast_media_delete on storage.objects for delete to authenticated using(bucket_id='lead-broadcast-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
