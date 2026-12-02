begin;

-- Store an append-only review history independently of the existing intake rows.
create table public.inquiry_verification_events (
  id bigint generated always as identity primary key,
  inquiry_id text not null,
  check_key text not null check (check_key in (
    'company_identity', 'representative_authority', 'volume_and_units', 'delivery_terms'
  )),
  status text not null check (status in ('pending', 'confirmed', 'follow_up')),
  evidence_note text not null check (char_length(btrim(evidence_note)) between 1 and 2000),
  reviewer_id uuid not null default auth.uid(),
  reviewer_email text default (auth.jwt() ->> 'email'),
  reviewed_at timestamptz not null default now()
);

create index inquiry_verification_events_history_idx
  on public.inquiry_verification_events (inquiry_id, check_key, id desc);

alter table public.inquiry_verification_events enable row level security;
revoke all on public.inquiry_verification_events from public, anon, authenticated;
grant select on public.inquiry_verification_events to authenticated;
grant insert (inquiry_id, check_key, status, evidence_note)
  on public.inquiry_verification_events to authenticated;

create policy "Broker admins read verification history"
  on public.inquiry_verification_events for select to authenticated
  using (exists (
    select 1 from public.ofarming_admins as admin where admin.user_id = (select auth.uid())
  ));

create policy "Broker admins append verification events"
  on public.inquiry_verification_events for insert to authenticated
  with check (
    reviewer_id = (select auth.uid())
    and exists (
      select 1 from public.ofarming_admins as admin where admin.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.intake_submissions as intake
      where intake.id::text = inquiry_verification_events.inquiry_id
    )
  );

commit;
