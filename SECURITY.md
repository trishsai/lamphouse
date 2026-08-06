# Security

Please report vulnerabilities through [private vulnerability reporting](https://github.com/trishsai/lamphouse/security/advisories/new), not in a public issue. Only the latest release is supported.

## Worth reporting

- A command or setting in the guide that leaves a server exposed.
- A problem in the My Cinema starter, the search plugin or the `compose.yaml` builder.

## Good to know

- The guide is a static site. It has no accounts, server code or analytics.
- The starter keeps a Jellyfin sign-in token in the browser's local storage and loads hls.js from a CDN. Use an everyday Jellyfin account, not the admin one.
- `npm run dev` is for your own computer. Don't expose it to the internet.
- Nothing here has had an independent security review.
