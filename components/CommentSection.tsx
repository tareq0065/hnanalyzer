import { fetchCommentTree } from "@/services/hn.service";
import { CommentTree } from "@/components/CommentTree";

export default async function CommentSection({ storyId }: { storyId: number }) {
  const tree = await fetchCommentTree(storyId, 3); // Depth of 3 to restrict load

  if (!tree.kidsData || tree.kidsData.length === 0) {
    return <p className="text-muted-foreground text-center py-10">No comments yet.</p>;
  }

  return (
    <div className="space-y-6 bg-card rounded-xl border p-4 sm:p-6 shadow-sm">
      {tree.kidsData.map((kid: any) => (
        <CommentTree key={kid.id} comment={kid} />
      ))}
    </div>
  );
}
