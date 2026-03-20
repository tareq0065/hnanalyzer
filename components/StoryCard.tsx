"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { MessageSquare, ThumbsUp, Clock, User, BookmarkPlus, BookmarkMinus } from "lucide-react";

interface StoryCardProps {
  story: any;
  initialBookmarked?: boolean;
}

export function StoryCard({ story, initialBookmarked = false }: StoryCardProps) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check initial status if not explicitly passed
    if (initialBookmarked === undefined && story?.id) {
      fetch(`/api/bookmarks/${story.id}/check`)
        .then(res => res.json())
        .then(data => setBookmarked(data.bookmarked))
        .catch(console.error);
    }
  }, [story?.id, initialBookmarked]);

  if (!story || typeof story !== 'object') return null;

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    
    try {
      if (bookmarked) {
        await fetch(`/api/bookmarks/${story.id}`, { method: 'DELETE' });
        setBookmarked(false);
        router.refresh();
      } else {
        await fetch('/api/bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            storyId: story.id,
            title: story.title,
            author: story.by || story.author || 'unknown',
            score: story.score || 0,
            time: story.time || Math.floor(Date.now() / 1000),
            url: story.url,
            descendants: story.descendants || 0
          }),
        });
        setBookmarked(true);
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to toggle bookmark", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card 
      className="hover:border-primary/50 hover:bg-muted/30 hover:scale-[1.02] transition-all duration-200 h-full flex flex-col cursor-pointer bg-card"
      onClick={() => router.push(`/story/${story.id}`)}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start gap-4">
          <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">
            {story.title}
          </CardTitle>
        </div>
        {story.url && (
          <span
            className="text-xs text-muted-foreground mt-1 inline-block truncate max-w-[80%]"
          >
            {new URL(story.url).hostname}
          </span>
        )}
      </CardHeader>
      <CardContent className="pb-2 flex-grow">
        <div className="flex flex-wrap text-xs text-muted-foreground gap-3">
          <span className="flex items-center gap-1 font-medium text-orange-500">
            <ThumbsUp className="w-3 h-3" /> {story.score} pts
          </span>
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" /> {story.by || story.author}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> 
            {story.time ? new Date((story.time.toString().length > 10 ? story.time : story.time * 1000)).toLocaleDateString() : 'Unknown'}
          </span>
        </div>
      </CardContent>
      <CardFooter className="pt-2 flex justify-between items-center text-sm border-t mt-2">
        <Badge variant="secondary" className="flex items-center gap-1 font-normal opacity-80 hover:opacity-100">
          <MessageSquare className="w-3 h-3" />
          {story.descendants || 0} comments
        </Badge>
        
        <button 
          type="button" 
          onClick={handleBookmark}
          disabled={loading}
          className={`p-2 rounded-full transition-colors focus:outline-none ${bookmarked ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
          title={bookmarked ? "Remove bookmark" : "Bookmark story"}
        >
          {bookmarked ? (
            <BookmarkMinus className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} />
          ) : (
            <BookmarkPlus className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} />
          )}
        </button>
      </CardFooter>
    </Card>
  );
}
