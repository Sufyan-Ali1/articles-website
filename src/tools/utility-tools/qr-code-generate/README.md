# QR generator logic

All QR-specific behavior lives in this folder. UI components live separately in
`src/components/tools/qr-code-generator/`. The page and API route are thin entry
points. Future tools should use sibling folders under `src/tools/image-tools/`
or `src/tools/utility-tools/` with their own services and UI components.

- `types.ts`, `config.ts`: supported QR types, defaults, limits, shared contracts.
- `encode.ts`: validation and encoding for URL, text, Wi-Fi, vCard, email, phone,
  SMS and WhatsApp. Follows the [ZXing barcode content conventions](https://github.com/zxing/zxing/wiki/Barcode-Contents).
- `settings.ts`: appearance validation, contrast checks and analytics settings schema.
- `generate.ts`: [node-qrcode](https://github.com/soldair/node-qrcode) module matrix,
  integer-aligned SVG rendering, minimum module size, and small center-logo overlay.
- `logo.ts`: local PNG/JPEG/WebP decoding, pixel/file limits, resize and PNG normalization.
- `export.ts`: self-contained SVG and PNG downloads; object URLs are revoked.
- `use-qr-generator.ts`: live-preview debounce, finalized snapshots, reset,
  stale-result protection, logo race cancellation and user actions. Generation
  returns a validation scope so the editor can reveal the relevant input tab.
- `events-schema.ts`: strict allowlist matching the FastAPI analytics contract.
- `analytics.ts`: browser-to-website requests, opt-out and bounded best-effort retry.
- `analytics-server.ts`: same-origin gateway, body limits, signed session,
  server-only credentials and calls to FastAPI. No backend calls originate in UI.

## Analytics and deployment

The only tool request is metadata sent to
`POST /api/tools/qr-code-generator/events`, which delegates to `handleQREvent`.
The gateway adds API consumer headers and `X-Analytics-Key` before calling
`POST /api/v1/analytics/tool-events`. QR contents, logo files, and encoded images
never enter that request. IDs and error codes are generated locally; raw errors
are not forwarded. Retries reuse the event ID for backend deduplication.

Apply backend migration `0008_tool_usage_events` with `alembic upgrade head` and
configure `API_BASE_URL`, `API_USER`, `API_KEY`, and `ANALYTICS_INGEST_SECRET` on
the website server. The secret must match FastAPI. No browser-visible secrets or
new environment variables are required. Without analytics configuration the tool
still works, while the gateway accepts valid events without storing them.

Opened events are sent once per component mount. Generations count explicit
Generate actions, not preview renders. Downloads count clicks, not confirmed saves.
The same signed `ae_traffic` cookie is reused. The general visit tracker skips this
page to avoid competing session-cookie creation. The tool sends no user-supplied
session ID. DNT/GPC disable events; Clarity does not record individual tool pages.
Limits are per process: the gateway allows 120 events/minute per signed session;
FastAPI additionally enforces its existing session/global limits. Shared enforcement
is needed when scaling to multiple application processes.

This release creates static codes without accounts, saved history, editable
redirects or scan tracking. There is no third-party QR generation endpoint and no
server-side upload/storage pipeline. Scanner support for action types varies;
users should test downloaded codes, especially with logos and custom colors.

## Workspace UI

The compact tool hero and workspace are separate UI components. Content and
Customize use keyboard-accessible tabs with mounted panels so field values and
advanced-setting disclosure state survive tab changes. Colors and logo controls
are immediately visible in Customize; size, error correction and quiet border
are grouped under Advanced settings. The preview owns the primary Generate
button, which submits the editor form using its form ID. The preview stays
visible while scrolling on desktop and follows the active editor on mobile.
Help text and FAQs live in `qr-help.tsx`, separately from the editor.

Both workspace cards use the same responsive height variable, with a wider
editor and narrower preview on desktop. Editor headers, tabs and the QR type selector are fixed; the fields
and customization controls scroll inside their active panel. The preview keeps
its header and action footer fixed, with reserved space for status/errors.
Changing type resets only the content scroller. On mobile the cards stack at
the same width/height and use small viewport units to avoid address-bar jumps.

Editor scrollbars use a thin, rounded style. The preview has no internal scroll containers: its QR graphic adapts to the
available space, status messages have reserved rows, and wheel/touch input over
the preview continues scrolling the page.

## Frames and built-in logos

- `frames.ts` owns six frame presets, caption/color validation, safe text escaping
  and layout geometry. Every frame keeps the full quiet border inside the QR
  box. Decoration reduces the usable QR area within the selected square export
  size; dense content may need a larger export size.
- `builtin-logos.ts` contains 14 local presets: eleven brand marks from
  [Simple Icons](https://github.com/simple-icons/simple-icons) and three utility
  pictograms. The package license is CC0; brand marks remain their owners' marks.
  Named imports bundle only the selected icons; no logo CDN is used.
- `QRLogo` distinguishes normalized uploaded PNGs from trusted preset IDs. Both
  force H recovery and use the same small center footprint. Uploading an image
  replaces the selected preset; selecting a preset cancels an in-flight upload.
- `QRDesign` is separate from the backend's `QRSettings` contract. Captions,
  frame configuration and preset IDs remain in browser state. Existing usage
  events continue recording effective settings including `has_logo`, without
  sending captions or encoded content; the backend migration/API is unchanged.
- `generate.ts` places QR modules and logos relative to the framed QR box, then
  produces one self-contained SVG used by both the live preview and PNG export.
  Built-in marks stay vector in SVG. PNG/SVG keep the requested square dimensions.
- `qr-frame-picker.tsx` and `qr-logo-picker.tsx` are reusable UI controls. Both
  stay inside the editor's existing scroll area so the card height and preview's
  page-scrolling behavior remain stable. Reset appearance and Clear all reset
  frames, captions, colors, and logo selection.
