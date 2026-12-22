-- Paste the whole file into the Supabase SQL Editor and click Run.
-- Needs the users alice@test.com and bob@test.com. Nothing is saved.
-- Success: one row saying ALL CHECKS PASSED. Failure: an error naming the check.
begin;

select set_config('t.alice', (select id::text from auth.users where email = 'alice@test.com'), true),
       set_config('t.bob',   (select id::text from auth.users where email = 'bob@test.com'), true);

set local role authenticated;

do $$
declare
  alice text := current_setting('t.alice');
  bob   text := current_setting('t.bob');
  c uuid; inv uuid; bc uuid; n int;
begin
  if coalesce(alice, '') = '' or coalesce(bob, '') = '' then
    raise exception 'Create alice@test.com and bob@test.com first.';
  end if;

  -- act as Alice
  perform set_config('request.jwt.claim.sub', alice, true),
          set_config('request.jwt.claims', json_build_object('sub', alice, 'role', 'authenticated')::text, true);
  insert into clients(name, email, address, phone) values ('RLS test client', 'c@test.com', 'Test street', '9000000000') returning id into c;
  inv := create_invoice(c, null,
    '[{"description":"A","quantity":2,"unit_price_cents":12550},
      {"description":"B","quantity":1,"unit_price_cents":4000}]');
  if (select total_cents from invoice_totals where invoice_id = inv) <> 29100 then
    raise exception 'FAIL: total is wrong';
  end if;

  if (select bill_to_email from invoices where id = inv) <> 'c@test.com' then
    raise exception 'FAIL: billing details not filled';
  end if;
  begin
    insert into clients(name) values ('No details');
    raise exception 'FAIL: client saved without details';
  exception when check_violation then null;
  end;

  -- act as Bob
  perform set_config('request.jwt.claim.sub', bob, true),
          set_config('request.jwt.claims', json_build_object('sub', bob, 'role', 'authenticated')::text, true);
  if exists (select 1 from clients where id = c)
     or exists (select 1 from invoices where id = inv)
     or exists (select 1 from invoice_items where invoice_id = inv)
     or exists (select 1 from invoice_totals where invoice_id = inv) then
    raise exception 'FAIL: Bob can see Alice''s data';
  end if;
  update invoices set status = 'sent' where id = inv;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: Bob changed Alice''s invoice'; end if;
  begin
    insert into invoices(client_id, invoice_number) values (c, 999999);
    raise exception 'FAIL: Bob used Alice''s client';
  exception when insufficient_privilege then null;
  end;
  insert into clients(name, email, address, phone) values ('Bob test client', 'b@test.com', 'Test street', '9000000001') returning id into bc;
  begin
    insert into invoices(client_id, invoice_number, status) values (bc, 999998, 'paid');
    raise exception 'FAIL: invoice created as paid';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;

  -- back to Alice: status rules
  perform set_config('request.jwt.claim.sub', alice, true),
          set_config('request.jwt.claims', json_build_object('sub', alice, 'role', 'authenticated')::text, true);
  begin
    update invoices set status = 'paid' where id = inv;
    raise exception 'FAIL: draft went straight to paid';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
  update invoices set status = 'sent' where id = inv;
  begin
    insert into invoice_items(invoice_id, description, quantity, unit_price_cents)
    values (inv, 'late', 1, 1);
    raise exception 'FAIL: item added to a sent invoice';
  exception when insufficient_privilege then null;
  end;
end $$;

select 'ALL CHECKS PASSED' as result;
rollback;
