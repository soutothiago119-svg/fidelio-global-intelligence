# FIDELIO — Global Intelligence

A browser-hosted, Fidelio-branded deployment of the open-source [God's Eye View](https://github.com/bilawalsidhu/gods-eye-view) geospatial visualization project.

**Upstream credit:** The original code, original third-party notices, and licensing obligations are retained. The FIDELIO name and new custom logo refer to this independent fork, not to an official version of God's Eye View.

## How this hosting differs

- Uses the full original globe/application and provider middleware; no fake maps or simulated "live" feeds are added by the Fidelio fork.
- Displays a new site name, loading wordmark, PWA app name, and Stories wordmark.
- Protects **both the site and every /api request** with HTTP Basic authentication for remote use.
- Disables the Vite development HMR WebSocket on authenticated deployments.
- Keeps the server-side Provider Settings gateway disabled for remote peers.
- Includes a keyless globe and layers that work without paid provider API keys; optional premium layers and voice features still require their corresponding provider credentials.
- Uses the responsive browser interface already present in God's Eye View. Browser GPU and provider compatibility still differ by device.

## Environment variables (Railway service)

| Name | Purpose |
| --- | --- |
| `FIDELIO_REQUIRE_AUTH=1` | Always enforce HTTP auth (also automatically enforced when Railway environment IDs are present) |
| `FIDELIO_ACCESS_USER` | Username to enter in the browser login prompt |
| `FIDELIO_ACCESS_PASSWORD` | Long private password; store only in Railway Variables, **never** in Git |
| `GEV_KEY_SETUP_TRUSTED_PEERS=none` | Prevent remote Provider Settings gateway trust |
| `GEV_ALLOWED_HOSTS` | Exact comma-separated public hostnames (no scheme or wildcard) |
| `HOST=0.0.0.0` | Bind inside the container |
| `PORT=4173` | Container HTTP port |

The health endpoint `/__fidelio/healthz` returns HTTP 200 without credentials for Railway health checks. All other HTTP requests (including API calls and static assets) require the same credentials. Do not store upstream API keys or auth passwords in repository files, front-end JavaScript or screenshots.

## Publishing checklist

1. Set `FIDELIO_REQUIRE_AUTH=1`, a strong password, and disable trusted peers.
2. Deploy the GitHub repository via the original Dockerfile.
3. Verify the service is **SUCCESS**, including a healthy container.
4. Create a public Railway HTTPS domain and add its *exact hostname* to `GEV_ALLOWED_HOSTS`.
5. Test that an anonymous request receives HTTP 401 **before** testing the login.
6. Enter the credentials in the browser, then verify globe and keyless layers; inspect server logs for provider failures.
7. Confirm cross-device usability (Chrome Android, desktop browser, and a mobile browser) before calling the release ready.

### Security note

HTTP Basic is a simple access gate for a private prototype, not a full production multi-user authentication service. Use HTTPS, keep credentials private, and use a separate login gateway/SSO, monitoring, and quota controls if later expanding to multiple users. The original application is local-first; consult its [SECURITY.md](SECURITY.md) before widening access.
