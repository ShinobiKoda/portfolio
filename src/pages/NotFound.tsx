import { Link } from "react-router-dom";
import { Column, PageHeader } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <Column className="flex h-[calc(100svh-4rem)] flex-col justify-center pb-24">
      <PageHeader label="404" title="Lost in the snow.">
        This page doesn't exist or has been moved.
      </PageHeader>
      <Link
        to="/"
        className="animate-rise group mt-8 inline-flex w-fit items-center gap-1 font-mono text-[13px] text-fg"
        style={{ animationDelay: "0.18s" }}
      >
        back home
        <span className="text-accent transition-transform group-hover:translate-x-0.5">→</span>
      </Link>
    </Column>
  );
}
