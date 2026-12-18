import type { Bi } from "./bi";

/* What was built because someone asked (src/feedback.ts). One line per ask that shipped: its key, the day, and what
   changed in words the person who asked can check. The autonomy builder adds a line when it ships an item from the
   list (docs/AUTONOMY.md, "What owners asked for"); the line travels with the release, and everyone who sent that ask
   sees it as Shipped. Never a customer's words or name here: this file is public. */
export const SHIPPED: { key: string; on: string; note: Bi }[] = [];
