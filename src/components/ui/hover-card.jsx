"use client";

import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import { cn } from "@/lib/utils";

export const HoverCard = (props) => (
  <PreviewCardPrimitive.Root data-slot="hover-card" {...props} />
);

export const HoverCardTrigger = (props) => (
  <PreviewCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
);

export const HoverCardContent = (
  props
) => {
  const {
    className,
    side = "bottom",
    sideOffset = 4,
    align = "center",
    alignOffset = 0,
    ...rest
  } = props;

  return (
    <PreviewCardPrimitive.Portal data-slot="hover-card-portal">
      <PreviewCardPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        className="isolate z-50"
        side={side}
        sideOffset={sideOffset}
      >
        <PreviewCardPrimitive.Popup
          className={cn(
            "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground w-64 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-end-2 data-[side=inline-end]:slide-in-from-start-2 z-50 max-w-[min(18rem,calc(100vw-2rem))] origin-(--transform-origin) outline-hidden",
            className
          )}
          data-slot="hover-card-content"
          {...rest}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  );
};
