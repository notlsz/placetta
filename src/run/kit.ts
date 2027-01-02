/* What a store needs on its walls. Mostly what it has already: every one of these says what it does, what it can be, and how it
   stands today, and "by hand" means somebody types the number until the thing can say it itself. Pure. */
import { B, type Bi } from "../bi";
export type Stand = "now" | "hand" | "later";
export const STAND: Record<Stand, Bi> = { now: B("Works today", "今天就能用"), hand: B("By hand today", "目前手动输入"), later: B("Not yet", "还没有") };
export type Thing = { id: string; pic: string; name: Bi; does: Bi; is: Bi; stand: Stand; /** what the usual answer costs, and where that was read on 2026-12-31 */ price?: Bi; from?: string };
export const THINGS: Thing[] = [
  { id: "eye", pic: "run/eye", name: B("An old phone over the door", "门上方的一部旧手机"), does: B("Counts who walks in, hour by hour. Beside your till, that says how many left with nothing.", "按小时数有多少人进来。和收银一对，就知道多少人空手走了。"), is: B("Any phone with a camera and a charger.", "任何带摄像头和充电器的手机。"), price: B("Counters made for this cost $299 to $650 each", "专用的客流计数器每个 299 到 650 美元"), from: "https://v-count.com/vs-foot-fall-cam/", stand: "now" },
  { id: "pad", pic: "run/wallpad", name: B("A tablet by the oven", "烤炉旁的平板"), does: B("Says what to bake next, and how many trays.", "告诉您接下来烤什么、烤几盘。"), is: B("Any tablet with a browser. Nothing to install.", "任何能上网的平板，不用安装。"), stand: "now" },
  { id: "till", pic: "3d/invoice", name: B("The till you have", "现有的收银系统"), does: B("Says what sold, and at what hour, so tomorrow learns from today.", "告诉它卖了什么、几点卖的，明天就能从今天学。"), is: B("Square and Toast connect. Any other one's file can be dropped in.", "Square 和 Toast 可以直接连接，其他系统拖入导出文件即可。"), stand: "now" },
  { id: "probe", pic: "run/probe", name: B("A thermometer", "一支温度计"), does: B("The fridge at opening, the soup at noon. Kept for the inspector.", "开门时的冰箱、中午的汤。检查员来了随时可查。"), is: B("The probe in your kitchen. Somebody reads it and taps the number.", "厨房里那支就行。有人看一眼，点一下数字。"), stand: "hand" },
  { id: "scale", pic: "run/scalepan", name: B("A scale under the bin", "垃圾桶下的一台秤"), does: B("What is thrown away, by weight, at closing.", "打烊时扔掉了多少，按重量算。"), is: B("A kitchen scale and the same tap. One that reports by itself comes later.", "一台厨房秤，同样点一下。会自己上报的以后再接。"), stand: "hand" },
  { id: "walk", pic: "3d/siren", name: B("A sensor in the walk-in", "冷库里的传感器"), does: B("Wakes somebody up at 3 AM before the cream is lost.", "凌晨三点叫醒人，赶在奶油坏掉之前。"), is: B("We haven't picked one. If you have one already, tell us which.", "还没选定型号。您如果已经有，请告诉我们是哪一款。"), stand: "later" },
];
