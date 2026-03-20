import { fetchTopStories } from "@/services/hn.service";
import { StoryCard } from "@/components/StoryCard";
import { AlertCircle } from "lucide-react";

export default async function StoryFeed({ page = 1, fetchType = 'topstories' }: { page: number, fetchType: string }) {
  try {
    const stories = await fetchTopStories(page, 30, fetchType);

    if (stories.length === 0) {
      return <div className="text-center py-12 text-muted-foreground">No stories available.</div>;
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stories.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </div>
    );
  } catch (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-destructive bg-destructive/10 rounded-lg p-6">
        <AlertCircle className="w-8 h-8 mb-4 opacity-80" />
        <h3 className="text-lg font-semibold">Failed to load stories</h3>
        <p className="text-sm opacity-80 mt-2">There was a problem contacting the Hacker News API. Please try again later.</p>
      </div>
    );
  }
}
