import { prisma } from "@/lib/prisma";
import { StoryCard } from "@/components/StoryCard";
import { AlertCircle, BookmarkX } from "lucide-react";

import { PaginationControls } from "@/components/PaginationControls";

export default async function BookmarkList({ query, page = 1 }: { query: string, page: number }) {
  try {
    const limit = 30;
    const bookmarks = await prisma.bookmark.findMany({
      where: query ? {
        title: { contains: query, mode: 'insensitive' }
      } : undefined,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit + 1, // Fetch one extra to check if there are more items
    });

    const hasMore = bookmarks.length > limit;
    const displayBookmarks = bookmarks.slice(0, limit);

    if (bookmarks.length === 0 && page === 1) {
      return (
        <div className="flex flex-col items-center justify-center py-20 bg-muted/20 border border-dashed rounded-lg">
          <BookmarkX className="w-12 h-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-foreground">No bookmarks found</h3>
          <p className="text-muted-foreground mt-1 max-w-sm text-center">
            {query 
              ? `We couldn't find any saved stories matching "${query}".` 
              : "You haven't saved any stories yet. Explore the feed to bookmark your favorites!"}
          </p>
        </div>
      );
    }

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayBookmarks.map((bookmark) => (
            <StoryCard 
              key={bookmark.id} 
              story={{ 
                id: bookmark.storyId, 
                title: bookmark.title, 
                url: bookmark.url, 
                by: bookmark.author,
                score: bookmark.score,
                time: bookmark.time,
                descendants: bookmark.descendants
              }} 
              initialBookmarked={true} 
            />
          ))}
        </div>
        <PaginationControls 
          page={page} 
          baseUrl="/bookmarks" 
          queryParams={{ q: query }} 
          hasMore={hasMore} 
        />
      </>
    );
  } catch (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-destructive bg-destructive/10 rounded-lg p-6">
        <AlertCircle className="w-8 h-8 mb-4 opacity-80" />
        <h3 className="text-lg font-semibold">Failed to load bookmarks</h3>
        <p className="text-sm opacity-80 mt-2">There was a problem accessing your saved stories. Please try again.</p>
      </div>
    );
  }
}
