import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isFirstRun } from "./firstRun.ts";
import { createPortal } from "react-dom";
import { VoiceBeam, useMicrophone } from "voice-glow";
import { useApp } from "./ctx";
import { unlockAudio, useNarrow, useSimulatedVoice, useSpeechToText, type Speaker } from "./hooks";
import { B, LIVE_SUGGESTIONS, SUGGESTIONS, type Bi } from "./model";
import { I } from "./ui";
import { suggestions } from "./smart";
import { daysFromNow } from "./time";
import { BorderBeam } from "border-beam";
import { AgentBot } from "./Bot";
import { taskVerb } from "./tasks";
import { useSlash } from "./SlashMenu";
import { applyFixes, autoLang, cleanSpeech, dictationRoute, dictationWords, fixHints, fixWords, hantFor, hearsHere, inScript, learnWords, NO_EARS, readFixes, snapWords, typedTerms, readVoiceLang, recognizerTag, recordClip, saveVoiceLang, toWav16k, wantsWav, type Ears, type VoiceLang } from "./speech";
import { hantOn } from "./hant";
import { hantNow, hantWithin, loadHantText } from "./hantText";
import { VoiceLangPicker } from "./VoiceLang";
import { saidApprove } from "./voiceApprove";
import { saidUndo, undoByName } from "./voiceUndo";
import { PREVIEW, polishSpeech, transcribe, voiceEar } from "./cloud/api";
import { checkEar, earSupported, hearOnDevice, useEar, warmEar } from "./ear";
import { earModelFor, senseLang } from "./ear/models";
import { capturePhrases, joinPhrases, type LiveClip } from "./ear/capture";
import { EarOffer } from "./EarOffer";
import { TalkButton } from "./Talk";

const BEAM = ["#7399C6", "#9DB8DA", "#5F88BA", "#B9CFE8", "#8FAED3", "#C9D8EC", "#A7BFE0"];
const BAND = { core: "#FFFFFF", above: "#8FAED3", mid: "#C9D8EC", below: "#B9CFE8" };
/* The pill's own corners: 999 for the floating dock, 24 in the agent panel (styles.css .composer, .panel .composer).
   Passed to both beams so neither has to guess from its first child. */
const RADIUS = { dock: 24, panel: 24 };
/* A soft beam that always rides the pill's edge, in Placetta's blue. On a light page border-beam draws its stroke and bloom
   as a grey sweep with its palette ("ice", a cyan) tinted over it, so the stroke and bloom are redrawn here in the BEAM
   blues, and the inner glow keeps ice turned 20° and about half as saturated, which lands it at hue 208, between #A4C8E1 and #7399C6. */
const EDGE_CSS = `
[data-beam="{id}"][data-active]::after, [data-beam="{id}"][data-fading]::after {
  background: conic-gradient(from var(--beam-angle-{id}), transparent 0%, transparent 52%, rgba(185, 207, 232, .35) 57%, rgba(143, 174, 211, .75) 62%,
    #5F88BA 66.5%, #7399C6 69%, rgba(157, 184, 218, .6) 73%, rgba(201, 216, 236, .2) 77%, transparent 80%, transparent 100%);
  opacity: calc(var(--beam-opacity-{id}) * var(--beam-strength, 1));
}
[data-beam="{id}"][data-active]::before, [data-beam="{id}"][data-fading]::before {
  filter: hue-rotate(20deg) saturate(.55);
  box-shadow: inset 0 0 6px 1px rgba(115, 153, 198, .22);
}
[data-beam="{id}"] [data-beam-bloom] { display: none; }`;
/* no bloom: the soft glow it spread below the box read as a smudge in every review (panels 3 and 4); the stroke alone
   says she is working */

/** Close enough to count as the same question: most of the suggestion's words are already in something asked. */
const STOP = new Set(["the", "a", "an", "our", "my", "we", "is", "are", "to", "of", "for", "from", "what", "whats", "what's", "do", "does", "can", "you", "me", "and", "in", "on"]);
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff ]/g, " ").split(/\s+/).filter(w => w && !STOP.has(w));
const near = (asked: string, sugg: string) => {
  if (/[\u4e00-\u9fff]/.test(sugg)) { const a = new Set(asked), hit = [...sugg].filter(c => a.has(c)).length; return hit / sugg.length >= 0.6; }
  const a = new Set(words(asked)), s = words(sugg); return s.length > 0 && s.filter(w => a.has(w) || a.has(w.replace(/s$/, ""))).length / s.length >= 0.5;
};

const inFrame = (() => { try { return window.self !== window.top; } catch { return true; } })();
const micAllowedHere = () => {
  const d = document as unknown as { permissionsPolicy?: { allowsFeature(f: string): boolean }; featurePolicy?: { allowsFeature(f: string): boolean } };
  const p = d.permissionsPolicy ?? d.featurePolicy;
  try { return p ? p.allowsFeature("microphone") : true; } catch { return true; }
};

/**
 * The message box, wrapped in VoiceBeam: it glows with your voice, travels while the agent works and follows the
 * agent's voice when it reads a reply. "dock" floats at the bottom of the workspace (Muse); "panel" sits in the agent panel.
 * Voice mode lives here too, so there is only ever one microphone session.
 */
/** The first three things to try, for a workspace with little in it yet. The workspace's own suggestions come first
 *  when it has any (src/smart.ts); "Upload my lease" opens the file picker instead of asking. */
const STARTERS = [B("Map my permits", "梳理我的许可"), B("What's due this week", "本周有什么到期"), B("Upload my lease", "上传我的租约")];
const isUploadChip = (s: Bi) => s.en === STARTERS[2].en;

export function Composer({ variant, tts, asked, showLive = true, starters = false, lastReply = "" }: { variant: "dock" | "panel"; tts: Speaker; asked: string[]; showLive?: boolean; starters?: boolean; lastReply?: string }) {
  const { t, b, lang, busy, live, ask, upload, stop, mode, ws, cloud, sideJobs = 0, go } = useApp();
  const [draft, setDraft] = useState("");
  // the box as it is now, for an edit that arrives after Done (endVoice): it replaces the words only if they're still last
  const draftNow = useRef(draft);
  draftNow.current = draft;

  const mic = useMicrophone();
  const sim = useSimulatedVoice();
  const [voice, setVoice] = useState<"off" | "mic" | "sim">("off");
  const [heard, setHeard] = useState("");
  const [note, setNote] = useState<"" | "simNote" | "deniedNote" | "noSttNote" | "frameNote" | "sttFailed" | "sttFailedBrowser" | "sttLimit" | "sttMic" | "sttWuu">("");
  // a voice note for the server to transcribe, where the browser has no speech recognition: recording, then turning to text
  const clip = useRef<ReturnType<typeof recordClip>>(null);
  const [noteState, setNoteState] = useState<"" | "rec" | "busy">("");
  const stt = useSpeechToText(useCallback((s: string) => setHeard(s), []), useCallback((code: string) => setNote(code === "wuu-mandarin" ? "sttWuu" : code === "language-not-supported" ? "sttMic" : code === "not-allowed" || code === "service-not-allowed" ? "deniedNote" : "noSttNote"), []));
  // when this take started, for the clip's length (the server's voice budget counts seconds)
  const began = useRef(0);
  /* Wispr Flow's way (src/speech.ts, supabase/functions/_shared/dictation.ts): the language heard (Auto hears Chinese and
     English mixed, and Cantonese), the business's own words for the ear and the editor, and an edit into what was meant
     before it lands in the box. In an account the clip goes to the server when the server can hear (Wispr Flow or
     Whisper switched on) and the language isn't one the browser hears as well live; otherwise the browser hears it,
     and what it heard is edited the same way. */
  const [vlang, setVlang] = useState<VoiceLang>(readVoiceLang);
  const server = !!cloud && !PREVIEW;
  // what the server hears each language with: a clip goes there only for a language it hears better than the browser
  // (src/speech.ts dictationRoute); once today's voice budget is spent, the browser hears for the rest of the visit
  const [ears, setEars] = useState<Ears>(NO_EARS);
  const [capped, setCapped] = useState(false);
  useEffect(() => { if (!server) return; let on = true; void voiceEar().then(e => { if (on) setEars(e); }); return () => { on = false; }; }, [server]);
  const earOf = (e: Ears, l: VoiceLang) => (capped ? null : e.ears[l] ?? null);
  /* the device ear (src/ear): SenseVoice, or Fun-ASR for Shanghainese, on this device once downloaded: free, and the
     audio never leaves it; it hears a phrase at a time while the next is spoken */
  const earModel = earModelFor(vlang), earNow = useEar(earModel);
  useEffect(() => { checkEar(earModel); }, [earModel]);
  const device = earSupported() && earNow.phase === "ready";
  // Auto is the language they write to Odelia in: English stays with the browser's live ear, Chinese goes to the device
  const spoken: VoiceLang = vlang === "auto" ? autoLang(asked, lang === "zh" ? "zh" : "en") : vlang;
  const routeNow = dictationRoute({ server, ear: earOf(ears, vlang), any: capped ? null : ears.any, lang: spoken, live: stt.supported, device });
  const viaServer = routeNow === "server";
  // the offer to download it, where it would hear this language better than what hears it now
  const wouldDevice = earSupported() && dictationRoute({ server, ear: earOf(ears, vlang), any: capped ? null : ears.any, lang: spoken, live: stt.supported, device: true }) === "device";
  const devTake = useRef<{ clip: LiveClip | null; texts: string[]; langs: string[]; jobs: Promise<unknown>[] } | null>(null);
  // what she wrote from the dictation, to learn the words they change before sending it (Wispr: "learns your words")
  const dictated = useRef<string | null>(null);
  const typer = useRef<number[]>([]);
  const clearTyper = () => { typer.current.forEach(clearTimeout); typer.current = []; };
  const listening = (voice === "mic" && (mic.state === "live" || noteState === "busy")) || voice === "sim";
  // the sample's scripted demo answers its own suggestions; a live agent gets tasks it does end to end
  // a live agent's come from the workspace as it is now: a store slipping, filings waiting, a permit about to lapse
  const open = useMemo(() => (mode === "demo" ? SUGGESTIONS : suggestions(ws, daysFromNow(0), LIVE_SUGGESTIONS)).filter(s => !asked.some(q => near(q, s.en) || near(q, s.zh))).slice(0, 2), [asked, mode, ws]);
  // the dock's starter chips: an empty or nearly empty workspace gets three, the workspace's own first, no two alike
  // nothing verified or uploaded yet: a brand-new workspace, or one whose permits are still the registry's instant plan
  // (the application filled at sign-up and waiting for approval, src/plan/prefill.ts, doesn't make it any less new)
  const firstWin = ws.firstPlan?.win;
  const nearlyEmpty = !ws.approvals.some(a => !(firstWin && a.app === firstWin)) && !ws.docs.length && (ws.apps.length < 3 || ws.apps.every(a => a.preview || a.id === firstWin));
  // the first win waiting for Approve is the one next step: on a phone the floating chips would cover it, so they wait
  const winWaiting = !!firstWin && ws.approvals.some(a => a.app === firstWin);
  const narrow = useNarrow(560);
  const chips = useMemo(() => {
    // the first run has its one action on Home already (src/FirstRun.tsx): floating chips would only cover it
    if (!starters || !nearlyEmpty || (winWaiting && narrow) || isFirstRun(ws)) return [] as Bi[];
    const out: Bi[] = [];
    for (const s of suggestions(ws, daysFromNow(0), STARTERS)) {
      if (asked.some(q => near(q, s.en) || near(q, s.zh)) || out.some(x => near(x.en, s.en) || near(s.en, x.en))) continue;
      out.push(s);
      if (out.length === 3) break;
    }
    return out;
  }, [starters, nearlyEmpty, ws, asked, winWaiting, narrow]);

  /* Done puts what was said, cleaned of um and uh, in the box to check before it goes (Wispr Flow, ChatGPT dictation);
     Send sends it as is; Cancel drops it. A voice note is transcribed on the server first. */
  const ta = useRef<HTMLTextAreaElement>(null);
  const place = useCallback((said: string, how: "edit" | "send") => {
    if (!said) return;
    if (how === "send") { ask(said, true); return; }
    setDraft(d => (d.trim() ? d.trim() + " " : "") + said);
    setTimeout(() => ta.current?.focus(), 0);
  }, [ask]);
  const endVoice = useCallback(async (how: "cancel" | "edit" | "send", text?: string) => {
    clearTyper(); sim.stop();
    const c = clip.current; clip.current = null;
    // the device ear's take: the last phrase heard, then every phrase's text in order
    const dt = devTake.current; devTake.current = null;
    let devText: string | null = null;
    if (dt?.clip) {
      if (how === "cancel" || text != null) dt.clip.cancel();
      else { setNoteState("busy"); await dt.clip.stop(); await Promise.all(dt.jobs); devText = joinPhrases(dt.texts); setNoteState(""); }
    }
    /* the script it lands in (speech.ts hantFor): Cantonese in Hong Kong's Traditional characters, any Chinese in
       Traditional for someone who reads the app in 繁; the device ear says which language each phrase was */
    const heardYue = dt ? dt.langs.filter(l => l === "yue").length * 2 > dt.langs.filter(Boolean).length : false;
    const to = how === "cancel" ? null : hantFor(heardYue ? "yue" : spoken, hantOn());
    const conv = to ? await hantWithin(to, 1500) : null;
    // the browser's take, whole: Done waits for its last phrase to settle (src/hooks.ts useSpeechToText)
    const fin = how === "cancel" || text != null ? (stt.cancel(), null) : await stt.stop();
    // the business's own words (and the names they've typed) put back where the browser heard them apart, before any
    // model sees it and whether or not one answers, also where they were heard as sound-alikes
    // (supabase/functions/_shared/wordsnap.ts snapWords)
    // and what this person corrected after dictating before, made again where it's heard again (learnFixes)
    const fixes = readFixes(), fix = (s: string) => applyFixes(s, fixes).text;
    const words = [...dictationWords(ws, typedTerms(asked)), ...fixWords(fixes)];
    // in the script chosen, the business's words and their corrections as they typed them
    const script = (s: string) => (conv && s ? fix(inScript(s, conv, words)) : s);
    const raw = text ?? fix(snapWords((devText ?? fin?.text) || heard, words).text), said = script(cleanSpeech(raw, lang === "zh" ? "zh" : "en")); setHeard("");
    const opts = { lang: vlang, words, before: draft, context: lastReply, fixes: fixHints(fixes) };
    if (c) {
      if (how === "cancel") { c.cancel(); mic.stop(); setNoteState(""); setVoice("off"); return; }
      setNoteState("busy");
      const blob = await c.stop(); mic.stop();
      // Wispr Flow's API, Fun-ASR and Azure take 16 kHz WAV; the other ears take the recording as it is. A browser that
      // can't hear sends WAV whatever the ear, since the server picks its ear for the language (Azure's for Cantonese)
      const e = await voiceEar(), ear = earOf(e, vlang) ?? e.any;
      const clipFor = blob && (wantsWav(ear) || !stt.supported) ? (await toWav16k(blob)) ?? blob : blob;
      const got = clipFor && cloud ? await transcribe(cloud.wsId, clipFor, { ...opts, seconds: (Date.now() - began.current) / 1000, live: stt.supported }) : null;
      setNoteState(""); setVoice("off");
      if (got === "limit") { setCapped(true); setNote("sttLimit"); return; }
      // the server's ear didn't answer (a free tier's hours used up, say): where the browser can hear, it hears the rest
      // of this visit, so the next take isn't lost the same way
      if (got == null) { if (stt.supported) setCapped(true); setNote(stt.supported ? "sttFailedBrowser" : "sttFailed"); return; }
      // no editor answered: the words as heard, the business's put back, um and uh out
      const out = script(fix(got.text.trim() ? (got.edited === false ? cleanSpeech(got.text, lang === "zh" ? "zh" : "en") : got.text) : cleanSpeech(got.raw, lang === "zh" ? "zh" : "en")));
      // kept when it lands in the box, so what's changed before it's sent is learned (send: learnWords)
      dictated.current = how === "edit" ? out : null;
      place(out, how);
      return;
    }
    mic.stop();
    if (how === "cancel" || !said) { setVoice("off"); return; }
    // what the browser heard live, edited into what was meant with its other guesses beside it (a few seconds at most;
    // else as heard, um and uh out)
    if (server && !text) {
      const stopIt = new AbortController(), timer = window.setTimeout(() => stopIt.abort(), 4000);
      const polished = polishSpeech(cloud!.wsId, raw, { ...opts, alts: fin?.alts ?? [] }, stopIt.signal).catch(() => null).finally(() => window.clearTimeout(timer));
      // the editor's text; else the server's (the business's words put back, Chinese sound-alikes too) without um and uh
      const tidy = (r: { text: string; edited: boolean } | null) => (r ? script(fix(r.edited ? r.text : cleanSpeech(r.text, lang === "zh" ? "zh" : "en"))) : said);
      if (how === "edit") {
        /* Done lands at once (Dec 7, the founder: "speed 100x better"): what was heard goes in the box now, and the
           edit takes its place when it comes, a second or so later, as long as the box still ends with it (anything
           typed after it, or into it, and the edit is dropped: theirs wins). Kept, so what's changed before it's sent
           is learned (send: learnWords). */
        setVoice("off");
        dictated.current = said;
        place(said, "edit");
        void polished.then(r => {
          const out = tidy(r), d = draftNow.current;
          if (!out || out === said || !d.endsWith(said)) return;
          setDraft(d.slice(0, d.length - said.length) + out);
          if (dictated.current === said) dictated.current = out;
        });
        return;
      }
      setNoteState("busy");
      const r = await polished;
      setNoteState(""); setVoice("off");
      dictated.current = null;
      place(tidy(r), how);
      return;
    }
    setVoice("off");
    // kept when it lands in the box, so what's changed before it's sent is learned (send: learnWords)
    dictated.current = !text && how === "edit" ? said : null;
    place(said, how);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mic, stt, sim, heard, lang, cloud, place, vlang, ws, draft, server, capped, asked, lastReply, spoken]);

  // No microphone here: a speech-shaped level drives the glow while the next suggestion is "heard", then it sends like a real turn.
  const simulate = useCallback(() => {
    const line = b(open[0] ?? SUGGESTIONS[1]);
    setVoice("sim"); setNote("simNote"); sim.start(); setHeard("");
    const per = lang === "zh" ? 210 : 62;
    for (let i = 1; i <= line.length; i++) typer.current.push(window.setTimeout(() => setHeard(line.slice(0, i)), 700 + i * per));
    typer.current.push(window.setTimeout(() => void endVoice("send", line), 700 + line.length * per + 1000));
  }, [open, b, lang, sim, endVoice]);

  const startVoice = useCallback(async () => {
    if (busy) return;
    unlockAudio(); tts.stop(); setNote(""); setHeard("");
    // the sample demo shows what talking looks like; a real workspace never pretends to hear you
    if (!mic.supported || !micAllowedHere()) { if (mode === "demo") simulate(); else setNote("frameNote"); return; }
    const s = await mic.start();
    if (s) {
      setVoice("mic"); began.current = Date.now();
      // the server hears a recorded clip with its best ear for the language (voice_config); else the browser's own,
      // live, in the language chosen (Auto: the one the person writes to Odelia in)
      const e = server ? await voiceEar() : NO_EARS;
      const route = dictationRoute({ server, ear: earOf(e, vlang), any: capped ? null : e.any, lang: vlang === "auto" ? autoLang(asked, lang === "zh" ? "zh" : "en") : vlang, live: stt.supported, device });
      const ui = lang === "zh" ? "zh" : "en";
      // Traditional characters for Cantonese, or for someone reading in 繁: the dictionary loads while they speak
      const to = hantFor(spoken, hantOn());
      if (to) void loadHantText(to);
      if (route === "device") {
        // each phrase heard on this device as the next is spoken; the model loads meanwhile if it isn't yet
        warmEar(earModel);
        const take: { clip: LiveClip | null; texts: string[]; langs: string[]; jobs: Promise<unknown>[] } = { clip: null, texts: [], langs: [], jobs: [] };
        // what's on screen while listening, Cantonese already in Traditional when the dictionary is here
        const shown = () => joinPhrases(take.texts.map((x, k) => { const to = hantFor(take.langs[k] || spoken, hantOn()), c = to ? hantNow(to) : null; return c ? c(x) : x; }));
        take.clip = await capturePhrases(s, (pcm) => {
          if (!pcm.length) return;
          // the end-to-end check (scripts/ear-e2e.mjs) keeps what the ear was given, to hear it again off the page
          (window as unknown as { __earPhrases?: Float32Array[] }).__earPhrases?.push(pcm.slice());
          const i = take.texts.push("") - 1;
          take.jobs.push(hearOnDevice(earModel, pcm, senseLang(vlang)).then(r => {
            take.texts[i] = r.text; take.langs[i] = r.lang;
            if (r.lang === "yue") void loadHantText("hk");
            if (devTake.current === take) setHeard(shown());
          }).catch(() => {}));
        });
        if (take.clip) { devTake.current = take; setNoteState("rec"); return; }
      }
      if (route === "browser" && stt.start(recognizerTag(vlang === "auto" ? autoLang(asked, ui) : vlang, ui), [...dictationWords(ws, typedTerms(asked)), ...fixWords(readFixes())])) {
        // Shanghainese where the browser has no ear for it and the server none yet: Mandarin, said so on the screen
        if (!hearsHere(vlang)) setNote("sttWuu");
        return;
      }
      const r = route === "server" && cloud ? recordClip(s) : null;
      if (r) { clip.current = r; setNoteState("rec"); } else setNote("noSttNote");
      return;
    }
    if (inFrame && mode === "demo") simulate(); else setNote(inFrame ? "frameNote" : "deniedNote");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy, tts, mic, simulate, stt, lang, mode, vlang, cloud, server, capped, asked, ws, device, earModel, spoken]);
  useEffect(() => () => clearTyper(), []);
  // a different language while listening: this take is dropped and listening starts again in that language
  const restart = useRef(startVoice);
  const finish = useRef(endVoice);
  useEffect(() => { restart.current = startVoice; finish.current = endVoice; });
  const pickLang = (k: VoiceLang) => {
    if (k === vlang) return;
    saveVoiceLang(k); setVlang(k);
    if (voice === "mic") void endVoice("cancel").then(() => window.setTimeout(() => void restart.current(), 50));
  };
  /* Hands on the keyboard, as Wispr Flow's hotkey: Ctrl (⌘ on a Mac) + Shift + Space starts talking from anywhere in the
     app; while listening, Enter puts it in the box, Ctrl/⌘ + Enter sends it, Escape drops it. The first composer on the
     screen answers, so two never listen at once. */
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (document.querySelector("textarea[id^=ask-]") !== ta.current) return;
      if (e.code === "Space" && e.shiftKey && (e.ctrlKey || e.metaKey) && !e.altKey) { e.preventDefault(); if (document.querySelector(".voice")) void finish.current("edit"); else void restart.current(); return; }
      if (!document.querySelector(".voice") || e.isComposing) return;
      if (e.key === "Enter") { e.preventDefault(); void finish.current(e.ctrlKey || e.metaKey ? "send" : "edit"); }
      else if (e.key === "Escape") { e.preventDefault(); void finish.current("cancel"); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  useEffect(() => { const el = ta.current; if (!el) return; el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 128) + "px"; }, [draft]);
  const attach = useRef<HTMLInputElement>(null);
  const pickFile = useCallback(() => attach.current?.click(), []);
  /* Commands ("/" in the box) and Plan first (src/SlashMenu.tsx): a command becomes its request when it's sent. */
  const slash = useSlash({ draft, setDraft, variant, onUpload: pickFile });
  /* The box keeps only the mic and send (or stop). Files come in by "/upload", by dropping them on the box, from the
     Upload she asks for in a reply, or from ⌘K; Plan first by "/plan", ⌘K or Settings. ⌘K sends "placetta:composer". */
  const { setPlan } = slash;
  useEffect(() => {
    const on = (e: Event) => {
      const what = (e as CustomEvent<"attach" | "plan-first">).detail;
      if (what === "attach") pickFile();
      if (what === "plan-first") { setPlan(true); setTimeout(() => ta.current?.focus(), 0); }
    };
    addEventListener("placetta:composer", on);
    return () => removeEventListener("placetta:composer", on);
  }, [pickFile, setPlan]);
  const [over, setOver] = useState(false);
  // while she's busy, what you send waits its turn (Work, Up next)
  const send = () => {
    const q = draft.trim(); if (!q) return;
    // the names and terms they typed over what was heard are kept for next time (src/speech.ts learnWords)
    // an approval said aloud and sent from the box ("approve", "批准") is still spoken: it goes as one (src/voiceApprove.ts),
    // and so does taking one back ("undo", "撤销", or by its name, src/voiceUndo.ts)
    if (dictated.current && (saidApprove(q) || saidUndo(q) || undoByName(q)) && !slash.plan) { dictated.current = null; setDraft(""); ask(q, true); return; }
    if (dictated.current) { learnWords(dictated.current, q); dictated.current = null; }
    setDraft(""); slash.send(q);
  };
  const level = useCallback(() => Math.max(sim.level(), tts.level()), [sim, tts]);
  const dock = variant === "dock";
  // voice mode fits any height: the bot shrinks on short screens (an embedded preview can be under 500px tall)
  const botSize = Math.round(Math.min(150, Math.max(78, (typeof window === "undefined" ? 800 : window.innerHeight) * 0.19)));

  return (
    <div className={"composer-wrap c-" + variant}>
      {dock && showLive && busy && live && (
        <p className="dock-live" aria-live="polite"><b>{b(taskVerb(live.state))}…</b><span>{b(live.label)}</span>{live.tool && <em>{live.tool}</em>}
          {/* the jobs she's running beside this one, as Grok's agents show theirs: one tap to Work */}
          {sideJobs > 0 && <button type="button" className="dock-more" onClick={() => go("odelia", "work")}>{lang === "zh" ? `另有 ${sideJobs} 项进行中` : `+${sideJobs} more running`}</button>}</p>
      )}
      {dock && showLive && !busy && sideJobs > 0 && (
        <p className="dock-live" aria-live="polite"><b>{lang === "zh" ? "后台进行中" : "Working"}…</b>
          <button type="button" className="dock-more" onClick={() => go("odelia", "work")}>{lang === "zh" ? `${sideJobs} 项任务` : `${sideJobs} job${sideJobs === 1 ? "" : "s"} running`}</button></p>
      )}
      {!dock && open.length > 0 && !busy && !asked.length && (
        <div className="sugg">{open.map(s => <button key={s.en} type="button" onClick={() => ask(b(s))}>{b(s)}</button>)}</div>
      )}
      {dock && chips.length > 0 && !busy && (
        <div className="sugg dock-chips">{chips.map(s => <button key={s.en} type="button" onClick={() => (isUploadChip(s) ? attach.current?.click() : ask(b(s)))}>{isUploadChip(s) ? <I.upload /> : null}{b(s)}</button>)}</div>
      )}
      {slash.menu}
      {/* at rest nothing of it shows (.beam.rest), so it doesn't draw either: it wrote forty styles sixty times a second on every page,
          with nobody there, a third of a laptop's thread and more than a phone has (docs/LESSONS.md, 2026-12-27) */}
      <VoiceBeam className={"beam" + (!busy && voice === "off" ? " rest" : "")} paused={!busy && voice === "off"} level={level} processing={busy} theme="light" colors={BEAM} bandColors={BAND} idle={0} scale={dock ? 1.1 : 0.9} borderRadius={RADIUS[variant]}>
        <BorderBeam className="c-edge" active={busy} size="md" theme="light" colorVariant="ice" borderRadius={RADIUS[variant]} staticColors brightness={1} saturation={1} strength={0.85} css={EDGE_CSS}>
        <form className={"composer" + (over ? " drop" : "")} onSubmit={e => { e.preventDefault(); send(); }}
          onDragOver={e => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)}
          onDrop={e => { const f = Array.from(e.dataTransfer.files ?? []); setOver(false); if (f.length) { e.preventDefault(); upload("", "", f); } }}>
          <button type="button" className="ic attachb" aria-label={t("attach")} title={t("attach")} onClick={() => attach.current?.click()} disabled={busy}><I.plus /></button>
          <input ref={attach} type="file" multiple hidden onChange={e => { const f = Array.from(e.target.files ?? []); e.target.value = ""; if (f.length) upload("", "", f); }} />
          <label htmlFor={"ask-" + variant} className="sr">{t("askPh")}</label>
          <textarea id={"ask-" + variant} ref={ta} rows={1} enterKeyHint="send" value={draft} placeholder={slash.plan ? (lang === "zh" ? "要做什么？她先写计划" : "What's the job? She plans it first") : narrow ? t("askPhShort") : t("askPh")} onChange={e => setDraft(e.target.value)}
            {...slash.inputProps} onFocus={() => { if (routeNow === "device") warmEar(earModel); }} onKeyDown={e => { if (slash.onKey(e)) return; if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
          {slash.toggle(busy)}
          {cloud && <TalkButton />}
          <button type="button" className="ic mic" aria-label={t("talk")} title={t("talk")} onClick={startVoice} onPointerEnter={() => { if (routeNow === "device") warmEar(earModel); }} disabled={busy}><I.mic /></button>
          {busy && !draft.trim()
            ? <button type="button" className="sendb stop" onClick={stop} aria-label={t("stop")} title={t("stop")}><I.stopSq /></button>
            : <button type="submit" className="sendb" disabled={!draft.trim()} aria-label={t("send")}><I.send /></button>}
        </form>
        </BorderBeam>
      </VoiceBeam>
      {note && !listening && <p className="c-note">{t(note)}</p>}

      {/* on the page itself, so no bar that makes its own layer (the phone's tab bar) can sit over its buttons */}
      {listening && createPortal(
        <div className="voice" role="dialog" aria-modal="true" aria-label={t("listening")}>
          <button type="button" className="vclose" aria-label={t("close")} onClick={() => void endVoice("cancel")}><I.x /></button>
          <div className="vmid">
            <div className="vbot" style={{ width: botSize, height: botSize }}><AgentBot size={botSize} busy task="listening" label={t("listening")} /></div>
            <p className="vlabel">{t("listening")}</p>
            {/* the language heard: Auto hears Chinese and English mixed in one sentence, and Cantonese */}
            {cloud && <VoiceLangPicker value={vlang} zh={lang === "zh"} disabled={noteState === "busy"} onPick={pickLang} mixed={(server && !capped && !!ears.ears.auto) || (device && vlang === "auto")} />}
            <p className={"vtext" + (heard ? "" : " hint")} aria-live="polite">{noteState === "busy" ? (server ? (lang === "zh" ? "正在整理成文字…" : "Writing it up…") : t("transcribing") + "…") : heard ? cleanSpeech(heard, lang === "zh" ? "zh" : "en") : noteState === "rec" ? (viaServer ? (lang === "zh" ? "在听。说完点“完成”，我会整理成文字。" : "Listening. Tap Done and I'll write it up.") : routeNow === "device" ? (lang === "zh" ? "自然地说。每停顿一下，那句话就会出现。" : "Speak naturally. Each phrase appears when you pause.") : t("recording")) : t("tapDone")}</p>
            {(wouldDevice || routeNow === "device") && <EarOffer model={earModel} lang={vlang} zh={lang === "zh"} state={earNow} inUse={routeNow === "device"} />}
            {note && <p className="vnote">{t(note)}</p>}
          </div>
          <div className="vfoot">
            {/* The glow sits in its own tall layer behind the buttons and fades out toward the top, so it never shows an edge. */}
            <VoiceBeam className="vbeam" aria-hidden="true" type="mobile" stream={voice === "mic" ? mic.stream : null} level={sim.level} theme="light"
              colors={BEAM} bandColors={BAND} borderRadius={0} scale={window.innerWidth < 760 ? 1 : 1.6} reach={window.innerWidth < 760 ? 3 : 2.6} idle={0.2}>
              <div className="vbeam-fill" />
            </VoiceBeam>
            <div className="vbar">
              <button type="button" className="vbtn" disabled={noteState === "busy"} onClick={() => void endVoice("cancel")}>{t("cancel")}</button>
              <button type="button" className="vbtn" disabled={noteState === "busy"} onClick={() => void endVoice("send")}>{t("send")}</button>
              <button type="button" className="vbtn primary" disabled={noteState === "busy"} onClick={() => void endVoice("edit")}><I.check />{t("done")}</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
