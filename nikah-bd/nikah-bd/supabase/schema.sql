-- Run this whole file in Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table public.biodatas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  gender text not null check (gender in ('groom','bride')),
  age int not null check (age between 18 and 80),
  district text not null,
  profession text not null,
  education text not null,
  about text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.biodatas (approved, gender, age, district);

create table public.guardian_contacts (
  biodata_id uuid primary key references public.biodatas(id) on delete cascade,
  phone text not null
);
create table public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  connections int not null default 0 check (connections >= 0),
  premium_until timestamptz
);
create table public.unlocked_contacts (
  user_id uuid not null references auth.users(id) on delete cascade,
  biodata_id uuid not null references public.biodatas(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, biodata_id)
);
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  tran_id text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(10,2) not null,
  connections int not null default 0,
  premium_days int not null default 0,
  status text not null default 'pending' check (status in ('pending','paid')),
  created_at timestamptz not null default now()
);

-- Helper used in policies
create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- Every new user gets an empty wallet
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$ begin insert into public.wallets (user_id) values (new.id) on conflict do nothing; return new; end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.wallets (user_id) select id from auth.users on conflict do nothing;

-- Row Level Security on every table
alter table public.biodatas enable row level security;
alter table public.guardian_contacts enable row level security;
alter table public.wallets enable row level security;
alter table public.unlocked_contacts enable row level security;
alter table public.admins enable row level security;
alter table public.payments enable row level security;

-- biodatas
create policy "read approved, own, or admin" on public.biodatas for select
  using (approved or user_id = auth.uid() or public.is_admin());
create policy "insert own unapproved" on public.biodatas for insert
  with check (user_id = auth.uid() and approved = false);
create policy "update own (stays unapproved)" on public.biodatas for update
  using (user_id = auth.uid()) with check (user_id = auth.uid() and approved = false);
create policy "admin update all" on public.biodatas for update
  using (public.is_admin()) with check (public.is_admin());
create policy "admin delete" on public.biodatas for delete using (public.is_admin());

-- guardian_contacts: INSERT only. No select/update/delete policy => unreadable from the browser.
create policy "owner inserts own phone" on public.guardian_contacts for insert
  with check (exists (select 1 from public.biodatas b where b.id = biodata_id and b.user_id = auth.uid()));
revoke select, update, delete on public.guardian_contacts from anon, authenticated;

-- read-only own rows (writes happen only via security-definer functions / service role)
create policy "own wallet" on public.wallets for select using (user_id = auth.uid());
create policy "own unlocks" on public.unlocked_contacts for select using (user_id = auth.uid());
create policy "own admin row" on public.admins for select using (user_id = auth.uid());
create policy "own payments" on public.payments for select using (user_id = auth.uid());

-- Unlock a guardian phone number
create or replace function public.unlock_contact(target_biodata uuid) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_phone text; v_conn int; v_prem timestamptz;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if not exists (select 1 from biodatas where id = target_biodata and approved) then
    raise exception 'not_found';
  end if;
  select phone into v_phone from guardian_contacts where biodata_id = target_biodata;
  if v_phone is null then raise exception 'no_phone'; end if;

  if exists (select 1 from unlocked_contacts where user_id = uid and biodata_id = target_biodata) then
    return v_phone;                                  -- already unlocked: free
  end if;

  select connections, premium_until into v_conn, v_prem from wallets where user_id = uid for update;
  if v_prem is not null and v_prem > now() then
    null;                                            -- active premium: no deduction
  elsif coalesce(v_conn, 0) < 1 then
    raise exception 'no_connections';
  else
    update wallets set connections = connections - 1 where user_id = uid;
  end if;

  insert into unlocked_contacts (user_id, biodata_id) values (uid, target_biodata) on conflict do nothing;
  return v_phone;
end $$;
revoke all on function public.unlock_contact(uuid) from public, anon;
grant execute on function public.unlock_contact(uuid) to authenticated;

-- Credit a payment exactly once (called only by the server with the service role)
create or replace function public.fulfill_payment(p_tran text, p_amount numeric) returns boolean
language plpgsql security definer set search_path = public as $$
declare r payments%rowtype;
begin
  update payments set status = 'paid'
   where tran_id = p_tran and status = 'pending' and amount = p_amount
   returning * into r;
  if not found then return false; end if;
  if r.premium_days > 0 then
    update wallets set premium_until = greatest(coalesce(premium_until, now()), now()) + make_interval(days => r.premium_days)
     where user_id = r.user_id;
  else
    update wallets set connections = connections + r.connections where user_id = r.user_id;
  end if;
  return true;
end $$;
revoke all on function public.fulfill_payment(text, numeric) from public, anon, authenticated;
grant execute on function public.fulfill_payment(text, numeric) to service_role;
