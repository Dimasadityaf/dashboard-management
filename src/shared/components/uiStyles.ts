export const focusRingClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary";

export const pillButtonClass = `inline-flex h-8 shrink-0 items-center justify-center rounded-full border-[1.2px] border-fg-primary px-3 text-[13px] font-semibold text-fg-primary transition-colors hover:bg-accent-primary hover:text-white ${focusRingClass}`;

export const textLinkClass = `inline-flex shrink-0 items-center gap-1 rounded-lg text-[13px] underline-offset-4 hover:underline ${focusRingClass}`;

export const circleButtonClass = `relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${focusRingClass}`;

export const popoverClass =
  "absolute right-0 top-full z-30 mt-2 max-w-[calc(100vw-2rem)] overflow-hidden rounded-[20px] bg-bg-surface p-2 shadow-xl";

export const popoverItemClass =
  "block rounded-xl px-3 py-2 text-[13px] hover:bg-bg-elevated focus-visible:bg-bg-elevated focus-visible:outline-none";

export const checkboxClass = "checkbox";
