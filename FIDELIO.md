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


## Fidelio fingerprint identity and data-integrity defaults

- The on-screen wordmark is **Fidelio - Global Intelligence**, on desktop and in a compact form on tablets.
- The original eye logo is replaced with an original vector fingerprint mark; the Docker build generates favicon and PWA raster icons from that mark.
- The original God's Eye View author and MIT licensing remain credited in the repository.

### Actual data versus visualization

Fidelio uses the original platform's provider-backed feeds. They are **not fabricated by the Fidelio fork**. However, live and measured are not synonyms: the source may provide delayed, cached or incomplete records, and the UI reports those states according to the underlying provider.

| Layer | Source / method | What the symbols mean |
| --- | --- | --- |
| Satellites | CelesTrak orbital elements (TLE) via the server proxy | Positions **computed** from real orbital elements, not direct real-time GPS observations |
| Civil aircraft | OpenSky / configured ADS-B fallback | Reported aircraft states with upstream latency/coverage limitations |
| Military aircraft | Configured readsb/ADS-B source | Reported positions, as available from source |
| Vessels | AISstream when `AISSTREAM_API_KEY` is configured | Reported AIS observations, otherwise unavailable |
| Earthquakes | USGS feed | Recorded earthquakes; subject to source latency |
| Street Traffic | **TomTom-only** in Fidelio | Measured road-segment congestion **lines**; no virtual cars or extrapolated moving dots |

**Strict traffic policy:** the standalone source offers only `tomtom`, has `realOnly: true`, hides uncovered roads, and does not spawn synthetic dots. When no TomTom key or upstream traffic is available, the traffic layer shows an unavailable reason rather than inventing cars. Configure the real `TOMTOM_API_KEY` variable in Railway to activate TomTom traffic feeds (respecting the provider's terms and quota). The configuration rejects a UI attempt to restore synthetic traffic dots.

Live sources remain user-selectable to avoid unrequested quota spending. Historical replays and orbital projections are explicitly distinct from direct sensor readings; the application does not invent measurements when upstream data is unavailable.
