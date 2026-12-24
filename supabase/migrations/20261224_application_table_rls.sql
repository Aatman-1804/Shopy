begin;

alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Users can add to their own cart" on public.cart_items;
drop policy if exists "Users can delete their own cart" on public.cart_items;
drop policy if exists "Users can read their own cart" on public.cart_items;
drop policy if exists "Users can update their own cart" on public.cart_items;
drop policy if exists cart_items_select_own on public.cart_items;
drop policy if exists cart_items_insert_own on public.cart_items;
drop policy if exists cart_items_update_own on public.cart_items;
drop policy if exists cart_items_delete_own on public.cart_items;

create policy cart_items_select_own
on public.cart_items for select to authenticated
using ((select auth.uid()) = user_id);

create policy cart_items_insert_own
on public.cart_items for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy cart_items_update_own
on public.cart_items for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy cart_items_delete_own
on public.cart_items for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can add to their wishlist" on public.wishlist_items;
drop policy if exists "Users can read their wishlist" on public.wishlist_items;
drop policy if exists "Users can remove from their wishlist" on public.wishlist_items;
drop policy if exists "Users can update their wishlist" on public.wishlist_items;
drop policy if exists wishlist_items_select_own on public.wishlist_items;
drop policy if exists wishlist_items_insert_own on public.wishlist_items;
drop policy if exists wishlist_items_update_own on public.wishlist_items;
drop policy if exists wishlist_items_delete_own on public.wishlist_items;

create policy wishlist_items_select_own
on public.wishlist_items for select to authenticated
using ((select auth.uid()) = user_id);

create policy wishlist_items_insert_own
on public.wishlist_items for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy wishlist_items_update_own
on public.wishlist_items for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy wishlist_items_delete_own
on public.wishlist_items for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users read their own orders" on public.orders;
drop policy if exists orders_select_own on public.orders;
create policy orders_select_own
on public.orders for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users read their own order items" on public.order_items;
drop policy if exists order_items_select_own on public.order_items;
create policy order_items_select_own
on public.order_items for select to authenticated
using (
  exists (
    select 1
    from public.orders
    where orders.id = order_items.order_id
      and orders.user_id = (select auth.uid())
  )
);

revoke all privileges on table public.orders, public.order_items
from public, anon, authenticated;

grant select on table public.orders, public.order_items to authenticated;

grant select, insert, update, delete
on table public.cart_items, public.wishlist_items
to authenticated;

revoke all on function public.place_order() from public, anon;
grant execute on function public.place_order() to authenticated;

commit;
