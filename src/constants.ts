// 对应的语音模型标识符 不同性别、口音的英语语音
export const SPEAKERS = {
  "US female 1": "cmu_us_slt_arctic-wav-arctic_a0001",
  "US female 2": "cmu_us_clb_arctic-wav-arctic_a0001",
  "US male 1": "cmu_us_bdl_arctic-wav-arctic_a0003",
  "US male 2": "cmu_us_rms_arctic-wav-arctic_a0003",
  "Canadian male": "cmu_us_jmk_arctic-wav-arctic_a0002",
  "Scottish male": "cmu_us_awb_arctic-wav-arctic_b0002",
  "Indian male": "cmu_us_ksp_arctic-wav-arctic_a0007",
};
// 美国女性
export const DEFAULT_SPEAKER = "cmu_us_slt_arctic-wav-arctic_a0001";

export const VOICE_PRESETS = [
  {
    id: DEFAULT_SPEAKER,
    name: "US female 1",
    code: "SLT",
    region: "US · Female",
    tone: "清晰",
    accent: "#ffbb59",
  },
  {
    id: SPEAKERS["US female 2"],
    name: "US female 2",
    code: "CLB",
    region: "US · Female",
    tone: "温和",
    accent: "#ffc978",
  },
  {
    id: SPEAKERS["US male 1"],
    name: "US male 1",
    code: "BDL",
    region: "US · Male",
    tone: "沉稳",
    accent: "#ff9f6e",
  },
  {
    id: SPEAKERS["US male 2"],
    name: "US male 2",
    code: "RMS",
    region: "US · Male",
    tone: "明快",
    accent: "#ffbb59",
  },
  {
    id: SPEAKERS["Canadian male"],
    name: "Canadian male",
    code: "JMK",
    region: "CA · Male",
    tone: "自然",
    accent: "#e8b36d",
  },
  {
    id: SPEAKERS["Scottish male"],
    name: "Scottish male",
    code: "AWB",
    region: "UK · Male",
    tone: "叙述",
    accent: "#ff7966",
  },
  {
    id: SPEAKERS["Indian male"],
    name: "Indian male",
    code: "KSP",
    region: "IN · Male",
    tone: "温和",
    accent: "#ff8f62",
  },
];

export const DEFAULT_TEXT = "I love KeKe";
export const PREVIEW_TEXT =
  "The sun has just slipped below the horizon. Out on the water, the last ferry is making its way home.";
export const SAMPLE_TEXT =
  "Good evening. Here is your briefing for the day ahead. The city is quieter now, and the last ferry is heading home across the bay.";
export const MAX_SCRIPT_LENGTH = 1000;
