/* The kinds of visa a person can ask for, in the order most people do. A route's own `kind` (src/visas/routes.ts) says
   which it is; `visaTypeOf` is the one place that reads it. */
import type { VisaRoute } from "../visas/routes";
export const VISA_TYPES = [
  { id: "visit", en: "Visit: tourism, family or meetings", zh: "短期访问：旅游、探亲或商务" },
  { id: "work", en: "Work for an employer there", zh: "受雇工作" },
  { id: "study", en: "Study", zh: "留学" },
  { id: "family", en: "Join a spouse or family", zh: "家庭团聚" },
  { id: "business", en: "Start or invest in a business", zh: "创业或投资" },
  { id: "remote", en: "Live there and work remotely", zh: "数字游民（远程工作）" },
  { id: "transit", en: "Pass through", zh: "过境" },
] as const;
export type VisaTypeId = (typeof VISA_TYPES)[number]["id"];
export const visaTypeOf = (v: Pick<VisaRoute, "kind">): VisaTypeId => (v.kind === "visit" ? "visit" : v.kind === "treaty" ? "business" : "work");
