# Tools directory

`src/app/tools/page.tsx` supplies metadata and passes the catalog to the reusable
`ToolsDirectory` component. The catalog is currently maintained in code, not in
the backend or an admin CMS. Its data is serializable, so a future server-side
catalog loader can supply the same props without rewriting the directory UI.

## Add a tool

Add an entry to `tools` in `src/lib/tools/catalog.ts`:

```ts
{
  id: "word-counter",
  categoryId: "utilities",
  name: "Word Counter",
  description: "Count words and characters in your text.",
  icon: "layers",
  tone: "blue",
  status: "coming-soon",
  keywords: ["text", "characters"],
}
```

It automatically appears in its section, category filter and search. Array order
determines display order. Use unique tool/category IDs and an existing categoryId.
The QR generator is available at `/tools/qr-code-generator`. The remaining six
tools use `coming-soon`; their cards have no links and their Use Tool controls
are disabled. Once a real tool route is ready, change its
status to `available` and supply `href: "/tools/word-counter"` to enable its link.

## Add a category

Add an entry to `categories` in the same file, then associate tools with its ID:

```ts
{
  id: "text",
  title: "Text Tools",
  description: "Useful tools for everyday writing.",
  icon: "layers",
  viewLabel: "View all text tools",
}
```

No component edits or hardcoded filter buttons are needed. Empty categories are
omitted. The optional `layout: "wide"` uses the two-column layout; the default is
three columns. Both adapt to mobile. Filters wrap when more categories are added.
Icons are mapped in `tool-icon.tsx`; icon names and supported colors are typed in
`src/lib/tools/types.ts`. Custom icon additions need entries in both places.

## Components

- `ToolsDirectory`: filtering state and composition, taking a `ToolsCatalog` prop.
- `ToolsHero`: search input and introduction.
- `ToolsFilters`: category buttons derived from the supplied catalog.
- `ToolCategorySection`: category heading and responsive grid.
- `ToolCard`: icon, content and availability-aware action.
- `ToolIcon`: shared icon rendering.
- `tools-page-details.tsx`: breadcrumb, empty state, suggestion and privacy notice.

The page uses the same `--site-shell-width` variable and responsive gutters as
the navbar. Tools pages use the shared site footer from the root layout.

## Tool implementation folders

QR-specific encoding, generation, export, validation, state and analytics live in
`src/tools/utility-tools/qr-code-generate/`. Its UI is in
`src/components/tools/qr-code-generator/`. The App Router page and API route only
delegate to these modules. Follow this separation for future tools; see the
[QR implementation guide](../src/tools/utility-tools/qr-code-generate/README.md).
