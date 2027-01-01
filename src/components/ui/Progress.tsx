import * as Primitive from "@radix-ui/react-progress";
export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <Primitive.Root
      data-slot="progress"
      className="relative h-2 w-full overflow-hidden rounded-full bg-white/15"
      value={value}
      aria-label={label}
    >
      <Primitive.Indicator
        className="h-full w-full transition-transform"
        style={{
          background: "var(--bar,#ffba33)",
          transform: "translateX(-" + (100 - value) + "%)",
        }}
      />
    </Primitive.Root>
  );
}
