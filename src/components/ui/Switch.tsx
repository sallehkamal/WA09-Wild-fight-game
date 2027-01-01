import * as Primitive from "@radix-ui/react-switch";
import type { ComponentProps } from "react";
export function Switch(props: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      data-slot="switch"
      className="peer shrink-0 h-6 w-11 cursor-pointer rounded-full bg-zinc-600 data-[state=checked]:bg-amber-400"
      {...props}
    >
      <Primitive.Thumb className="block size-5 rounded-full bg-white translate-x-0.5 data-[state=checked]:translate-x-[22px] transition-transform" />
    </Primitive.Root>
  );
}
