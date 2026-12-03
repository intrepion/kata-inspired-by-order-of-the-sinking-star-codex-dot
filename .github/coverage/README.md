# Authored coverage
Run from the repository root on Linux:
```sh
npm ci --prefix .github/coverage --ignore-scripts
node .github/coverage/run.mjs
```
The report includes authored TypeScript and the Node server. Emitted JavaScript, tests and tooling are excluded. The gameplay test uses a DOM fixture rather than a browser. The server check uses an ephemeral loopback port and validates normal routes plus a missing file. Coverage is informational; no percentage gates tests, PRs or deployment.
