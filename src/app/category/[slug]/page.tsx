import { notFound } from "next/navigation";
import { Rss } from "lucide-react";
import { getAllPosts, getAllCategories, getCategoryBySlug, categorySlug } from "@/lib/posts";
import { CategoryPills } from "@/components/category-pills";
import { PostFeed } from "@/components/post-feed";
import { RSS_PATH, SITE_URL } from "@/lib/links";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getAllCategories().map((cat) => ({ slug: categorySlug(cat) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: category,
    description: `Explore ${category} articles from the Bolna Blog — engineering deep dives, product updates, and practical guides for building voice AI agents.`,
    alternates: {
      canonical: `${SITE_URL}/category/${slug}`,
      types: { "application/rss+xml": `${SITE_URL}/rss.xml` },
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const posts = getAllPosts().filter((p) => p.categories.includes(category));

  return (
    <div>
      <section className="relative px-0 pb-12 pt-(--section-py)">
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="mb-6 flex items-center justify-center gap-4">
            <h1 className="type-h1 font-heading font-semibold tracking-[-0.03em]">
              {category}
            </h1>
            <a
              className="text-muted-foreground transition-colors hover:text-primary"
              title="RSS Feed"
              href={RSS_PATH}
            >
              <Rss className="h-7 w-7" />
              <span className="sr-only">RSS Feed</span>
            </a>
          </div>
          <p className="mx-auto mb-10 max-w-xl text-base leading-[1.7] text-muted-foreground md:text-lg">
            Posts filed under {category}.
          </p>
          <CategoryPills activeSlug={slug} />
        </div>
      </section>

      <PostFeed posts={posts} />
    </div>
  );
}
