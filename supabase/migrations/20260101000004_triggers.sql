-- Allowed status moves: draft -> sent, sent -> paid, sent -> overdue, overdue -> paid.
-- This runs on every update that touches status, so no code path can skip it.
create or replace function public.check_status_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Saving the same status again is fine.
  if old.status = new.status then
    return new;
  end if;

  if (old.status, new.status) in (
    ('draft',   'sent'),
    ('sent',    'paid'),
    ('sent',    'overdue'),
    ('overdue', 'paid')
  ) then
    return new;
  end if;

  raise exception 'Invalid status change from % to %', old.status, new.status;
end;
$$;

create trigger invoices_status_check
before update of status on public.invoices
for each row
execute function public.check_status_change();
