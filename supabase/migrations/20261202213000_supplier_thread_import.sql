begin;

create table public.supplier_thread_imports (
  thread_id text primary key,
  inquiry_id text not null unique,
  source_record jsonb not null,
  offer_filename text not null,
  offer_base64 text not null,
  imported_by uuid not null,
  imported_at timestamptz not null default now()
);

alter table public.supplier_thread_imports enable row level security;
revoke all on public.supplier_thread_imports from public, anon, authenticated;
grant select on public.supplier_thread_imports to authenticated;

create policy "Broker admins read supplier thread imports"
  on public.supplier_thread_imports for select to authenticated
  using (exists (
    select 1 from public.ofarming_admins as admin where admin.user_id = (select auth.uid())
  ));

create function public.import_supplier_thread(p_record jsonb, p_pdf text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  reviewer uuid := auth.uid();
  thread text := p_record->>'gmail_thread_id';
  company_name text := btrim(p_record->>'company');
  contact_name text := btrim(p_record #>> '{contact,name}');
  contact_email text := btrim(p_record #>> '{contact,email}');
  filename text := p_record #>> '{commercial_offer,filename}';
  pipeline_id text;
begin
  if reviewer is null or not exists (
    select 1 from public.ofarming_admins as admin where admin.user_id = reviewer
  ) then
    raise exception 'Broker administrator access required' using errcode = '42501';
  end if;

  if thread is null or thread !~ '^[a-f0-9]{8,64}$'
    or company_name is null or char_length(company_name) not between 1 and 200
    or contact_name is null or char_length(contact_name) not between 1 and 200
    or contact_email is null or char_length(contact_email) > 254 or contact_email !~ '^[^ @]+@[^ @]+\.[^ @]+$'
    or filename is null or filename !~ '^[^/\\[:cntrl:]]{1,150}\.[pP][dD][fF]$'
    or octet_length(p_record::text) > 1048576
    or jsonb_typeof(p_record->'messages') is distinct from 'array'
    or jsonb_typeof(p_record #> '{reported,products}') is distinct from 'array'
    or jsonb_typeof(p_record #> '{reported,ports}') is distinct from 'array'
    or p_pdf is null or length(p_pdf) > 6990508
  then
    raise exception 'Invalid supplier import package' using errcode = '22023';
  end if;
  if jsonb_array_length(p_record->'messages') not between 1 and 100
    or substring(decode(p_pdf, 'base64') from 1 for 5) <> convert_to('%PDF-', 'UTF8')
    or octet_length(decode(p_pdf, 'base64')) > 5242880
  then
    raise exception 'Invalid email history or offer PDF' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('supplier-thread:' || thread, 0));
  select item.inquiry_id into pipeline_id
    from public.supplier_thread_imports as item where item.thread_id = thread;
  if found then
    return pipeline_id;
  end if;

  insert into public.intake_submissions
    (type, company, contact, email, product, volume, geography, terms, notes, status, created_at)
  values
    ('Seller', company_name, contact_name, contact_email,
     coalesce((select string_agg(value, ', ') from jsonb_array_elements_text(p_record #> '{reported,products}')), ''),
     '',
     coalesce((select string_agg(value, ', ') from jsonb_array_elements_text(p_record #> '{reported,ports}')), ''),
     coalesce(p_record #>> '{reported,terms}', ''),
     'Supplier prospect pending verification. See imported source records for reported claims and offer details.',
     'Screening', now())
  returning id::text into pipeline_id;

  insert into public.supplier_thread_imports
    (thread_id, inquiry_id, source_record, offer_filename, offer_base64, imported_by)
  values (thread, pipeline_id, p_record, filename, p_pdf, reviewer);
  return pipeline_id;
end;
$$;

revoke all on function public.import_supplier_thread(jsonb, text) from public, anon, authenticated;
grant execute on function public.import_supplier_thread(jsonb, text) to authenticated;

commit;
