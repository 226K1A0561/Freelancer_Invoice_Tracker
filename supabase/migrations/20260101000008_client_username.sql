-- Show which user each client belongs to. Filled automatically from the login email.
alter table public.clients add column username text;

create function public.fill_client_username()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  select split_part(u.email, '@', 1) into new.username
  from auth.users u where u.id = new.user_id;
  return new;
end;
$$;
revoke execute on function public.fill_client_username() from public, anon, authenticated;

-- Fill existing rows. Older clients may lack details, so lift those rules briefly.
alter table public.clients
  drop constraint clients_email_required,
  drop constraint clients_address_required,
  drop constraint clients_phone_required;

update public.clients c set username = split_part(u.email, '@', 1)
from auth.users u where u.id = c.user_id;

alter table public.clients
  add constraint clients_email_required
    check (email is not null and length(trim(email)) > 0) not valid,
  add constraint clients_address_required
    check (address is not null and length(trim(address)) > 0) not valid,
  add constraint clients_phone_required
    check (phone is not null and length(trim(phone)) > 0) not valid;

create trigger clients_fill_username
before insert or update on public.clients
for each row execute function public.fill_client_username();
