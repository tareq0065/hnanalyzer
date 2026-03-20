import { Clock, User } from "lucide-react";

export function CommentTree({ comment }: { comment: any }) {
  if (!comment || comment.deleted || comment.dead || !comment.text) return null;

  return (
    <div className="pl-4 border-l-2 border-muted/50 mt-4 first:mt-2">
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
        <User className="w-3 h-3" />
        <span className="font-medium text-foreground/80">{comment.by}</span>
        <span>•</span>
        <Clock className="w-3 h-3" />
        <span>
            {comment.time ? new Date((comment.time.toString().length > 10 ? comment.time : comment.time * 1000)).toLocaleDateString() : 'Unknown'}
        </span>
      </div>
      <div 
        className="text-sm prose prose-sm dark:prose-invert prose-a:text-primary max-w-none break-words" 
        dangerouslySetInnerHTML={{ __html: comment.text }}
      />
      
      {comment.kidsData && comment.kidsData.length > 0 && (
        <div className="mt-2 text-muted-foreground ml-2">
          {comment.kidsData.map((kid: any) => (
            <CommentTree key={kid.id} comment={kid} />
          ))}
        </div>
      )}
    </div>
  );
}
