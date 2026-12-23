import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'

test('legacy grant cleanup is repeat-safe and preserves privileged and unrelated access', async () => {
  const db = new PGlite()
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role;
      create table public.audit_logs (id integer);
      create table public.automation_jobs (id integer);
      create table public.business_documents (id integer);
      create table public.unrelated_records (id integer);
      grant all privileges on all tables in schema public to anon, authenticated, service_role;
    `)
    const privileges = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN']
    const roles = ['anon', 'authenticated', 'service_role', 'postgres']
    const tables = ['audit_logs', 'automation_jobs', 'business_documents', 'unrelated_records']
    const hasPrivilege = async (role, table, privilege) => (
      await db.query('select has_table_privilege($1, $2, $3) as allowed', [role, `public.${table}`, privilege])
    ).rows[0].allowed

    for (const table of tables) {
      for (const role of roles) {
        for (const privilege of privileges) {
          assert.equal(await hasPrivilege(role, table, privilege), true, `${table}: ${role} initially has ${privilege}`)
        }
      }
    }

    const migration = await readFile(new URL('../supabase/migrations/20261024060000_revoke_legacy_data_api_grants.sql', import.meta.url), 'utf8')
    for (let run = 0; run < 2; run++) {
      await db.exec(migration)
      for (const table of tables) {
        for (const role of roles) {
          for (const privilege of privileges) {
            const expected = table === 'unrelated_records' || role === 'service_role' || role === 'postgres'
              || (table === 'audit_logs' && role === 'authenticated' && privilege === 'SELECT')
              || (table === 'business_documents' && (
                privilege === 'SELECT' || (role === 'authenticated' && ['INSERT', 'UPDATE'].includes(privilege))
              ))
            assert.equal(await hasPrivilege(role, table, privilege), expected, `run ${run + 1}: ${table}, ${role}, ${privilege}`)
          }
        }
      }
    }
  } finally {
    await db.close()
  }
})

// Representative policy fixtures test the ACL/RLS interaction, not the live
// Supabase policies or HTTP/Storage authorization. Hosted acceptance is separate.
test('legacy cleanup preserves RLS and gates retained access by caller', async () => {
  const db = new PGlite()
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role;
      create table public.audit_logs (id integer);
      create table public.automation_jobs (id integer);
      create table public.business_documents (id integer primary key, owner_id text, status text);
      insert into public.audit_logs values (1);
      insert into public.automation_jobs values (1);
      insert into public.business_documents values (1, 'owner-a', 'approved'), (2, 'owner-a', 'pending_review'), (3, 'owner-b', 'pending_review');
      grant all privileges on all tables in schema public to anon, authenticated, service_role;
      alter table public.audit_logs enable row level security;
      alter table public.automation_jobs enable row level security;
      alter table public.business_documents enable row level security;
      alter table public.audit_logs force row level security;
      alter table public.automation_jobs force row level security;
      alter table public.business_documents force row level security;
      create policy audit_staff on public.audit_logs for select to authenticated
        using (current_setting('greenlist_test.actor', true) = 'staff');
      create policy automation_staff on public.automation_jobs for select to authenticated
        using (current_setting('greenlist_test.actor', true) = 'staff');
      create policy documents_public on public.business_documents for select to anon, authenticated using (status = 'approved');
      create policy documents_owner_read on public.business_documents for select to authenticated
        using (owner_id = current_setting('greenlist_test.actor', true));
      create policy documents_owner_insert on public.business_documents for insert to authenticated
        with check (owner_id = current_setting('greenlist_test.actor', true) and status = 'pending_review');
      create policy documents_staff_read on public.business_documents for select to authenticated
        using (current_setting('greenlist_test.actor', true) = 'staff');
      create policy documents_staff_update on public.business_documents for update to authenticated
        using (current_setting('greenlist_test.actor', true) = 'staff')
        with check (current_setting('greenlist_test.actor', true) = 'staff');
    `)
    const policies = async () => (await db.query("select * from pg_policies where schemaname = 'public' order by tablename, policyname")).rows
    const rls = async () => (await db.query("select relname, relrowsecurity, relforcerowsecurity from pg_class where oid in ('public.audit_logs'::regclass, 'public.automation_jobs'::regclass, 'public.business_documents'::regclass) order by relname")).rows
    const before = { policies: await policies(), rls: await rls() }
    const migration = await readFile(new URL('../supabase/migrations/20261024060000_revoke_legacy_data_api_grants.sql', import.meta.url), 'utf8')
    await db.exec(migration)
    await db.exec(migration)
    assert.deepEqual({ policies: await policies(), rls: await rls() }, before)

    const as = async (role, actor, run) => {
      await db.exec(`set role ${role}`)
      try {
        await db.query("select set_config('greenlist_test.actor', $1, false)", [actor])
        await run()
      } finally {
        await db.exec('reset role')
      }
    }
    const ids = async table => (await db.query(`select id from public.${table} order by id`)).rows.map(row => row.id)
    await as('anon', 'anonymous', async () => {
      assert.deepEqual(await ids('business_documents'), [1])
      await assert.rejects(db.query("insert into public.business_documents values (4, 'anonymous', 'pending_review')"), /permission denied/)
      await assert.rejects(ids('audit_logs'), /permission denied/)
    })
    await as('authenticated', 'owner-a', async () => {
      assert.deepEqual(await ids('business_documents'), [1, 2])
      assert.deepEqual(await ids('audit_logs'), [])
      await assert.rejects(db.query('insert into public.audit_logs values (2)'), /permission denied/)
      await assert.rejects(db.query("insert into public.business_documents values (4, 'owner-b', 'pending_review')"), /row-level security/)
      await db.query("insert into public.business_documents values (4, 'owner-a', 'pending_review')")
      const result = await db.query("update public.business_documents set status = 'approved' where id = 2 returning id")
      assert.deepEqual(result.rows, [])
    })
    await as('authenticated', 'staff', async () => {
      assert.deepEqual(await ids('audit_logs'), [1])
      await assert.rejects(ids('automation_jobs'), /permission denied/)
      const result = await db.query("update public.business_documents set status = 'approved' where id = 2 returning id")
      assert.deepEqual(result.rows, [{ id: 2 }])
    })
  } finally {
    await db.close()
  }
})
