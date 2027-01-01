import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "./Button";
export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export function DialogContent({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm" />
      <Primitive.Content className="panel modal" data-slot="dialog-content">
        <Primitive.Title className="display text-4xl">{title}</Primitive.Title>
        <Primitive.Description className="text-sm text-zinc-300 mb-4">
          {description}
        </Primitive.Description>
        {children}
        <Primitive.Close asChild>
          <Button
            aria-label="Close"
            variant="icon"
            className="absolute top-4 right-4"
          >
            <X />
          </Button>
        </Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  );
}
