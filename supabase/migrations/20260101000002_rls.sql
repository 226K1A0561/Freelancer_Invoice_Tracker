-- Turn on Row Level Security. Once on, a table returns NO rows unless a policy allows them.
alter table public.clients          enable row level security;
alter table public.invoice_counters enable row level security;
alter table public.invoices         enable row level security;
alter table public.invoice_items    enable row level security;

-- Clients: a user can read, add, change and delete only their own clients.
create policy "clients: own rows" on public.clients
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Counters: a user can only touch their own counter.
create policy "counters: own row" on public.invoice_counters
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Invoices: same rule as clients.
create policy "invoices: own rows" on public.invoices
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Invoice items: allowed only when the parent invoice belongs to the user.
create policy "items: via own invoice" on public.invoice_items
  for all
  using (
    exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.user_id = auth.uid()
    )
  );
