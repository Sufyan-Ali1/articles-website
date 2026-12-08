import { ToolsDirectory } from "@/components/tools/tools-directory";
import { toolsCatalog } from "@/lib/tools/catalog";
import { metadata } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  metadata(
    "Free Online Tools",
    "Explore image tools and everyday utilities on Ask & Explore, including image compression, conversion, resizing, QR codes, and more.",
    "/tools",
  );

export default function ToolsPage() {
  return <ToolsDirectory catalog={toolsCatalog} />;
}
