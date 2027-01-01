import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 cursor-pointer transition disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-amber-300",
  {
    variants: {
      variant: {
        default: "action",
        outline: "outline-btn",
        ghost: "hover:text-amber-300",
        icon: "icon-btn",
        plain: "",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  variant = "default",
  className,
  asChild = false,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type="button"
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, className }))}
      {...props}
    />
  );
}
