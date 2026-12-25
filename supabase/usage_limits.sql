-- Polysay: daily usage limits for the Edge Functions (translate, transcribe,
-- translate-image, build-lesson). Run this in the Supabase SQL editor of the
-- project that hosts them. Safe to run again.
--
-- How it fits together (supabase/functions/_shared/limits.ts):
--  * The key that lets the app call the functions ships inside the app, so
--    anyone can pull it out. Without limits, a script could run up the
--    Anthropic and Groq bills.
--  * Every call counts against three daily allowances: the device that sent it,
--    the network it came from, and everyone together. Going over any of them
--    turns the call away with "429" before Claude or Groq is asked anything.
--  * The everyone-together allowance is the hard ceiling on what a day can cost,
--    whatever anyone does with the key.
--  * Only the functions write here (with the service role). The app never
--    reads this table. Counts are kept for 14 days.

-- ── sayit_usage: one counter per day, function and caller ───────────────────
create table if not exists public.sayit_usage (
  day date not null,
  fn text not null check (char_length(fn) between 1 and 40),
  -- 'device:<id>', 'ip:<address>' or 'all'
  who text not null check (char_length(who) between 3 and 120),
  calls integer not null default 0,
  primary key (day, fn, who)
);

-- No policies on purpose: nobody but the service role reads or writes
alter table public.sayit_usage enable row level security;

-- Counts one call against all three allowances at once and says which one, if
-- any, it went over: 'device', 'ip' or 'all', or null when the call may go ahead.
-- Days are UTC days.
create or replace function public.sayit_count_call(
  p_fn text, p_device text, p_ip text,
  p_device_limit integer, p_ip_limit integer, p_all_limit integer
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  today date := (now() at time zone 'utc')::date;
  n_device integer;
  n_ip integer;
  n_all integer;
begin
  insert into sayit_usage as u (day, fn, who, calls) values (today, p_fn, 'all', 1)
    on conflict (day, fn, who) do update set calls = u.calls + 1
    returning calls into n_all;
  insert into sayit_usage as u (day, fn, who, calls) values (today, p_fn, 'device:' || left(p_device, 100), 1)
    on conflict (day, fn, who) do update set calls = u.calls + 1
    returning calls into n_device;
  insert into sayit_usage as u (day, fn, who, calls) values (today, p_fn, 'ip:' || left(p_ip, 100), 1)
    on conflict (day, fn, who) do update set calls = u.calls + 1
    returning calls into n_ip;

  -- Tidy up now and then: drop counts older than two weeks
  if random() < 0.01 then
    delete from sayit_usage where day < today - 14;
  end if;

  if n_all > p_all_limit then return 'all'; end if;
  if n_device > p_device_limit then return 'device'; end if;
  if n_ip > p_ip_limit then return 'ip'; end if;
  return null;
end;
$$;

revoke all on function public.sayit_count_call(text, text, text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.sayit_count_call(text, text, text, integer, integer, integer) to service_role;

-- What has been used, day by day:
--   select day, fn, calls from public.sayit_usage where who = 'all' order by day desc, fn;
-- The busiest devices today:
--   select fn, who, calls from public.sayit_usage
--   where day = (now() at time zone 'utc')::date and who like 'device:%' order by calls desc limit 20;
