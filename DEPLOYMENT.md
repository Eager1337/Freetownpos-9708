# FreetownPOS deployment

## Release status and go-live gates

The Vercel/Turso path, production provisioning and Windows counter hardware have not been verified in a live deployment. Login now has database-backed limits of five failures per username/IP pair and 30 per IP in a 15-minute window. Before public exposure, verify the limits through the deployed ingress, ensure the trusted proxy overwrites client-supplied forwarding headers, and add edge/WAF throttling as defense in depth. Do not treat a preview deployment or a successful build as production approval.

Use [RELIABILITY.md](RELIABILITY.md) for the disposable-database checkout tests, backup/restore rehearsal, privacy/security checks and evidence-based production checklist. Prove the provider-specific restore procedure in staging before putting real business data into a hosted database.

## Windows offline (recommended for the defence)

See [WINDOWS-SETUP.md](WINDOWS-SETUP.md). One-time dependency installation needs internet. Once installed, the local browser, Bun server, bundled fonts/images and SQLite do not need an internet connection. Local data and the hosted database do not sync.

## Optional XAMPP Apache front end

Bun still runs the app and SQLite. Do not copy the repository into `htdocs` or start MySQL. In `C:/xampp/apache/conf/httpd.conf` enable `proxy_module` and `proxy_http_module` once. Add `Include "C:/path/to/freetownpos/local/xampp-freetownpos.conf"` with your actual path. Run `C:\xampp\apache\bin\httpd.exe -t` from a terminal; then start or restart Apache in XAMPP. Keep the normal FreetownPOS `START-WINDOWS.cmd` running. Open `http://127.0.0.1:8088/`. Check `/api/health`, sign-in, and a rehearsal sale. The config targets Apache 2.4.47+ and only listens on loopback. If Apache is not needed or will not start, the direct port 4200 still works. This configuration has not been tested on XAMPP/Windows.

## Vercel + Turso (separate database)

1. Create separate Turso databases for staging and live. Configure `DATABASE_URL` (`libsql://…`) and `DATABASE_AUTH_TOKEN` for the matching Vercel environments; never prefix them `VITE_`. Do not upload a SQLite file or local data.
2. On a trusted machine, supply the corresponding remote DB credentials through your private environment. Review and apply the schema from the repo root with `bun --bun run --cwd packages/web drizzle-kit push`; this adds the `login_rate_limits` table alongside any other schema changes. Back up an existing database first and review proposed changes. In that same private environment set `POS_OWNER_NAME`, `POS_OWNER_USERNAME`, and `POS_OWNER_PASSWORD` (14+ characters) through a secret manager or protected temporary env file; run `bun local/bootstrap-owner.ts` once, then remove those bootstrap secrets. Do not set the `POS_OWNER_*` values in Vercel. The hosted API will never accept browser-based first-owner creation.
3. Import the GitHub project into Vercel at **repository root**. Use Bun auto-detection, `bun install --frozen-lockfile`, and `bun run build:web`. `server.ts` serves Vite's built files and Hono from the same origin. Leave the dashboard output directory unset; this is a Bun server deployment, not a static-only Vite site.
4. On a deployment preview, check `/`, `/login`, `/api/health`, assets, protected routes, owner sign-in, a staging sale and its stock decrement. Confirm direct navigation to `/sales` and no practice-data controls. Enable production only after the preview and operational acceptance pass. Review login rate limits, backups, privacy and hardware compatibility before using with live records.

Remote deployment and Turso provisioning remain unverified. See [Bun on Vercel](https://bun.com/guides/deployment/vercel) and the [Vercel Bun runtime guide](https://vercel.com/docs/functions/runtimes/bun).
