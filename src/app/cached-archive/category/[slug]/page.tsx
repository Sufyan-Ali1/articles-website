import Category, {
  generateMetadata as categoryMetadata,
} from "@/app/category/[slug]/page";
import { getArchiveResult } from "@/lib/seo/archives";
import { parseFilters } from "@/lib/utils/filters";

type Props = { params: Promise<{ slug: string }> };
const searchParams = Promise.resolve({});
export function generateStaticParams() {
  return [];
}
export function generateMetadata({ params }: Props) {
  return categoryMetadata({ params, searchParams });
}
export default async function CachedCategory({ params }: Props) {
  const { slug } = await params;
  await getArchiveResult({ ...parseFilters({}), category: slug });
  return <Category params={params} searchParams={searchParams} />;
}
