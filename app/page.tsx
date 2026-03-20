import { Suspense } from "react";
import Link from "next/link";
import StoryFeed from "@/components/StoryFeed";
import { StoryFeedSkeleton } from "@/components/StoryFeedSkeleton";
import { PaginationControls } from "@/components/PaginationControls";

export const dynamic = 'force-dynamic';
export const revalidate = 60; // Revalidate every minute

export default async function Home({ searchParams }: { searchParams: Promise<{ type?: string, page?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const type = resolvedSearchParams.type || 'topstories';
  const page = parseInt(resolvedSearchParams.page || '1', 10);
  
  // Ensure users pass valid types
  const validTypes = ['topstories', 'newstories', 'beststories'];
  const fetchType = validTypes.includes(type) ? type : 'topstories';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hacker News</h1>
          <p className="text-muted-foreground mt-1">Discover the latest tech news and discussions.</p>
        </div>
      </div>

      <div className="w-full">
        <div className="grid w-full grid-cols-3 max-w-md bg-muted p-1 rounded-lg text-sm font-medium mb-6">
          <Link 
            href="/?type=topstories" 
            className={`flex items-center justify-center rounded-md px-3 py-1.5 transition-all ${fetchType === 'topstories' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/50 hover:text-foreground'}`}
            scroll={false}
          >
            Top
          </Link>
          <Link 
            href="/?type=newstories" 
            className={`flex items-center justify-center rounded-md px-3 py-1.5 transition-all ${fetchType === 'newstories' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/50 hover:text-foreground'}`}
            scroll={false}
          >
            New
          </Link>
          <Link 
            href="/?type=beststories" 
            className={`flex items-center justify-center rounded-md px-3 py-1.5 transition-all ${fetchType === 'beststories' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/50 hover:text-foreground'}`}
            scroll={false}
          >
            Best
          </Link>
        </div>
        
        <div className="w-full">
          {/* Key forces Suspense boundary to reset when page or type changes */}
          <Suspense key={`${fetchType}-${page}`} fallback={<StoryFeedSkeleton />}>
            <StoryFeed page={page} fetchType={fetchType} />
          </Suspense>
          
          <PaginationControls 
            page={page} 
            baseUrl="/" 
            queryParams={{ type: fetchType }} 
            hasMore={true} // Hardcoded hasMore to true for simplicity on standard feed since the API has ~500 items
          />
        </div>
      </div>
    </div>
  );
}
