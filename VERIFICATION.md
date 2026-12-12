# Verification

Automated checks: six scoring cases pass; JavaScript syntax checks pass. Manifest and referenced local assets are checked before packaging.

Manual checks on localhost or HTTPS:

- Start a 15-second test, enter correct and incorrect characters, correct with Backspace, and confirm the timer ends the session once.
- Confirm WPM and accuracy, missed-key counts and personal bests. Refresh and check saved history.
- Switch modes and themes, export CSV, and check focus mode.
- Check Chart.js rendering online and the fallback when offline.
- Install from Chrome or Edge; reopen in standalone mode. After the service worker is ready, disconnect and reload.
- Check narrow and wide layouts.

Browser navigation was blocked by the build environment; the manual checks above have not been completed. CDN access was unavailable. Installation and offline behavior need testing on a supported browser.
