/**
 * Fair play. She plays alone, against the computer, or with friends who know it is her. She does not play matches against
 * strangers for you, ranked or not, and she does not raise your rank. The people on the other side came to meet a person,
 * and the makers of these games take accounts away for it. For those games she is your coach instead.
 */
const ONLINE = [
  ['League of Legends', /league.?of.?legends|\blol\b.?(ranked|client)|英雄联盟|英雄聯盟|リーグ・?オブ・?レジェンド|리그.?오브.?레전드/i], ['Teamfight Tactics', /teamfight.?tactics|\btft\b|云顶之弈/i], ['VALORANT', /valorant|无畏契约|特戰英豪|발로란트/i], ['Counter-Strike', /counter.?strike|\bcs.?2\b|\bcs:?go\b/i], ['Dota 2', /\bdota\b/i], ['Overwatch', /overwatch|守望先锋|鬥陣特攻/i], ['Apex Legends', /apex.?legends/i], ['Fortnite', /fortnite/i], ['PUBG', /\bpubg\b|battlegrounds|和平精英/i], ['Rainbow Six Siege', /rainbow.?six|\br6\b/i], ['Call of Duty', /call.?of.?duty|warzone/i], ['Rocket League', /rocket.?league(?!.?2d)/i],
  ['Brawl Stars', /brawl.?stars|荒野乱斗/i], ['Clash Royale', /clash.?royale|皇室战争/i], ['Clash of Clans', /clash.?of.?clans|部落冲突/i], ['Mobile Legends', /mobile.?legends/i], ['Honor of Kings', /honor.?of.?kings|王者荣耀/i], ['Among Us', /among.?us/i], ['World of Warcraft', /world.?of.?warcraft|\bwow\b|魔兽世界/i], ['GTA Online', /gta.?(online|v.?online)/i], ['Hearthstone', /hearthstone|炉石传说/i], ['Street Fighter', /street.?fighter.?6/i], ['Tekken', /tekken.?8/i], ['EA Sports FC', /ea.?sports.?fc/i], ['Marvel Rivals', /marvel.?rivals/i], ['Chess', /chess\.com|lichess/i],
], RANK = /\b(ranked|rank.?up|elo|mmr|ladder|boost(ing)?|climb|matchmak\w*|smurf|ranglist\w*|classement|clasificator\w*|classificat\w*|ranqueada)\b|排位|上分|代练|代打|ランクマ|ランク戦|代行|랭크|대리/i, ALONE = /\b(bots?|practice|training|custom|tutorial|co.?op.?vs|against the computer|vs\.?.?(ai|computer|cpu)|single.?player|campaign|story|arcade|offline|friends?)\b|人机|训练|练习|自定义|单机|トレーニング|練習|연습|사용자.?설정/i;
export const online = (...words) => ONLINE.find(([, is]) => words.some(w => is.test(String(w ?? ''))))?.[0] ?? null;
/**
 * @param o.goal what she is asked to do. @param o.where the names of the window, the page and the app
 * @param o.against who is on the other side, as the person said: computer, friends or nobody
 */
export function fair({ goal = '', where = [], against } = {}) {
  const game = online(goal, ...where), rank = RANK.test(goal), coach = 'Offer to be their coach instead: they send the recording of a match, and the coach tool finds the moments that decided it.';
  if (rank && (game || !ALONE.test(goal))) return { ok: false, game, text: `That would be playing a ranked match for them, or raising their rank. You do not do that: the people on the other side came to play a person, and accounts are banned for it. Say so in one sentence. ${coach}` };
  if (!game || ['computer', 'friends', 'nobody'].includes(against)) return { ok: true, game }; if (against) return { ok: false, game, text: `You do not play ${game} against strangers for them. Say so in one sentence. ${coach}` };
  return { ok: false, game, ask: true, text: `${game} is played against other people. Before you touch it, ask the person who is on the other side: the computer, or friends who know that you are playing. Then call play again with against. If it is a match against strangers, you do not play it. ${coach}` };
}
