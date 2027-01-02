import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'

const migration = name => readFileSync(new URL('../supabase/migrations/' + name + '.sql', import.meta.url), 'utf8')
const owner = '10000000-0000-4000-8000-000000000001'
const member = '10000000-0000-4000-8000-000000000002'
const flag = '{"platform_owner":true}'
const forward = migration('20270102030000_owner_and_audit_integrity')

test('ROOT_AUTHORITY migration chain on disposable PostgreSQL 17', async t => {
  const db = new PGlite()
  t.after(() => db.close())
  const run = sql => db.exec(sql)
  const value = async sql => (await db.query('select ' + sql + ' as result')).rows[0].result
  assert.match(await value("current_setting('server_version')"), /^17\./)
  await run(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema private;
    create table auth.users(id uuid primary key, raw_app_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as
      $$ select current_setting('test.actor')::uuid $$;
    grant usage on schema auth to authenticated;
    create type app_role as enum ('ADMIN','USER','MODERATOR');
    create table profiles(id uuid primary key, role app_role, username text, is_public boolean default false,
      verification_status text, trust_score int, transparency_score int, account_status text,
      status_reason text, status_until timestamptz, last_moderated_at timestamptz, created_at timestamptz);
    create policy profiles_owner_read on profiles for select using (false);
    create policy profiles_owner_write on profiles for update using (false);
    grant all on profiles to authenticated;
    create table role_permissions(role app_role, permission text);
    create table business_profiles(id uuid, owner_id uuid);
    create table organization_memberships(organization_id uuid,user_id uuid,status text,role text);
    create table audit_logs(actor_id uuid,action text,entity_type text,entity_id uuid,metadata jsonb);
    create table ai_audit_logs(user_id uuid references auth.users(id) on delete set null, payload jsonb);
    grant all on ai_audit_logs to service_role;
    create table legal_records(confidential text);
    grant select on legal_records to authenticated;
    insert into legal_records values ('fixture');
    insert into auth.users values ('${owner}','${flag}'), ('${member}','{"platform_owner":"true"}');
    insert into profiles(id,role,username) values ('${owner}','ADMIN','first'),('${member}','ADMIN','second');
    insert into ai_audit_logs values ('${member}','{"event":1}');
    insert into role_permissions values ('MODERATOR','review');
    create function current_platform_role() returns text language sql security definer as
      $$ select role::text from public.profiles where id=auth.uid() $$;
    set check_function_bodies=off;
    create function is_platform_owner() returns boolean language sql security definer set search_path=''
      as $$ select private.is_platform_owner(auth.uid()) $$;
    reset check_function_bodies;
    create function role_category(app_role) returns text language sql as $$ select $1::text $$;
    ${["current_role_category","current_user_role","is_admin","is_operator","is_reviewer"].map(name =>
      `create function ${name}() returns boolean language sql as $$ select false $$;`).join("")}
  `)
  await run(migration('20261019040103_fix_profile_role_audit_uuid'))
  await run('create trigger protect_profile_authority before update on profiles for each row execute function private.protect_profile_authority()')
  await run(migration('20261019040245_align_permission_role_comparison'))
  await run(migration('20261210230000_public_onboarding_owner_authority'))
  await run(migration('20261230083238_revoke_anon_security_definer_role_helpers'))

  const remove = `delete from auth.users where id='${member}'`
  await t.test('original FK action fails and rolls back', async () => {
    await assert.rejects(run(remove), /append-only/)
    assert.equal(await value('(select count(*) from auth.users)'), 2)
  })
  await t.test('bootstrap rejects missing or ambiguous identity and FK drift', async () => {
    for (const [change, reason] of [
      ["update auth.users set raw_app_meta_data=null", /no rows/],
      [`update auth.users set raw_app_meta_data='${flag}'`, /more than one row/],
      ['alter table ai_audit_logs drop constraint ai_audit_logs_user_id_fkey', /Unexpected AI audit/],
    ]) {
      await assert.rejects(run(change + ';' + forward), reason)
    }
  })
  await run(forward)
  await t.test('future RPCs default closed and #72 revocations persist', async () => {
    await run('create function public.new_rpc() returns int language sql as $$ select 1 $$')
    for (const role of ['anon','authenticated']) {
      assert.equal(await value(`has_function_privilege('${role}','new_rpc()','execute')`), false)
    }
    for (const fn of ['is_platform_owner()', 'has_permission(text)', 'can_manage_organization_members(uuid)']) {
      assert.equal(await value(`has_function_privilege('anon','${fn}','execute')`), false)
    }
    for (const role of ['anon','authenticated','service_role']) {
      assert.equal(await value(`has_table_privilege('${role}','ai_audit_logs','update,delete,truncate,trigger')`), false)
      assert.equal(await value(`has_table_privilege('${role}','private.platform_owner_identity','select,insert,update,delete,truncate')`), false)
    }
  })
  await t.test('ADMIN with string metadata and forged claims has no owner rights', async () => {
    await run(`set role authenticated; set test.actor='${member}'; set request.jwt.claims='${flag}'`)
    assert.equal(await value('is_platform_owner()'), false)
    assert.equal(await value("has_permission('review')"), false)
    assert.equal(await value('can_manage_organization_members(null)'), false)
    assert.equal(await value('(select count(*) from profiles)'), 1)
    for (const field of ['verification_status','trust_score','transparency_score','account_status',
      'status_reason','status_until','last_moderated_at','created_at']) {
      const literal = field.includes('score') ? '1' : /(_at|until)$/.test(field) ? 'now()' : "'changed'"
      await assert.rejects(run(`update profiles set ${field}=${literal}`), /authorized administration/)
    }
    await assert.rejects(run("update profiles set username='root'"), /reserved/)
    await assert.rejects(run("update profiles set role='USER'"), /Only the platform owner/)
  })
  await t.test('owner RLS, registered permissions, confidential records and atomic role audit', async () => {
    await run(`set test.actor='${owner}'`)
    assert.equal(await value('(select count(*) from profiles)'), 2)
    assert.equal(await value('(select count(*) from legal_records)'), 0)
    assert.equal(await value("has_permission('review')"), true)
    assert.equal(await value("has_permission('unknown')"), false)
    assert.equal(await value('can_manage_organization_members(null)'), true)
    await run(`update profiles set username='root' where id='${owner}'`)
    await assert.rejects(run(`update profiles set role='USER' where id='${owner}'`), /retain/)
    const assign = `update profiles set role='USER' where id='${member}'`
    await run('begin; ' + assign + '; rollback; reset role')
    assert.equal(await value('(select count(*) from audit_logs)'), 0)
    await run('set role authenticated; ' + assign + '; reset role')
    assert.deepEqual((await db.query('select actor_id, entity_id from audit_logs')).rows,
      [{ actor_id: owner, entity_id: member }])
  })
  await t.test('live revocation invalidates stale claims without transferring authority', async () => {
    await run(`update auth.users set raw_app_meta_data=case when id='${member}' then '${flag}'::jsonb end;
      set role authenticated`)
    for (const actor of [owner, member]) {
      await run(`set test.actor='${actor}'`)
      assert.equal(await value('is_platform_owner()'), false)
      assert.equal(await value('(select count(*) from profiles)'), 1)
    }
    await run('reset role')
  })
  await t.test('audit is immutable even to direct owner writes, FK deletion preserves evidence', async () => {
    for (const sql of ['update ai_audit_logs set user_id=null', "update ai_audit_logs set payload='{}'",
      'delete from ai_audit_logs','truncate ai_audit_logs']) {
      await assert.rejects(run(sql), /append-only/)
    }
    await run('begin; ' + remove + '; rollback')
    assert.equal(await value('(select user_id from ai_audit_logs)'), member)
    await run(remove)
    assert.deepEqual((await db.query('select * from ai_audit_logs')).rows, [{ user_id: null, payload: { event: 1 } }])
  })
})
