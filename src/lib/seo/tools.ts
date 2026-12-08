import { site } from "@/lib/config";
import { toolsPageCopy } from "@/lib/content/tools-copy";
import type { ToolsCatalog } from "@/lib/tools/types";
import { pageStructuredData } from "./structured-data";

export function toolsStructuredData(catalog: ToolsCatalog) {
  const url = new URL("/tools", site.url).href;
  const listId = `${url}#tools-list`;
  const breadcrumbId = `${url}#breadcrumb`;
  const tools = catalog.tools.filter((tool) => tool.status === "available");
  const base = pageStructuredData(
    "/tools",
    "Free Online Tools",
    "CollectionPage",
  );
  return {
    ...base,
    "@graph": [
      ...base["@graph"].map((node) =>
        node["@type"] === "CollectionPage"
          ? {
              ...node,
              description: toolsPageCopy.description,
              mainEntity: { "@id": listId },
              breadcrumb: { "@id": breadcrumbId },
              isAccessibleForFree: true,
            }
          : node,
      ),
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: new URL("/", site.url).href,
          },
          { "@type": "ListItem", position: 2, name: "Tools", item: url },
        ],
      },
      {
        "@type": "ItemList",
        "@id": listId,
        name: "Free Online Tools",
        numberOfItems: tools.length,
        itemListOrder: "https://schema.org/ItemListUnordered",
        itemListElement: tools.map((tool, index) => {
          const toolUrl = new URL(tool.href, site.url).href;
          return {
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "WebApplication",
              "@id": `${toolUrl}#application`,
              url: toolUrl,
              name: tool.name,
              description: tool.description,
            },
          };
        }),
      },
    ],
  };
}
