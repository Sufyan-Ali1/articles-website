import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ToolsDirectory } from "@/components/tools/tools-directory";
import { toolsCatalog } from "@/lib/tools/catalog";
import type { ToolsCatalog } from "@/lib/tools/types";

const extendedCatalog: ToolsCatalog = {
  categories: [
    ...toolsCatalog.categories,
    {
      id: "documents",
      title: "Document Tools",
      description: "Work with documents.",
      icon: "layers",
      viewLabel: "View all document tools",
    },
    {
      id: "empty",
      title: "Empty Category",
      description: "No tools yet.",
      icon: "layers",
      viewLabel: "View empty category",
    },
  ],
  tools: [
    ...toolsCatalog.tools,
    {
      id: "document-counter",
      categoryId: "documents",
      name: "Document Counter",
      description: "Count document pages.",
      icon: "layers",
      tone: "blue",
      status: "coming-soon",
      keywords: ["pagination"],
    },
  ],
};

describe("tools directory catalog integration", () => {
  it("renders a new category, filter and tool from supplied data without UI changes", () => {
    render(<ToolsDirectory catalog={extendedCatalog} />);
    expect(screen.getAllByRole("article")).toHaveLength(8);
    expect(
      screen.queryByRole("button", { name: "Empty Category" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Document Tools" }));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Document Counter" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Image Compressor" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "All Tools" }));
    expect(screen.getAllByRole("article")).toHaveLength(8);
  });

  it("searches future tools by keyword, resets an empty search, and clears search on view-all", () => {
    render(<ToolsDirectory catalog={extendedCatalog} />);
    const search = screen.getByRole("searchbox", { name: "Find a tool" });
    fireEvent.change(search, { target: { value: " PAGINATION " } });
    expect(screen.getAllByRole("article")).toHaveLength(1);
    fireEvent.click(
      screen.getByRole("button", { name: "View all document tools" }),
    );
    expect(search).toHaveValue("");
    fireEvent.change(search, { target: { value: "not-a-tool" } });
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(
      screen.getByRole("heading", { name: "No tools found" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show all tools" }));
    expect(screen.getAllByRole("article")).toHaveLength(8);
    expect(screen.getByRole("button", { name: "All Tools" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("enables the launched QR tool and keeps unfinished tools disabled", () => {
    const { rerender } = render(<ToolsDirectory catalog={toolsCatalog} />);
    for (const card of screen.getAllByRole("article")) {
      if (within(card).queryByRole("heading", { name: "QR Code Generator" })) {
        expect(within(card).getByRole("link")).toHaveAttribute(
          "href",
          "/tools/qr-code-generator",
        );
      } else {
        expect(within(card).queryByRole("link")).not.toBeInTheDocument();
        expect(within(card).getByRole("button")).toBeDisabled();
      }
    }
    const launched: ToolsCatalog = {
      categories: toolsCatalog.categories,
      tools: [
        {
          ...toolsCatalog.tools[0],
          status: "available",
          href: "/tools/image-compressor",
        },
      ],
    };
    rerender(<ToolsDirectory catalog={launched} />);
    expect(
      screen.getByRole("link", { name: "Use Image Compressor" }),
    ).toHaveAttribute("href", "/tools/image-compressor");
  });
});
