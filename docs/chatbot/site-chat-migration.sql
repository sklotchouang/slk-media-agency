-- Website chat (Samuel, 16 December 2026): the spend counter and the visitor limit for
-- the chat box on slkmediaagency.com, which replaced re:tune. Applied to the sales system
-- database (project mkejpwglqbefrzotynsm) as migration site_chat_usage.
-- Every message books a reserve BEFORE the paid call and settles to the real cost after,
-- so a month can never pass its cap, even with many visitors at once.

create table if not exists public.site_chat_month (
  month text primary key,              -- 'YYYY-MM' (UTC)
  spent_usd numeric not null default 0,
  messages integer not null default 0,
  refused integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_chat_visitor (
  ip_hash text not null,
  day date not null,
  messages integer not null default 0,
  primary key (ip_hash, day)
);

alter table public.site_chat_month enable row level security;
alter table public.site_chat_visitor enable row level security;
revoke all on table public.site_chat_month from anon, authenticated;
revoke all on table public.site_chat_visitor from anon, authenticated;
grant select, insert, update, delete on table public.site_chat_month to service_role;
grant select, insert, update, delete on table public.site_chat_visitor to service_role;

-- 'ok', 'cap' (month is full) or 'visitor' (this visitor hit today's limit).
create or replace function public.site_chat_reserve(
  p_ip_hash text, p_cap numeric, p_reserve numeric, p_daily integer
) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  m text := to_char(now() at time zone 'utc', 'YYYY-MM');
  v_spent numeric;
  v_count integer;
begin
  insert into site_chat_month (month) values (m) on conflict (month) do nothing;
  select spent_usd into v_spent from site_chat_month where month = m for update;
  if v_spent + p_reserve > p_cap then
    update site_chat_month set refused = refused + 1, updated_at = now() where month = m;
    return 'cap';
  end if;
  insert into site_chat_visitor (ip_hash, day) values (p_ip_hash, current_date)
    on conflict (ip_hash, day) do nothing;
  select messages into v_count from site_chat_visitor
    where ip_hash = p_ip_hash and day = current_date for update;
  if v_count >= p_daily then
    update site_chat_month set refused = refused + 1, updated_at = now() where month = m;
    return 'visitor';
  end if;
  update site_chat_visitor set messages = messages + 1 where ip_hash = p_ip_hash and day = current_date;
  update site_chat_month set spent_usd = spent_usd + p_reserve, messages = messages + 1,
    updated_at = now() where month = m;
  return 'ok';
end $$;

-- Swap the reserve for the real cost once the call is back (a failed call settles at 0).
create or replace function public.site_chat_settle(p_reserve numeric, p_actual numeric)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare m text := to_char(now() at time zone 'utc', 'YYYY-MM');
begin
  update site_chat_month set spent_usd = greatest(0, spent_usd - p_reserve + p_actual),
    updated_at = now() where month = m;
end $$;

revoke execute on function public.site_chat_reserve(text, numeric, numeric, integer) from public, anon, authenticated;
grant execute on function public.site_chat_reserve(text, numeric, numeric, integer) to service_role;
revoke execute on function public.site_chat_settle(numeric, numeric) from public, anon, authenticated;
grant execute on function public.site_chat_settle(numeric, numeric) to service_role;
