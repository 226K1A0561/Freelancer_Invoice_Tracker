-- 1. Email, address and contact number are required for new or edited clients.
alter table public.clients add column address text, add column phone text;

alter table public.clients
  add constraint clients_email_required
    check (email is not null and length(trim(email)) > 0) not valid,
  add constraint clients_address_required
    check (address is not null and length(trim(address)) > 0) not valid,
  add constraint clients_phone_required
    check (phone is not null and length(trim(phone)) > 0) not valid;

-- 2. Each invoice has a currency and keeps its own copy of the billing details.
alter table public.invoices
  add column currency text not null default 'INR'
    check (currency in ('INR', 'USD', 'EUR', 'GBP')),
  add column bill_to_name text,
  add column bill_to_email text,
  add column bill_to_address text,
  add column bill_to_phone text;

-- 3. Fill the billing details from the client automatically.
create function public.fill_bill_to()
returns trigger language plpgsql set search_path = public as $$
declare c public.clients%rowtype;
begin
  select * into c from public.clients where id = new.client_id;
  -- Not the user's client: let Row Level Security reject the row.
  if not found then
    return new;
  end if;
  if coalesce(trim(c.email), '') = '' or coalesce(trim(c.address), '') = ''
     or coalesce(trim(c.phone), '') = '' then
    raise exception 'Add this client''s email, address and contact number first.';
  end if;
  new.bill_to_name := c.name;
  new.bill_to_email := c.email;
  new.bill_to_address := c.address;
  new.bill_to_phone := c.phone;
  return new;
end;
$$;

create trigger invoices_fill_bill_to
before insert on public.invoices
for each row execute function public.fill_bill_to();

-- 4. create_invoice now accepts a currency (INR if not given).
drop function public.create_invoice(uuid, date, jsonb);
create function public.create_invoice(
  p_client_id uuid,
  p_due_date  date,
  p_items     jsonb,
  p_currency  text default 'INR'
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

  insert into invoices (user_id, client_id, invoice_number, due_date, currency)
  values (v_user, p_client_id, v_number, p_due_date, p_currency)
  returning id into v_invoice_id;

  insert into invoice_items (invoice_id, description, quantity, unit_price_cents)
  select v_invoice_id, i.description, i.quantity, i.unit_price_cents
  from jsonb_to_recordset(p_items)
       as i(description text, quantity integer, unit_price_cents integer);

  return v_invoice_id;
end;
$$;

revoke execute on function public.create_invoice(uuid, date, jsonb, text) from public, anon;
grant execute on function public.create_invoice(uuid, date, jsonb, text) to authenticated;
