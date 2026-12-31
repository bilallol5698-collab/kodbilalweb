-- Apply after telegram-counter.sql in the public site's order database.
begin;
create table kbw_orders_private.chat_usage (
  id uuid primary key,
  day date not null,
  amount bigint not null check(amount >= 0), -- micro RUB, including pending reservations
  input_tokens integer,
  output_tokens integer
);
create index chat_day on kbw_orders_private.chat_usage(day);
alter table kbw_orders_private.chat_usage enable row level security;
revoke all on kbw_orders_private.chat_usage from public, anon, authenticated;
create function public.kbw_chat_meter(p_key text,p_id uuid,p_amount bigint,p_budget bigint,
 p_limit integer,p_input integer,p_output integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare
 d date := (now() at time zone 'Europe/Moscow')::date;
begin
 if not exists(select 1 from kbw_orders_private.counter where singleton and
   key_hash=pg_catalog.sha256(pg_catalog.convert_to(p_key,'UTF8'))) then
   raise insufficient_privilege;
 end if;
 if p_amount is null or p_amount < 0 then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(647812093);
 if p_input is null and p_output is null then
   if p_budget is null or p_limit is null or p_amount=0 or
     (select count(*)>=p_limit or coalesce(sum(amount),0)+p_amount>least(p_budget,55000000)
      from kbw_orders_private.chat_usage where day=d) then return false; end if;
   insert into kbw_orders_private.chat_usage(id,day,amount) values(p_id,d,p_amount)
    on conflict do nothing;
 elsif p_input>0 and p_output>=0 then
   update kbw_orders_private.chat_usage set amount=p_amount,input_tokens=p_input,output_tokens=p_output
    where id=p_id and input_tokens is null;
 else return false;
 end if;
 return found;
end;
$$;
revoke all on function public.kbw_chat_meter(text,uuid,bigint,bigint,integer,integer,integer) from public, anon, authenticated;
grant execute on function public.kbw_chat_meter(text,uuid,bigint,bigint,integer,integer,integer) to anon;
commit;
