-- Run once. Initialise the single row separately with a SHA-256 digest, never the secret.
create schema kbw_orders_private;
revoke all on schema kbw_orders_private from public, anon, authenticated;
create table kbw_orders_private.counter (
  singleton boolean primary key default true check (singleton),
  key_hash bytea not null check (octet_length(key_hash) = 32),
  last_number bigint not null default 0 check (last_number between 0 and 9007199254740991)
);
alter table kbw_orders_private.counter enable row level security;
revoke all on kbw_orders_private.counter from public, anon, authenticated;

-- Only the counter is accessible through this fixed, parameterised operation.
create function public.kbw_order_number(p_key text, p_reserve boolean)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  n bigint;
  fingerprint bytea := pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8'));
begin
  if p_reserve then
    update kbw_orders_private.counter set last_number = last_number + 1
      where singleton and key_hash = fingerprint returning last_number into n;
  else
    select last_number into n from kbw_orders_private.counter
      where singleton and key_hash = fingerprint;
  end if;
  if n is null then
    raise insufficient_privilege using message = 'Counter unavailable';
  end if;
  return n;
end;
$$;
revoke all on function public.kbw_order_number(text, boolean) from public, anon, authenticated;
grant execute on function public.kbw_order_number(text, boolean) to anon;
