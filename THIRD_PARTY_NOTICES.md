# Third-party notices

## Runtime dependencies

The application bundles no third-party JavaScript or CSS libraries. Runtime
behavior uses browser-native HTML, CSS, JavaScript, SVG, and the Web Audio API.

## Optional web fonts

The page requests **DM Mono** and **Space Grotesk** from Google Fonts. They are
loaded remotely and are not bundled in this repository. System font fallbacks
are provided. Review the applicable font licenses and Google Fonts terms before
self-hosting or redistributing font files.

## GitHub Actions

The deployment workflow uses GitHub-maintained actions: `actions/checkout`,
`actions/configure-pages`, `actions/upload-pages-artifact`, and
`actions/deploy-pages`. Their own licenses and terms apply; they are executed by
GitHub Actions and are not included in the website bundle.

- PeerJS 1.5.4 (MIT License), loaded from jsDelivr for timer rooms.
