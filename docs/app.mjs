import { CATEGORIES, REVIEW, WasteClassifier, normalize, readDataset } from "./classifier.mjs";

const form = document.querySelector("#classifier-form");
const input = document.querySelector("#item-name");
const submit = document.querySelector("#classify");
const clear = document.querySelector("#clear");
const examples = document.querySelectorAll(".example");
const result = document.querySelector("#result");
const outcome = document.querySelector("#outcome");
const detail = document.querySelector("#detail");
const explanation = document.querySelector("#explanation");
const evidence = document.querySelector("#evidence");
const scoreNodes = document.querySelectorAll("[data-score]");
const tones = new Map(CATEGORIES.map((category, index) => [
  category, ["recycle", "food", "hazard", "other"][index],
]));

function show(state, title, message) {
  result.dataset.state = state;
  outcome.textContent = title;
  detail.textContent = message;
  const tone = tones.get(title);
  if (tone) result.dataset.tone = tone;
  else delete result.dataset.tone;
  explanation.hidden = state !== "classified";
  if (state === "invalid") input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function resetResult() {
  show("waiting", "等待输入", "输入名称后按回车，或点击上方示例。");
}

function classify(model) {
  const name = normalize(input.value);
  if (!name || Array.from(name).length > 40) {
    const message = name ? "名称最多 40 个字或数字。" : "请输入包含文字或数字的废弃物名称。";
    show("invalid", "请检查输入", message);
    return;
  }

  const prediction = model.predict(input.value);
  if (prediction.label === REVIEW) {
    const suffix = prediction.reason.includes("收运指引") ? "。" : "。请核对投放点指引。";
    show("review", REVIEW, prediction.reason + suffix);
    return;
  }

  const reference = prediction.scores[prediction.candidate];
  for (const node of scoreNodes) {
    const relativeScore = prediction.scores[node.dataset.score] - reference;
    node.textContent = Math.abs(relativeScore) < 0.005 ? "0.00" : relativeScore.toFixed(2);
  }
  evidence.textContent = prediction.evidence.join("、") || "—";
  show("classified", prediction.label, `前两类对数得分差为 ${prediction.gap.toFixed(2)}。`);
}

clear.addEventListener("click", () => {
  input.value = "";
  if (!submit.disabled) resetResult();
  input.focus();
});

form.addEventListener("submit", (event) => event.preventDefault());

async function initialize() {
  try {
    const response = await fetch(new URL("./data/waste_data.tsv", import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = readDataset(await response.text());
    const model = new WasteClassifier(data.filter(({ split }) => split === "train"));
    form.addEventListener("submit", () => classify(model));
    for (const button of examples) {
      button.addEventListener("click", () => {
        input.value = button.textContent;
        classify(model);
      });
      button.disabled = false;
    }
    submit.disabled = false;
    resetResult();
  } catch (error) {
    show("error", "分类数据加载失败", "请刷新页面重试，或按项目说明通过本地服务器打开。");
    console.error(error);
  }
}

initialize();
