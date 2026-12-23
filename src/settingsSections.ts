/* Settings categories, Anthropic style: a few clear groups in the sidebar, one shown at a time (src/Settings.tsx). Each
   item is a section's Group id, scrolled to as #set-<item>; Odelia's places in the app point at them (src/appPlaces.ts). */
import { B, type Bi } from "./model";

export const SETTINGS_CATS: { id: string; label: Bi; items: string[] }[] = [
  { id: "general", label: B("General", "通用"), items: ["account", "appearance", "language"] },
  { id: "facts", label: B("Business facts", "企业资料"), items: ["facts", "house", "entities"] },
  { id: "team", label: B("Team", "团队"), items: ["team", "hq", "partner"] },
  { id: "odelia", label: B("Odelia", "Odelia"), items: ["agent", "autonomy", "brules", "phone", "network", "approvals", "memory", "agentmemory", "skills"] },
  { id: "connections", label: B("Connections", "连接"), items: ["integrations", "assistants", "logins"] },
  { id: "billing", label: B("Billing", "账单"), items: ["billing", "contract", "modules", "filingcap", "spending", "wallet", "bank"] },
  { id: "security", label: B("Security", "安全"), items: ["security", "sso", "scim", "pin"] },
  { id: "privacy", label: B("Privacy and data", "隐私与数据"), items: ["recording", "data"] },
  { id: "activity", label: B("Activity", "活动记录"), items: ["activity"] },
  { id: "improve", label: B("Improve Odelia", "改进 Odelia"), items: ["improve"] },
  { id: "help", label: B("Help and legal", "帮助与法律"), items: ["help", "legal"] },
];
/** Every section Settings shows, by its Group id. */
export const SETTINGS_SECTIONS: string[] = SETTINGS_CATS.flatMap(c => c.items);
