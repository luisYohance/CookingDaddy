import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
export type CommentWithAuthor = {
  id: string;
  content: string;
  createdAt: Date;
  authorId: string;
  author: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  } | null;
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
            <div className="flex flex-start gap-2 items-center">
              <Avatar>
                <AvatarImage
                  src={comment.author?.image ?? undefined}
                  alt={comment.author?.name ?? undefined}
                />
                <AvatarFallback>
                  {comment.author?.name?.slice(0, 2).toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-semibold">
                {comment.author?.name ?? comment.author?.email ?? "Unknown"}
              </span>
            </div>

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
