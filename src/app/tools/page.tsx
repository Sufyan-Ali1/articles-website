import { ToolsDirectory } from "@/components/tools/tools-directory";
import { toolsCatalog } from "@/lib/tools/catalog";
import { metadata, safeJsonLd } from "@/lib/seo/metadata";
import { toolsPageCopy } from "@/lib/content/tools-copy";
import { toolsStructuredData } from "@/lib/seo/tools";
import { ToolsPageContent } from "@/components/tools/tools-page-content";

export const generateMetadata = () => {
  const base = metadata(
    toolsPageCopy.title,
    toolsPageCopy.description,
    "/tools",
  );
  return {
    ...base,
    title: { absolute: toolsPageCopy.title },
    keywords: [
      toolsPageCopy.primaryKeyword,
      ...toolsPageCopy.secondaryKeywords,
    ],
    openGraph: {
      ...base.openGraph,
      title: toolsPageCopy.ogTitle,
      description: toolsPageCopy.ogDescription,
    },
    twitter: {
      ...base.twitter,
      title: toolsPageCopy.ogTitle,
      description: toolsPageCopy.ogDescription,
    },
  };
};

export default function ToolsPage() {
  const tools = toolsCatalog.tools.filter(
    (tool) => tool.status === "available",
  );
  const categories = toolsCatalog.categories.filter((category) =>
    tools.some((tool) => tool.categoryId === category.id),
  );
  const catalog = { categories, tools };
  return (
    <>
      <script
        id="tools-directory-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(toolsStructuredData(catalog)),
        }}
      />
      <ToolsDirectory catalog={catalog}>
        <ToolsPageContent />
      </ToolsDirectory>
    </>
  );
}
