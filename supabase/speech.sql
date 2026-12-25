-- Polysay: natural voices (the `speech` Edge Function).
-- Run this in the Supabase SQL editor. Safe to run again.
--
-- How it fits together (supabase/functions/speech, lib/cloudSpeech.ts):
--  * A word or a line is said once by Azure AI Speech and saved as a small
--    MP3 in the public storage bucket `speech`. Every phone then plays that
--    file straight from storage.
--  * speech_clips lists what has been saved and how many characters each clip
--    cost. The function reads it to know what it still has to make, and to
--    stop making new clips once a day's allowance has been used.
--  * Only the function writes here (with the service role). The app never
--    reads this table: it only fetches the public files.

-- ── speech_clips: every clip that has been made ─────────────────────────────
create table if not exists public.speech_clips (
  -- The file's path in the bucket: version/locale/say|slow/<sha256 of the text>.mp3
  key text primary key check (char_length(key) between 10 and 200),
  locale text not null check (char_length(locale) between 2 and 12),
  -- Characters sent to Azure for it: what Azure bills by
  chars integer not null check (chars between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists speech_clips_created_at on public.speech_clips (created_at);

-- No policies on purpose: nobody but the service role reads or writes
alter table public.speech_clips enable row level security;

-- Characters turned into speech since a moment in time (the daily allowance)
create or replace function public.speech_chars_since(since timestamptz)
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(sum(chars), 0)::bigint from public.speech_clips where created_at > since;
$$;

revoke all on function public.speech_chars_since(timestamptz) from public, anon, authenticated;
grant execute on function public.speech_chars_since(timestamptz) to service_role;

-- ── The bucket the clips are served from ────────────────────────────────────
-- Public: a clip is fetched by its address, without signing in. There is no
-- policy that lets anyone list, add or change files; only the function can.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('speech', 'speech', true, 1048576, array['audio/mpeg'])
on conflict (id) do update
  set public = true, file_size_limit = 1048576, allowed_mime_types = array['audio/mpeg'];

-- What has been spent, day by day (characters; Azure bills per million):
--   select created_at::date as day, count(*) as clips, sum(chars) as chars
--   from public.speech_clips group by 1 order by 1 desc;
