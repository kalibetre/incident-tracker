## Agent skills

### Issue tracker

Issues live as GitHub Issues in kalibetre/incident-tracker, managed via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: root `CONTEXT.md` + `docs/adr/`. See `docs/agents/domain.md`.

### Server functions

All server behavior lives in plain "operations" that tests call directly;
`createServerFn` wrappers hold no logic. See `docs/agents/server-functions.md`
and `docs/adr/0001-server-function-test-seam.md`.
