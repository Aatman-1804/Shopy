begin;

create sequence public.order_number_seq;

create table public.cart_items (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  title text not null,
  price numeric not null check (price >= 0),
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  status text not null default 'placed',
  total numeric not null check (total >= 0),
  created_at timestamptz not null default now(),
  order_number bigint not null
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  title text not null,
  unit_price numeric not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);

create table public.wishlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  product jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create or replace function public.place_order()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  new_order_id uuid;
  order_total numeric;
begin
  if current_user_id is null then
    raise exception 'Authentication required' using errcode = 'P0001';
  end if;

  perform 1
  from public.cart_items
  where user_id = current_user_id
  for update;

  if not found then
    raise exception 'Cart is empty' using errcode = 'P0001';
  end if;

  select sum(price * quantity)
  into order_total
  from public.cart_items
  where user_id = current_user_id;

  insert into public.orders (user_id, total, order_number)
  values (
    current_user_id,
    order_total,
    nextval('public.order_number_seq')
  )
  returning id into new_order_id;

  insert into public.order_items (
    order_id,
    product_id,
    title,
    unit_price,
    quantity
  )
  select
    new_order_id,
    product_id,
    title,
    price,
    quantity
  from public.cart_items
  where user_id = current_user_id;

  delete from public.cart_items
  where user_id = current_user_id;

  return new_order_id;
end;
$$;

revoke all on function public.place_order() from public, anon;
grant execute on function public.place_order() to authenticated;

commit;
