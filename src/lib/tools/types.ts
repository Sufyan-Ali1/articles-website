export type ToolIconName =
  | "image"
  | "layers"
  | "compress"
  | "convert"
  | "resize"
  | "crop"
  | "background"
  | "link"
  | "qr";

export type ToolTone = "mint" | "blue" | "violet" | "orange" | "rose" | "sky";

export interface ToolCategory {
  id: string;
  title: string;
  description: string;
  icon: ToolIconName;
  viewLabel: string;
  layout?: "standard" | "wide";
}

export type ToolDefinition = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  icon: ToolIconName;
  tone: ToolTone;
  keywords?: readonly string[];
} & (
  | { status: "coming-soon"; href?: never }
  | { status: "available"; href: `/tools/${string}` }
);

export interface ToolsCatalog {
  categories: readonly ToolCategory[];
  tools: readonly ToolDefinition[];
}
