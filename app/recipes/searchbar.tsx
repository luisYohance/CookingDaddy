// app/recipes/SearchBar.tsx
"use client";

import { Input } from "@/components/ui/input";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";

export default function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get("q") ?? "");
  const [isPending, startTransition] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = e.target.value;
    setValue(newValue);

    const params = new URLSearchParams(searchParams);
    if (newValue) {
      params.set("q", newValue);
    } else {
      params.delete("q");
    }

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <Input
      className="inline-block border-1 border-foreground bg-foreground/10"
      placeholder="Search for new recipes"
      id="searchBar"
      value={value}
      onChange={handleChange}
    />
  );
}
