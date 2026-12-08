# Tool page content

Reusable, server-rendered sections for tool landing pages. Keep tool-specific copy
in the tool’s own content module, not in these components.

- `ToolContentSection`: shared heading, eyebrow, description, and spacing.
- `ToolCardSection`: typed cards for benefits, content types, use cases, numbered
  steps (`variant="steps"`), and scanning or usage tips (`variant="tips"`).
- `ToolComparison`: arbitrary columns and rows, optional highlighted column, and
  explanatory note. Column IDs match keys in each row’s `values` object.
- `ToolRelatedTools` / `ToolRelatedGuides`: links to published destinations with an
  optional icon or image. Empty arrays render nothing, including no heading.
- `ToolFaq` in the parent directory: native, keyboard-accessible disclosure items.

All content, labels, IDs, icons, links, and table values come from props. Use
unique section IDs on each page. Icons are Lucide components and should stay
on the server side of a server/client boundary.

Compose these sections in a server page and pass the rendered content to a
client tool as `children`, as the QR page does. This keeps supporting copy and
its icon imports out of the interactive tool’s client module graph. These
components accept local data or data loaded by the parent; they do not require
or introduce a CMS endpoint.

QR content lives in `../qr-code-generator/qr-page-content.ts` and
`../qr-code-generator/qr-faq-content.tsx`. Its related tool and guide arrays are
intentionally empty until relevant pages are published.
