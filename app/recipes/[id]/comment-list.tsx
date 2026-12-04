import { Button } from "@/components/ui/button";

export type CommentWithAuthor = {
  id: string;
  content: string;
  createdAt: Date;
  authorId: string;
  author: { id: string; name: string | null; email: string | null } | null;
};

type CommentListProps = {
  comments: CommentWithAuthor[];
  currentUserId: string | null;
  onDelete: (formData: FormData) => void | Promise<void>;
};

export function CommentList({
  comments,
  currentUserId,
  onDelete,
}: CommentListProps) {
  if (comments.length === 0) {
    return (
      <p className="text-sm text-foreground/60">
        No comments yet. Be the first to share your thoughts!
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {comments.map((comment) => (
        <li
          key={comment.id}
          className="flex flex-col gap-1 rounded-md border border-foreground/10 bg-foreground/5 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">
              {comment.author?.name ?? comment.author?.email ?? "Unknown"}
            </span>

            <div className="flex items-center gap-2">
              <time className="text-xs text-foreground/50">
                {comment.createdAt.toLocaleDateString()}
              </time>

              {currentUserId === comment.authorId && (
                <form action={onDelete}>
                  <input type="hidden" name="commentId" value={comment.id} />
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    aria-label="Delete comment"
                  >
                    ✕
                  </Button>
                </form>
              )}
            </div>
          </div>

          <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
        </li>
      ))}
    </ul>
  );
}
