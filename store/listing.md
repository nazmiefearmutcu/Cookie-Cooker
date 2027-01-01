# Cookie Cooker

## English

Answer supported cookie banners automatically with your preferences. Set separate rules for individual sites.

Choose which optional cookies to allow. Cookie Cooker applies your choices to supported banners, including many that require opening a settings panel. It starts with all optional categories off.

- Manage preferences, analytics, device storage, content, advertising and other purposes separately.
- Pause a site or use different choices for just that site.
- See your local banner and click counts. Clear them whenever you like.
- Start in English and switch to Turkish at any time. Rules are bundled with the extension.

The toolbar check mark indicates interaction. Some banners may still need manual input. Websites control how they store and honor consent. Cookie Cooker does not remove previously saved consent.

Independent project based on the MIT-licensed Consent-O-Matic engine and rules.

## Reviewer information

Single purpose — automate cookie consent preferences on supported sites.
Storage — persist local choices, language, site overrides and aggregate counters.
HTTP and HTTPS host access — inspect consent controls in documents and frames, apply the current top-level host's choices and identify that host in the toolbar.
No remotely hosted code. No developer telemetry or account required.
Source build — Node 24, npm ci --ignore-scripts, npm run build. See README for test commands and installation. Serve test/fixture.html with a local HTTP server and open it with ?one or ?custom. The first should decline by default and the second should return 000. Enable only analytics and reload ?custom to see 010.
