"use client";
import { Button } from "@/components/ui/Button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>Game interrupted</h1>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
