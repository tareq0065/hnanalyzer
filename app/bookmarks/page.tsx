import { SearchBookmarks } from "@/components/SearchBookmarks";
import BookmarkList from "@/components/BookmarkList";
import { StoryFeedSkeleton } from "@/components/StoryFeedSkeleton";
import { Suspense } from "react";

export const dynamic = 'force-dynamic';

export default async function BookmarksPage({ searchParams }: { searchParams: Promise<{ q?: string, page?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q || "";
  const page = parseInt(resolvedSearchParams.page || '1', 10);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bookmarks</h1>
          <p className="text-muted-foreground mt-1">Your saved Hacker News stories.</p>
        </div>
        
        <Suspense fallback={<div className="h-10 w-full md:w-[300px] bg-muted animate-pulse rounded-md" />}>
          <SearchBookmarks initialQuery={query} />
        </Suspense>
      </div>

      <div className="w-full">
        <Suspense key={`${query}-${page}`} fallback={<StoryFeedSkeleton />}>
          <BookmarkList query={query} page={page} />
        </Suspense>
      </div>
    </div>
  );
}
