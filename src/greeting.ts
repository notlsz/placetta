/** "Good evening, Mei." by the clock where they are, with their name when it's known. */
export const greeting = (name: string | undefined, zh: boolean): string => {
  const hr = new Date().getHours(), said = (name ?? "").trim().split(/\s+/)[0], first = said.charAt(0).toUpperCase() + said.slice(1);
  return zh ? `${hr < 12 ? "早上好" : hr < 18 ? "下午好" : "晚上好"}${first ? `，${first}` : ""}。` : `${hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening"}${first ? `, ${first}` : ""}.`;
};
