"""Exercise the workflow's exact URL guard using synthetic credentials only."""
import importlib.util
import os
from pathlib import Path
import subprocess
import sys
import textwrap
import unittest


ROOT = Path(__file__).resolve().parents[1]
WORKFLOW = ROOT / ".github/workflows/staging-baseline-gate.yml"
LIVE_WORKFLOW = ROOT / ".github/workflows/staging-live-catalog.yml"
SCRIPT = ROOT / "scripts/staging-url-guard.py"
SPEC = importlib.util.spec_from_file_location("staging_url_guard", SCRIPT)
guard = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = guard
SPEC.loader.exec_module(guard)
HOST = "db.otmaxtjstvbfckpgbwdi.supabase.co"
BASE = f"postgresql://greenlist_staging_validator:synthetic@{HOST}:5432/postgres"
# RFC 2606 invalid-domain fixtures, never real provider endpoints.
POOLER = guard.SessionPooler("session-pooler.example.invalid", "staging_validator")
POOL_BASE = ("postgresql://staging_validator.otmaxtjstvbfckpgbwdi:synthetic@"
             "session-pooler.example.invalid:5432/postgres")


class StagingUrlGuardTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workflow = WORKFLOW.read_text()
        cls.live_workflow = LIVE_WORKFLOW.read_text()

    def cli(self, url, extra_env=None):
        result = subprocess.run(
            [sys.executable, str(SCRIPT)],
            env={**os.environ, "STAGING_DATABASE_URL": url, **(extra_env or {})},
            capture_output=True, text=True,
        )
        for private_part in ("synthetic", "staging_validator", HOST, POOLER.hostname,
                             guard.CANDIDATE_SESSION_POOLER.hostname):
            self.assertNotIn(private_part, result.stdout + result.stderr)
        return result

    def test_approved_direct_urls(self):
        for url in (BASE, BASE + "?sslmode=require", BASE + "?sslmode=verify-full",
                    BASE.replace("postgresql:", "postgres:"),
                    BASE.replace(":5432", ""), BASE.replace("synthetic", "p%40ss%3Aword")):
            with self.subTest(url=url):
                self.assertTrue(guard.approved_url(url))
                self.assertEqual(self.cli(url).returncode, 0)

    def test_direct_route_rejects_every_other_login(self):
        for role in ('postgres', 'service_role', 'anon', 'authenticated', 'readonly'):
            with self.subTest(role=role):
                url = BASE.replace('greenlist_staging_validator', role)
                self.assertFalse(guard.approved_url(url))
                self.assertEqual(self.cli(url).returncode, 1)

    def test_routing_and_tls_overrides_rejected_for_both_routes(self):
        for base in (BASE, POOL_BASE):
            for query in ("hostaddr=203.0.113.1", "host=elsewhere.example",
                          "%68ostaddr=203.0.113.1", "service=production",
                          "servicefile=/tmp/service", "options=-csearch_path=public",
                          "sslmode=disable", "sslmode=prefer", "sslmode=require&hostaddr=203.0.113.1",
                          "sslmode=require&sslmode=require", "sslmode=require&unknown=value",
                          "%73slmode=require", "sslmode=%72equire", "sslmode=require&",
                          "hostaddr=", "hostaddr", "dbname=host%3Devil"):
                with self.subTest(base=base, query=query):
                    self.assertFalse(guard.approved_url(base + "?" + query, session_pooler=POOLER))

    def test_malformed_and_wrong_targets(self):
        for url in ("", BASE.replace(HOST, "db.idtnlninotxwqpznbwur.supabase.co"),
                    BASE.replace(HOST, HOST + ".evil.example"),
                    BASE.replace(HOST, HOST.upper()), BASE.replace(HOST, HOST + "."),
                    BASE.replace("postgresql:", "https:"), BASE.replace("postgresql:", "POSTGRESQL:"),
                    BASE + "#fragment", BASE + "#", BASE.replace(":5432", ":6543"),
                    BASE.replace(":5432", ":invalid"), BASE.replace(":5432", ":05432"),
                    BASE.replace("/postgres", "/other"), BASE.replace("/postgres", "/host%3Devil"),
                    BASE.replace("greenlist_staging_validator", "user%40other"), BASE.replace("synthetic", "%ZZ"),
                    BASE.replace("synthetic", "x%00y"), BASE.replace("synthetic", "x%0ay"),
                    BASE.replace("synthetic", "x%7fy"), BASE.replace("synthetic", "x@y"),
                    BASE.replace("synthetic", "x\\y"), BASE.replace("synthetic", ""),
                    BASE + "\n", "\t" + BASE, BASE.replace(HOST, HOST + ",elsewhere.example"),
                    BASE.replace("greenlist_staging_validator:synthetic@", "")):
            with self.subTest(url=url):
                self.assertFalse(guard.approved_url(url, session_pooler=POOLER))
                self.assertNotEqual(self.cli(url).returncode, 0)

    def test_unapproved_pooler_is_disabled_in_actual_entrypoint(self):
        self.assertEqual(guard.APPROVED_SESSION_POOLER, guard.CANDIDATE_SESSION_POOLER)
        self.assertFalse(guard.approved_url(POOL_BASE))
        result = self.cli(POOL_BASE, {
            "STAGING_POOLER_HOST": POOLER.hostname,
            "STAGING_POOLER_ROLE": POOLER.role,
            "APPROVED_SESSION_POOLER": POOLER.hostname,
            "STAGING_PROJECT_REF": "idtnlninotxwqpznbwur",
        })
        self.assertEqual(result.returncode, 1)
        self.assertIn("BLOCKED R1", result.stdout)

    def test_reviewed_pooler_requires_exact_host_role_project_and_session_port(self):
        for url in (POOL_BASE, POOL_BASE + "?sslmode=require",
                    POOL_BASE + "?sslmode=verify-full",
                    POOL_BASE.replace("synthetic", "p%40ss%3Aword")):
            with self.subTest(url=url):
                self.assertTrue(guard.approved_url(url, session_pooler=POOLER))
        for url in (
            POOL_BASE.replace(POOLER.hostname, "other-pooler.example.invalid"),
            POOL_BASE.replace(POOLER.hostname, POOLER.hostname + ".evil.example"),
            POOL_BASE.replace(POOLER.hostname, POOLER.hostname.upper()),
            POOL_BASE.replace(POOLER.hostname, POOLER.hostname + "."),
            POOL_BASE.replace("otmaxtjstvbfckpgbwdi", "idtnlninotxwqpznbwur"),
            POOL_BASE.replace("otmaxtjstvbfckpgbwdi", "anotherproject"),
            POOL_BASE.replace(".otmaxtjstvbfckpgbwdi", ""),
            POOL_BASE.replace("staging_validator", "other_validator"),
            POOL_BASE.replace("staging_validator", "postgres"),
            POOL_BASE.replace("staging_validator", "service_role"),
            POOL_BASE.replace("staging_validator.", "staging_validator%2E"),
            POOL_BASE.replace(":5432", ":6543"), POOL_BASE.replace(":5432", ""),
            POOL_BASE.replace(":5432", ":05432"), POOL_BASE.replace("/postgres", "/other"),
            POOL_BASE.replace("synthetic", "x@evil"), POOL_BASE.replace("synthetic", "%0a"),
        ):
            with self.subTest(url=url):
                self.assertFalse(guard.approved_url(url, session_pooler=POOLER))

    def test_verified_endpoint_is_exact_and_entrypoint_accepts_it(self):
        candidate = guard.CANDIDATE_SESSION_POOLER
        self.assertEqual(candidate.hostname, "aws-0-us-east-2.pooler.supabase.com")
        self.assertEqual(candidate.port, 5432)
        self.assertEqual(candidate.role, "greenlist_staging_validator")
        url = (f"postgresql://{candidate.role}.otmaxtjstvbfckpgbwdi:synthetic@"
               f"{candidate.hostname}:{candidate.port}/postgres?sslmode=require")
        # Synthetic credentials only; entrypoint performs no network access.
        self.assertTrue(guard.approved_url(url, session_pooler=candidate))
        self.assertFalse(guard.approved_url(url))
        self.assertEqual(self.cli(url).returncode, 0)
        for changed in (
            url.replace("otmaxtjstvbfckpgbwdi", "idtnlninotxwqpznbwur"),
            url.replace("greenlist_staging_validator", "postgres"),
            url.replace("greenlist_staging_validator", "another_validator"),
            url.replace(".otmaxtjstvbfckpgbwdi", ""),
            url.replace("aws-0-us-east-2", "aws-1-us-east-2"),
            url.replace(candidate.hostname, candidate.hostname + ".evil.example"),
            url.replace(":5432", ":6543"),
            url + "&hostaddr=203.0.113.1",
        ):
            with self.subTest(url=changed):
                self.assertFalse(guard.approved_url(changed, session_pooler=candidate))
                self.assertEqual(self.cli(changed).returncode, 1)

    def test_session_pooler_cannot_be_reconfigured_to_transaction_port(self):
        for port in (6543, 5433, "5432", True, None):
            with self.subTest(port=port):
                endpoint = guard.SessionPooler(POOLER.hostname, POOLER.role, port)
                self.assertFalse(guard.approved_url(POOL_BASE, session_pooler=endpoint))
                self.assertFalse(guard.approved_url(
                    POOL_BASE.replace(":5432", f":{port}"), session_pooler=endpoint))

    def test_pooler_configuration_rejects_privileged_or_ambiguous_roles(self):
        for role in ("postgres", "anon", "authenticated", "service_role", "authenticator",
                     "pgbouncer", "dashboard_user", "pg_read_all_data", "supabase_admin",
                     "POSTGRES", "SUPABASE_ADMIN", "reader.other", "reader%2Eother", "reader "):
            endpoint = guard.SessionPooler(POOLER.hostname, role)
            url = POOL_BASE.replace("staging_validator", role)
            with self.subTest(role=role):
                self.assertFalse(guard.approved_url(url, session_pooler=endpoint))
        for host in ("*.example.invalid", "host,other.example.invalid", "host.example.invalid:5432",
                     "host.example.invalid/path", "host.example.invalid.", "Host.example.invalid"):
            with self.subTest(host=host):
                self.assertFalse(guard.approved_url(
                    POOL_BASE.replace(POOLER.hostname, host),
                    session_pooler=guard.SessionPooler(host, POOLER.role)))

    def test_credentials_are_not_guard_arguments_or_output(self):
        self.assertIn("python3 scripts/staging-url-guard.py\n", self.live_workflow)
        self.assertNotIn("def approved_url", self.workflow)
        self.assertEqual(self.cli(BASE).stdout, "")
        self.assertEqual(self.cli(POOL_BASE).stderr, "")

    def test_readiness_gate_remains_fail_closed(self):
        self.assertIn("needs: catalog", self.workflow)
        self.assertIn("BLOCKED_HOSTED_ACCEPTANCE", self.workflow)
        self.assertTrue(self.workflow.rstrip().endswith("exit 1"))
        self.assertNotIn("continue-on-error", self.workflow)

    def test_pr_job_has_no_staging_secrets_or_protected_environment(self):
        self.assertIn("pull_request:", self.workflow)
        for marker in ("secrets.", "STAGING_DATABASE_URL", "environment:", "psql "):
            self.assertNotIn(marker, self.workflow)

    def test_live_workflow_is_manual_and_pinned_to_trusted_main(self):
        self.assertIn("workflow_dispatch:", self.live_workflow)
        self.assertNotIn("pull_request", self.live_workflow)
        self.assertIn("github.ref == 'refs/heads/main'", self.live_workflow)
        self.assertIn("environment: staging-catalog", self.live_workflow)
        self.assertIn("ref: ${{ github.sha }}", self.live_workflow)
        self.assertIn("persist-credentials: false", self.live_workflow)
        self.assertEqual(self.live_workflow.count("secrets.STAGING_DATABASE_URL"), 1)
        self.assertLess(self.live_workflow.index("staging-validator-identity.sql"),
                        self.live_workflow.index('-f "$RUNNER_TEMP/live.sql"'))

    def test_inherited_libpq_environment_is_cleared(self):
        sanitation = self.live_workflow.split("# Clear inherited libpq routing, service and TLS overrides.")[1].split(
            "          if ! psql "
        )[0]
        command = textwrap.dedent(sanitation) + """
test -z "${PGHOSTADDR+x}"
test -z "${PGSERVICE+x}"
test -z "${PGSERVICEFILE+x}"
test -z "${PGOPTIONS+x}"
test -z "${PGDATABASE+x}"
test -z "${PGUSER+x}"
test -z "${PGPASSWORD+x}"
test -z "${PGPASSFILE+x}"
test -z "${PGSSLROOTCERT+x}"
test "$PGSSLMODE" = require
test "$PGCONNECT_TIMEOUT" = 10
"""
        result = subprocess.run(["bash", "-eu", "-c", command], env={
            **os.environ, "PGHOSTADDR": "203.0.113.1", "PGSERVICE": "production",
            "PGSERVICEFILE": "/tmp/service", "PGSSLMODE": "disable",
            "PGOPTIONS": "-crole=postgres", "PGDATABASE": "production",
            "PGUSER": "postgres", "PGPASSWORD": "synthetic",
            "PGPASSFILE": "/tmp/synthetic", "PGSSLROOTCERT": "/tmp/synthetic",
        }, capture_output=True)
        self.assertEqual(result.returncode, 0, result.stderr.decode())


if __name__ == "__main__":
    unittest.main()
