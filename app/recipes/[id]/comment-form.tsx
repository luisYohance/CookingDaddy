"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type CommentFormProps = {
  action: (formData: FormData) => void | Promise<void>;
};

export function CommentForm({ action }: CommentFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  async function handleAction(formData: FormData) {
    await action(formData);
    formRef.current?.reset();
  }

  return (
    <form ref={formRef} action={handleAction} className="flex flex-col gap-2">
      <Textarea
        name="content"
        placeholder="Share a tip, a tweak, or how it turned out…"
        required
        minLength={1}
        maxLength={2000}
        className="border-foreground border-1"
      />
      <Button type="submit" className="w-fit">
        Post comment
      </Button>
    </form>
  );
}
