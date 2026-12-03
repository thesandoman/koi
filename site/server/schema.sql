-- Koi backend schema (PostgreSQL). Times are epoch milliseconds so the rules code and the database share one clock.
-- Private by default: nothing here is ever returned to another member except the public card fields.
create table if not exists accounts (
  id text primary key, created_at bigint not null, status text not null default 'active', role text not null default 'user',
  paused boolean not null default false, dating_on boolean not null default true, deactivated_at bigint, last_seen bigint);
create table if not exists sessions (token_hash text primary key, account_id text not null, created_at bigint not null, last_used_at bigint not null);
create table if not exists profiles (
  account_id text primary key, name text not null default '', area text not null default 'ari', birth_year integer, gender text,
  open_to text not null default '"everyone"', prompts text not null default '[]', qs text not null default '[]', bangkok_type text,
  show_type boolean not null default false, show_to_matches boolean not null default true,
  goal text not null default 'see', kids text not null default 'open', pace text not null default 'steady', first_date text not null default '[]',
  interests text not null default '[]', lang text not null default 'en', updated_at bigint);
create table if not exists pins (account_id text not null, venue_key text not null, primary key (account_id, venue_key));
create table if not exists hours (account_id text not null, slot text not null, primary key (account_id, slot));
create table if not exists venues (
  key text primary key, name_en text not null, name_th text not null, kind text not null, area text not null default 'bangkok',
  lat double precision not null, lng double precision not null, pin_precision text not null default 'exact', outdoor boolean not null default false,
  backup_key text, safe boolean not null default false, featured boolean not null default false, active boolean not null default true, is_public boolean not null default true);
-- A hook is private: no endpoint ever returns someone else's hook.
create table if not exists hooks (from_id text not null, to_id text not null, created_at bigint not null, primary key (from_id, to_id));
create table if not exists pinkies (
  id text primary key, a_id text not null, b_id text not null, state text not null default 'active', venue_key text, starts_at bigint,
  conf_a boolean not null default false, conf_b boolean not null default false, ans_a text, ans_b text,
  created_at bigint not null, closed_at bigint, closed_reason text);
create table if not exists messages (id text primary key, pinky_id text not null, from_id text not null, body text not null, created_at bigint not null);
create table if not exists blocks (blocker text not null, blocked text not null, created_at bigint not null, primary key (blocker, blocked));
create table if not exists reports (
  id text primary key, reporter text not null, target text not null, reason text not null, details text, critical boolean not null default false,
  status text not null default 'open', created_at bigint not null);
-- Append-only: a withdrawal is a new row, never an edit.
create table if not exists consents (id text primary key, account_id text not null, category text not null, granted boolean not null, created_at bigint not null);
create table if not exists safe_arrivals (pinky_id text not null, account_id text not null, answer text not null, created_at bigint not null, primary key (pinky_id, account_id));
-- Notifications carry no content: the app always shows one neutral line. notify_at implements quiet hours.
create table if not exists notifications (id text primary key, account_id text not null, notify_at bigint not null, read_at bigint, created_at bigint not null);
-- The audit row for a block never says who was blocked.
create table if not exists audit_log (id text primary key, actor text, action text not null, target text, created_at bigint not null);
create table if not exists leave_reasons (id text primary key, reason text not null, created_at bigint not null);
create index if not exists messages_pinky on messages (pinky_id, created_at);
create index if not exists hooks_to on hooks (to_id);
create index if not exists pinkies_a on pinkies (a_id);
create index if not exists pinkies_b on pinkies (b_id);
