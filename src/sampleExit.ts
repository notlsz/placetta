/** The way out of the sample workspace (Dec 9, the QA report: /app/sample kept the whole tab in the demo, and the
 *  sample's "Create an account" line had no button). The sample is held for the tab's session under SAMPLE_KEY
 *  (src/main.tsx); leaving clears it and opens the signed-in app, whose first screen is sign in or create an account.
 *  Where no backend is configured (the shareable preview) the app is the sample, so there is no way out to offer. */
import { cloudConfigured } from "./cloud/api";

export const SAMPLE_KEY = "placetta-sample";
export const canLeaveSample = cloudConfigured;
export function leaveSample(): void {
  try { sessionStorage.removeItem(SAMPLE_KEY); } catch { /* storage off: the next load reads the path alone */ }
  location.assign("/app/");
}
