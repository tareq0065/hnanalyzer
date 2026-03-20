import { Skeleton } from "@/components/ui/skeleton";

export function CommentSectionSkeleton() {
  return (
    <div className="space-y-6 bg-card rounded-xl border p-4 sm:p-6 shadow-sm">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="pl-4 border-l-2 border-muted/50 mt-4 first:mt-2">
          <div className="flex items-center gap-2 mb-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-[90%]" />
            <Skeleton className="h-4 w-[80%]" />
            <Skeleton className="h-4 w-[40%]" />
          </div>
        </div>
      ))}
    </div>
  );
}
