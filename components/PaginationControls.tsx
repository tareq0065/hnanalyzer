import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  page: number;
  baseUrl: string;
  queryParams?: Record<string, string>;
  hasMore?: boolean;
}

export function PaginationControls({ page, baseUrl, queryParams = {}, hasMore = true }: PaginationControlsProps) {
  const getHref = (pageNum: number) => {
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, val]) => {
      if (val) params.set(key, val);
    });
    params.set('page', pageNum.toString());
    return `${baseUrl}?${params.toString()}`;
  };

  return (
    <div className="flex justify-center items-center gap-4 mt-8 pt-4 border-t">
      <Link href={getHref(Math.max(1, page - 1))} 
            className={page <= 1 ? "pointer-events-none opacity-50" : ""}
            scroll={false}>
        <Button variant="outline" size="sm" className="flex items-center gap-1" disabled={page <= 1}>
          <ChevronLeft className="w-4 h-4" /> Previous
        </Button>
      </Link>
      
      <span className="text-sm font-medium text-muted-foreground">Page {page}</span>
      
      <Link href={getHref(page + 1)} 
            className={!hasMore ? "pointer-events-none opacity-50" : ""}
            scroll={false}>
        <Button variant="outline" size="sm" className="flex items-center gap-1" disabled={!hasMore}>
          Next <ChevronRight className="w-4 h-4" />
        </Button>
      </Link>
    </div>
  );
}
