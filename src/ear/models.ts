/* The free ears that run on the person's own device (Dec 7, the founder: "make accuracy and speed 100x better ... as
   great as Wispr Flow", and Dec 6: "I dont want to pay money for these languages"). Open models, measured on real
   speech before they were picked (docs/VOICE.md, FLEURS dev, 40 clips a language, run as the browser runs them):

     sensevoice   Alibaba's SenseVoice-Small (FunASR model licence), int8: Mandarin 3.4% characters wrong, Cantonese
                  9.2%, English 5.5% of words; English, Mandarin, Cantonese, Japanese and Korean, the language told
                  or found on its own, punctuation and numbers written as typed
     funasr-nano  Alibaba's Fun-ASR-Nano-2512 (Apache 2.0), its CTC head, int8: the one free model that hears Wu,
                  31.9% wrong on 60 clips of WenetSpeech-Wu's real Shanghainese conversations (SenseVoice 51.5%; on
                  GigaSpeechBench's Wu set, not the same clips, Azure's wuu-CN is 33.7%), and 7 Chinese dialect
                  groups and 26 regional accents

   Each is downloaded once, from Hugging Face at a pinned commit, checked against its size and SHA-256, and kept in
   the browser's cache: hearing then costs nothing and the audio never leaves the device. Pure: the app and the
   worker share it. */

export type EarModel = "sensevoice" | "funasr-nano";
export type ModelFile = { url: string; bytes: number; sha256: string };

const HF = "https://huggingface.co/csukuangfj";
export const EAR_MODELS: Record<EarModel, { model: ModelFile; tokens: ModelFile; licence: string; source: string }> = {
  sensevoice: {
    model: { url: `${HF}/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17/resolve/2365baeacb507f821a0c8120fcee3d484dba7a07/model.int8.onnx`, bytes: 239233841, sha256: "c71f0ce00bec95b07744e116345e33d8cbbe08cef896382cf907bf4b51a2cd51" },
    tokens: { url: `${HF}/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17/resolve/2365baeacb507f821a0c8120fcee3d484dba7a07/tokens.txt`, bytes: 315894, sha256: "f449eb28dc567533d7fa59be34e2abca8784f771850c78a47fb731a31429a1dc" },
    licence: "FunASR model licence (github.com/modelscope/FunASR, MODEL_LICENSE)",
    source: "https://huggingface.co/FunAudioLLM/SenseVoiceSmall",
  },
  "funasr-nano": {
    model: { url: `${HF}/sherpa-onnx-sense-voice-funasr-nano-int8-2025-12-17/resolve/ebb95fbda2a034d9a8f3b2d2cba32c104b60bed3/model.int8.onnx`, bytes: 263531902, sha256: "9dc6e72aa8bc6f5966cf2857a0ce3a425b1d72e91500e147d66329f407c017a1" },
    tokens: { url: `${HF}/sherpa-onnx-sense-voice-funasr-nano-int8-2025-12-17/resolve/ebb95fbda2a034d9a8f3b2d2cba32c104b60bed3/tokens.txt`, bytes: 939815, sha256: "2db4bb25d046e8849e336c9465e248e1694914d996c58c71bdeca18cfb722992" },
    licence: "Apache 2.0",
    source: "https://huggingface.co/FunAudioLLM/Fun-ASR-Nano-2512",
  },
};

/** The device ear for a language: Shanghainese is Fun-ASR's, every other SenseVoice's. */
export const earModelFor = (lang: "auto" | "en" | "zh" | "yue" | "wuu"): EarModel => (lang === "wuu" ? "funasr-nano" : "sensevoice");

/** Megabytes to download, as the offer says it. */
export const earMegabytes = (m: EarModel) => Math.round((EAR_MODELS[m].model.bytes + EAR_MODELS[m].tokens.bytes) / 1e6);

/** What SenseVoice is told the language is: the one chosen, or auto (it finds it, a phrase at a time). */
export const senseLang = (lang: "auto" | "en" | "zh" | "yue" | "wuu"): string => (lang === "en" || lang === "zh" || lang === "yue" ? lang : "auto");
