-- PostgreSQL 17 regression: future-function EXECUTE defaults.
-- Disposable database only. Run as a superuser (the workflow's postgres service).
-- Every role, schema, function and default-ACL change is rolled back.
\set ON_ERROR_STOP on
BEGIN;

CREATE ROLE gl_acl_postgres_creator NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
CREATE ROLE gl_acl_admin_creator NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
CREATE ROLE gl_acl_validator NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
CREATE ROLE gl_acl_anon NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
CREATE ROLE gl_acl_authenticated NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
CREATE ROLE gl_acl_service NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;

CREATE SCHEMA gl_acl_public;
CREATE SCHEMA gl_acl_private;
GRANT CREATE ON SCHEMA gl_acl_public, gl_acl_private
  TO gl_acl_postgres_creator, gl_acl_admin_creator;
GRANT USAGE ON SCHEMA gl_acl_public, gl_acl_private
  TO gl_acl_validator, gl_acl_anon, gl_acl_authenticated, gl_acl_service;

-- Reproduce the captured schema-specific pattern for BOTH creator identities.
-- This does not cancel the global default PUBLIC EXECUTE grant.
ALTER DEFAULT PRIVILEGES FOR ROLE gl_acl_postgres_creator
  IN SCHEMA gl_acl_public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE gl_acl_postgres_creator
  IN SCHEMA gl_acl_public
  GRANT EXECUTE ON FUNCTIONS
  TO gl_acl_anon, gl_acl_authenticated, gl_acl_service;

ALTER DEFAULT PRIVILEGES FOR ROLE gl_acl_admin_creator
  IN SCHEMA gl_acl_public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE gl_acl_admin_creator
  IN SCHEMA gl_acl_public
  GRANT EXECUTE ON FUNCTIONS
  TO gl_acl_anon, gl_acl_authenticated, gl_acl_service;

-- Vulnerability reproduction: both creators still produce PUBLIC-executable
-- functions because the global default has not been revoked.
SET ROLE gl_acl_postgres_creator;
CREATE FUNCTION gl_acl_public.before_fix_postgres()
RETURNS text LANGUAGE sql AS $$ SELECT 'fixture-only'::text $$;
RESET ROLE;

SET ROLE gl_acl_admin_creator;
CREATE FUNCTION gl_acl_public.before_fix_admin()
RETURNS text LANGUAGE sql AS $$ SELECT 'fixture-only'::text $$;
RESET ROLE;

DO $$
BEGIN
  IF NOT has_function_privilege('gl_acl_validator',
       'gl_acl_public.before_fix_postgres()', 'EXECUTE') THEN
    RAISE EXCEPTION 'EXPECTED_VULNERABILITY_NOT_REPRODUCED: postgres-equivalent creator';
  END IF;
  IF NOT has_function_privilege('gl_acl_validator',
       'gl_acl_public.before_fix_admin()', 'EXECUTE') THEN
    RAISE EXCEPTION 'EXPECTED_VULNERABILITY_NOT_REPRODUCED: supabase_admin-equivalent creator';
  END IF;
  IF NOT has_function_privilege('gl_acl_anon',
       'gl_acl_public.before_fix_postgres()', 'EXECUTE') THEN
    RAISE EXCEPTION 'EXPECTED_EXPLICIT_APP_GRANT_MISSING_BEFORE_FIX';
  END IF;
END
$$;

-- Candidate correction: revoke the global default for every relevant creator.
-- Keep the schema-specific explicit application-role grants above.
ALTER DEFAULT PRIVILEGES FOR ROLE gl_acl_postgres_creator
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE gl_acl_admin_creator
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

SET ROLE gl_acl_postgres_creator;
CREATE FUNCTION gl_acl_public.after_fix_postgres()
RETURNS text LANGUAGE sql AS $$ SELECT 'fixture-only'::text $$;
CREATE FUNCTION gl_acl_private.private_after_fix_postgres()
RETURNS text LANGUAGE sql AS $$ SELECT 'fixture-only'::text $$;
RESET ROLE;

SET ROLE gl_acl_admin_creator;
CREATE FUNCTION gl_acl_public.after_fix_admin()
RETURNS text LANGUAGE sql AS $$ SELECT 'fixture-only'::text $$;
CREATE FUNCTION gl_acl_private.private_after_fix_admin()
RETURNS text LANGUAGE sql AS $$ SELECT 'fixture-only'::text $$;
RESET ROLE;

DO $$
DECLARE
  signature text;
  app_role text;
BEGIN
  FOREACH signature IN ARRAY ARRAY[
    'gl_acl_public.after_fix_postgres()',
    'gl_acl_public.after_fix_admin()'
  ] LOOP
    IF has_function_privilege('gl_acl_validator', signature, 'EXECUTE') THEN
      RAISE EXCEPTION 'VALIDATOR_STILL_HAS_EXECUTE: %', signature;
    END IF;
    FOREACH app_role IN ARRAY ARRAY[
      'gl_acl_anon', 'gl_acl_authenticated', 'gl_acl_service'
    ] LOOP
      IF NOT has_function_privilege(app_role, signature, 'EXECUTE') THEN
        RAISE EXCEPTION 'EXPLICIT_APP_ROLE_LOST_EXECUTE: % on %', app_role, signature;
      END IF;
    END LOOP;
  END LOOP;

  FOREACH signature IN ARRAY ARRAY[
    'gl_acl_private.private_after_fix_postgres()',
    'gl_acl_private.private_after_fix_admin()'
  ] LOOP
    IF has_function_privilege('gl_acl_validator', signature, 'EXECUTE')
       OR has_function_privilege('gl_acl_anon', signature, 'EXECUTE')
       OR has_function_privilege('gl_acl_authenticated', signature, 'EXECUTE')
       OR has_function_privilege('gl_acl_service', signature, 'EXECUTE') THEN
      RAISE EXCEPTION 'PRIVATE_FUNCTION_HAS_UNWANTED_EXECUTE: %', signature;
    END IF;
  END LOOP;
END
$$;

-- The fixture must never persist, even if a later assertion is added.
ROLLBACK;
