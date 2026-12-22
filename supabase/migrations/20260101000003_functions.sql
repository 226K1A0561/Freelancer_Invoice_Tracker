-- Returns the next invoice number for a user and increments the counter.
-- The "on conflict" makes the first call create the row and later calls add 1.
-- Because it is one statement, two simultaneous requests cannot get the same number.
create or replace function public.next_invoice_number(p_user uuid)
returns integer
language sql
security invoker
set search_path = public
as $$
  insert into invoice_counters (user_id, last_number)
  values (p_user, 1)
  on conflict (user_id)
  do update set last_number = invoice_counters.last_number + 1
  returning last_number;
$$;

-- Creates an invoice and its items in one transaction.
-- p_items is a JSON array like:
-- [{"description":"Logo design","quantity":2,"unit_price_cents":12550}]
create or replace function public.create_invoice(
  p_client_id uuid,
  p_due_date  date,
  p_items     jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user       uuid := auth.uid();
  v_number     integer;
  v_invoice_id uuid;
begin
  if v_user is null then
    raise exception 'You must be signed in to create an invoice.';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'An invoice needs at least one line item.';
  end if;

  -- Make sure the client belongs to this user.
  if not exists (
    select 1 from clients c
    where c.id = p_client_id and c.user_id = v_user
  ) then
    raise exception 'Client not found.';
  end if;

  v_number := next_invoice_number(v_user);

  insert into invoices (user_id, client_id, invoice_number, due_date)
  values (v_user, p_client_id, v_number, p_due_date)
  returning id into v_invoice_id;

  insert into invoice_items (invoice_id, description, quantity, unit_price_cents)
  select v_invoice_id, i.description, i.quantity, i.unit_price_cents
  from jsonb_to_recordset(p_items)
       as i(description text, quantity integer, unit_price_cents integer);

  return v_invoice_id;
end;
$$;

-- Totals are calculated, never stored, so they cannot fall out of sync with items.
create or replace view public.invoice_totals
with (security_invoker = true)
as
select
  invoice_id,
  sum(quantity * unit_price_cents)::integer as total_cents
from public.invoice_items
group by invoice_id;
