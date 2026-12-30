-- Separate from Workspace and order numbering. Provision the key hash separately.
create schema kbw_reviews_private;
revoke all on schema kbw_reviews_private from public, anon, authenticated;
create table kbw_reviews_private.config (
  singleton boolean primary key default true check(singleton),
  key_hash bytea not null check(octet_length(key_hash) = 32)
);
create table kbw_reviews_private.reviews (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
  fingerprint text not null unique check(fingerprint ~ '^[0-9a-f]{64}$'),
  author text not null check(char_length(author) between 2 and 50),
  rating smallint not null check(rating between 1 and 5),
  body text not null check(char_length(body) between 15 and 1000),
  submitted_at timestamptz not null default now(),
  published_at timestamptz
);
alter table kbw_reviews_private.config enable row level security;
alter table kbw_reviews_private.reviews enable row level security;
revoke all on all tables in schema kbw_reviews_private from public, anon, authenticated;
create index reviews_published on kbw_reviews_private.reviews(published_at desc);

create function public.kbw_reviews(p_key text, p_action text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  result jsonb;
begin
  if not exists (
    select 1 from kbw_reviews_private.config
    where key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key,'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Access denied';
  end if;
  if p_action = 'list' then
    select coalesce(jsonb_agg(r order by r.published_at desc),'[]'::jsonb) into result from (
      select id,author,rating,body,published_at from kbw_reviews_private.reviews
      where published_at is not null order by published_at desc limit 30
    ) r;
    return result;
  elsif p_action = 'submit' then
    delete from kbw_reviews_private.reviews
      where published_at is null and submitted_at < now() - interval '30 days';
    insert into kbw_reviews_private.reviews(token_hash,fingerprint,author,rating,body)
      values(p_data->>'token',p_data->>'fingerprint',p_data->>'author',
             (p_data->>'rating')::smallint,p_data->>'body')
      on conflict (fingerprint) do nothing;
  elsif p_action = 'inspect' then
    select jsonb_build_object('author',author,'body',body,'rating',rating,'published',published_at is not null)
      into result from kbw_reviews_private.reviews where token_hash = p_data->>'token';
    return coalesce(result, 'false'::jsonb);
  elsif p_action = 'publish' then
    update kbw_reviews_private.reviews set published_at = coalesce(published_at,now())
      where token_hash = p_data->>'token';
  elsif p_action = 'delete' or p_action = 'cancel' then
    delete from kbw_reviews_private.reviews where token_hash = p_data->>'token'
      and (p_action = 'delete' or published_at is null);
  else
    raise exception 'Unknown operation';
  end if;
  return to_jsonb(found);
end;
$$;
revoke all on function public.kbw_reviews(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.kbw_reviews(text,text,jsonb) to anon;
