-- Clients belong to one user (the freelancer who created them).
create table public.clients (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  email       text,
  created_at  timestamptz not null default now()
);

-- One counter row per user. Used to number invoices without duplicates.
create table public.invoice_counters (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  last_number  integer not null default 0
);

create table public.invoices (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id       uuid not null references public.clients(id) on delete restrict,
  invoice_number  integer not null,
  status          text not null default 'draft'
                  check (status in ('draft', 'sent', 'paid', 'overdue')),
  due_date        date,
  created_at      timestamptz not null default now(),
  unique (user_id, invoice_number)
);

create table public.invoice_items (
  id                uuid primary key default gen_random_uuid(),
  invoice_id        uuid not null references public.invoices(id) on delete cascade,
  description       text not null check (length(trim(description)) > 0),
  quantity          integer not null check (quantity > 0),
  unit_price_cents  integer not null check (unit_price_cents >= 0)
);

-- Indexes make the common lookups fast.
create index clients_user_idx on public.clients(user_id);
create index invoices_user_status_idx on public.invoices(user_id, status);
create index invoices_client_idx on public.invoices(client_id);
create index invoice_items_invoice_idx on public.invoice_items(invoice_id);
