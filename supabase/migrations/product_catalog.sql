begin;

create table public.categories (
  slug text primary key,
  name text not null
);

create table public.products (
  id bigint primary key,
  title text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  category_slug text not null references public.categories(slug),
  thumbnail text,
  images jsonb not null default '[]'::jsonb,
  rating numeric,
  stock integer,
  discount_percentage numeric
);

alter table public.categories enable row level security;
alter table public.products enable row level security;

create policy "Catalog is readable by everyone"
on public.categories for select to anon, authenticated
using (true);

create policy "Catalog is readable by everyone"
on public.products for select to anon, authenticated
using (true);

revoke all on public.categories, public.products
from public, anon, authenticated;

grant select on public.categories, public.products
to anon, authenticated;

commit;