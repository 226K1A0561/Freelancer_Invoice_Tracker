-- Hardening: explicit Data API grants and fixes for gaps in migrations 1-4.

-- 1. Grants. Start from nothing, then allow only what the app does.
revoke all on public.clients, public.invoices, public.invoice_items,
              public.invoice_counters from anon, authenticated;

grant select, insert, update, delete on public.clients to authenticated;
grant select, insert on public.invoices to authenticated;
grant update (status) on public.invoices to authenticated;
grant select, insert on public.invoice_items to authenticated;
grant select, insert, update on public.invoice_counters to authenticated;

revoke execute on function public.create_invoice(uuid, date, jsonb),
                           public.next_invoice_number(uuid) from public, anon;
grant execute on function public.create_invoice(uuid, date, jsonb),
                          public.next_invoice_number(uuid) to authenticated;

-- 2. An invoice may only point at the user's own client.
drop policy "invoices: own rows" on public.invoices;
create policy "invoices: own rows" on public.invoices
  for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.clients c
                where c.id = invoices.client_id and c.user_id = auth.uid())
  );

-- 3. Items can only be added while the invoice is a draft.
drop policy "items: via own invoice" on public.invoice_items;
create policy "items: via own invoice" on public.invoice_items
  for all
  using (exists (select 1 from public.invoices i
                 where i.id = invoice_items.invoice_id and i.user_id = auth.uid()))
  with check (exists (select 1 from public.invoices i
                      where i.id = invoice_items.invoice_id and i.user_id = auth.uid()
                        and i.status = 'draft'));

-- 4. New invoices always start as draft.
create function public.check_new_invoice_status()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.status <> 'draft' then
    raise exception 'A new invoice must start as draft.';
  end if;
  return new;
end;
$$;
create trigger invoices_start_as_draft
before insert on public.invoices
for each row execute function public.check_new_invoice_status();

-- 5. The invoice counter can only move forward by one.
create function public.check_counter_step()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.last_number <> old.last_number + 1 or new.user_id <> old.user_id then
    raise exception 'The invoice counter cannot be edited.';
  end if;
  return new;
end;
$$;
create trigger invoice_counters_step
before update on public.invoice_counters
for each row execute function public.check_counter_step();

-- 6. Large totals no longer overflow.
drop view public.invoice_totals;
create view public.invoice_totals with (security_invoker = true) as
select invoice_id, sum(quantity::bigint * unit_price_cents)::bigint as total_cents
from public.invoice_items
group by invoice_id;
revoke all on public.invoice_totals from anon, authenticated;
grant select on public.invoice_totals to authenticated;
