import Articles, {
  generateMetadata as archiveMetadata,
} from "@/app/articles/page";
import { getArchiveResult } from "@/lib/seo/archives";
import { parseFilters } from "@/lib/utils/filters";

// Internal rewrite target: public /articles without query-dependent filters.
const searchParams = Promise.resolve({});
export function generateMetadata() {
  return archiveMetadata({ searchParams });
}
export default async function CachedArticles() {
  // Fail regeneration on an upstream error rather than cache recovery HTML.
  await getArchiveResult(parseFilters({}));
  return <Articles searchParams={searchParams} />;
}
