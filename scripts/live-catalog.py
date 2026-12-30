"""Render the protected query without changing the disposable replay baseline."""
from pathlib import Path

source = Path('supabase/bootstrap/staging/catalog-fingerprint.sql').read_text()
marker = 'from pg_policies where schemaname'
if source.count(marker) != 1:
    raise ValueError('Review policy fingerprint query before rendering')

# Only exact matches are separated. Changed or additional policies remain in 11.
reviewed = """
roles = ARRAY['greenlist_staging_validator']::name[]
and cmd = 'SELECT' and permissive = 'PERMISSIVE' and with_check is null
and (
 (schemaname = 'public' and qual = 'true' and (tablename,policyname) in (
 ('role_catalog','greenlist_staging_validator_role_catalog_select'),
 ('role_permissions','greenlist_staging_validator_role_permissions_select')))
 or (schemaname = 'storage' and tablename = 'buckets'
 and policyname = 'greenlist_staging_validator_bucket_metadata_select'
 and qual = $$(id = ANY (ARRAY['evidence'::text, 'business-documents'::text, 'education-materials'::text, 'coa-sources'::text]))$$)
)
"""
# Policy names are unique within a table. Abort if any reviewed match is absent.
guard = f"""
do $guard$
begin
 if (select count(*) from pg_policies where {reviewed}) <> 3 then
   raise exception 'Validator policy mismatch';
 end if;
end $guard$;
"""
print(source.replace('begin read only;', 'begin isolation level repeatable read read only;')
      .replace('select jsonb_build_object(', guard + 'select jsonb_build_object(', 1)
      .replace(marker, f'from pg_policies where ({reviewed}) is not true and schemaname'))
