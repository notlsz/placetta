/* The device ear's offer, on the listening screen (src/Composer.tsx): where a model on this device would hear the
   language better than what hears it now, one line says so with its size and a Download button; then the download's
   progress; then, while it hears, that it hears on this device. The download is the person's choice: 240 to 264 MB,
   once (src/ear/models.ts). */
import { getEar, type EarState } from "./ear";
import { earMegabytes, type EarModel } from "./ear/models";
import type { VoiceLang } from "./speech";

const NAME: Record<VoiceLang, [string, string]> = {
  auto: ["Chinese and English", "中英文"], en: ["English", "英语"], zh: ["Mandarin", "普通话"], yue: ["Cantonese", "粤语"], wuu: ["Shanghainese", "上海话"],
};

const MAKER: Record<EarModel, [string, string]> = { sensevoice: ["Alibaba's open SenseVoice", "阿里巴巴开源的 SenseVoice"], "funasr-nano": ["Alibaba's open Fun-ASR-Nano", "阿里巴巴开源的 Fun-ASR-Nano"] };

export function EarOffer({ model, lang, zh, state, inUse }: { model: EarModel; lang: VoiceLang; zh: boolean; state: EarState; inUse: boolean }) {
  const mb = earMegabytes(model), name = NAME[lang][zh ? 1 : 0];
  if (state.phase === "unknown") return null;
  // the models' licences ask that their names and makers be kept with them
  if (state.phase === "ready") return inUse ? <p className="vear">{zh ? `在本机识别（${MAKER[model][1]}），录音不离开本机` : `Heard on this device by ${MAKER[model][0]}. The audio stays here.`}</p> : null;
  if (state.phase === "downloading") {
    const pct = Math.min(100, Math.floor((100 * state.got) / Math.max(1, state.total)));
    return (
      <p className="vear" role="status">
        <span>{zh ? `正在下载到本机：${pct}%（共 ${mb} MB）` : `Downloading to this device: ${pct}% of ${mb} MB`}</span>
        <span className="vear-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
      </p>
    );
  }
  return (
    <p className="vear">
      <span>{state.phase === "error"
        ? (zh ? "下载中断了。" : "The download stopped.")
        : (zh ? `下载免费的语音模型到本机，${name}听得更准（${mb} MB，一次即可）` : `Hear ${name} more exactly with a free ${mb} MB model on this device`)}</span>
      <button type="button" className="vear-get" onClick={() => getEar(model)}>{state.phase === "error" ? (zh ? "重试" : "Try again") : (zh ? "下载" : "Download")}</button>
    </p>
  );
}
