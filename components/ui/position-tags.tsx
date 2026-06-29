import { DesiredPosition } from "@/lib/players/positions";

type PositionTagsProps = {
  positions: DesiredPosition[];
  className?: string;
  variant?: "default" | "inverted";
};

export function PositionTags({
  positions,
  className = "",
  variant = "default",
}: PositionTagsProps) {
  if (positions.length === 0) {
    return null;
  }

  const tagClassName =
    variant === "inverted"
      ? "bg-background/15 text-background"
      : "bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300";

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {positions.map((item) => (
        <span
          key={`${item.sport}-${item.position}`}
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${tagClassName}`}
        >
          {item.position}
        </span>
      ))}
    </div>
  );
}
