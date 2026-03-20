import { fetchItem } from "@/services/hn.service";
import { StoryCard } from "@/components/StoryCard";
import { AISummaryCard } from "@/components/AISummaryCard";
import CommentSection from "@/components/CommentSection";
import { CommentSectionSkeleton } from "@/components/CommentSectionSkeleton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const storyId = parseInt(resolvedParams.id);
  
  // Only fetch the top-level story metadata first for instant rendering
  let story = null;
  try {
    story = await fetchItem(storyId);
  } catch (error) {
     console.error("Failed to load root story", error);
  }

  if (!story || story.error) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 text-center py-20">
        <h2 className="text-2xl font-bold">Story not found.</h2>
        <Link href="/">
          <Button variant="outline" className="mt-4">Back to Feed</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/">
        <Button variant="ghost" size="sm" className="mb-2 -ml-3 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Feed
        </Button>
      </Link>
      
      {/* Reusing StoryCard as a Hero element for the detail page */}
      <StoryCard story={story} />

      {/* AI Summary Section */}
      <section className="py-2">
        <AISummaryCard storyId={storyId} />
      </section>

      {/* Discussion Thread */}
      <section className="mt-8">
        <h2 className="text-xl font-bold mb-6 pb-2 border-b">Discussion</h2>
        
        <Suspense fallback={<CommentSectionSkeleton />}>
          <CommentSection storyId={storyId} />
        </Suspense>
      </section>
    </div>
  );
}
