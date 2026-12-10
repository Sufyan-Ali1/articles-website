import { beforeEach, describe, expect, it, vi } from "vitest";
import { getArchiveResult } from "@/lib/seo/archives";
import { getArticles, searchArticles } from "@/lib/api/client";
import type { ArticleSummary, Page } from "@/types/api";

vi.mock("@/lib/api/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...original, getArticles: vi.fn(), searchArticles: vi.fn() };
});

const candidates = {
  data: [
    {
      slug: "tech",
      categories: [{ slug: "technology", name: "Technology", is_active: true }],
    },
    {
      slug: "travel",
      categories: [{ slug: "travel", name: "Travel", is_active: true }],
    },
  ],
  meta: { page: 1, page_size: 100, total: 2, pages: 1 },
} as Page<ArticleSummary>;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getArticles).mockResolvedValue(candidates);
  vi.mocked(searchArticles).mockResolvedValue(candidates);
});

describe("topic archive candidate fetching", () => {
  it("uses the invalidatable public catalog without a free-text search", async () => {
    const result = await getArchiveResult({
      topics: ["technology"],
      page: 1,
      page_size: 12,
    });
    expect(result.data.map((article) => article.slug)).toEqual(["tech"]);
    expect(result.meta.total).toBe(1);
    expect(getArticles).toHaveBeenCalledWith(
      expect.objectContaining({ page_size: 100 }),
    );
    expect(searchArticles).not.toHaveBeenCalled();
  });
  it("keeps free-text topic searches outside the shared catalog cache", async () => {
    const result = await getArchiveResult({
      search: "private query",
      topics: ["technology"],
    });
    expect(result.data.map((article) => article.slug)).toEqual(["tech"]);
    expect(searchArticles).toHaveBeenCalledWith(
      expect.objectContaining({ search: "private query" }),
    );
    expect(getArticles).not.toHaveBeenCalled();
  });
});
