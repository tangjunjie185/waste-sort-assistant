// Self-register so the same rules can run as ESM and when opened from disk.
(() => {
const TAKEOUT_BOX = /外卖(?:硬塑料|塑料|纸质?|泡沫)?(?:餐盒|饭盒|盒(?!饭))|打包(?:餐盒|饭盒|盒)|一次性(?:饭盒|餐盒)/u;
const TEA_CUP = /奶茶(?:塑料|纸质|纸)?杯/u;

const MATERIALS = {
  plastic: "硬塑料",
  paper: "纸质或纸塑复合",
  metal: "金属或铝箔",
};

const RESIDUE_STEPS = {
  box: "先把剩饭、菜渣等固体残留分到易腐垃圾，汤汁按投放点指引处理。",
  cup: "先倒空饮料，珍珠、果肉等固体配料分到易腐垃圾。剩余饮料按投放点指引处理。",
};

function packagingKind(name) {
  const box = TAKEOUT_BOX.test(name);
  const cup = TEA_CUP.test(name);
  if (box && cup) return "multiple";
  if (box) return "box";
  return cup ? "cup" : null;
}

function containerAdvice(material, grease) {
  const name = MATERIALS[material];
  if (grease === "heavy") {
    const next = name
      ? "处理后若只剩轻微痕迹，可按当地回收标识投放。"
      : "处理后请确认材质和当地是否接收回收。";
    return {
      state: "review",
      title: "先清理明显油污",
      message: `先去除容器上明显的油污。${next}无法清理的重油污容器按投放点的其他垃圾指引处理。`,
    };
  }
  if (!name || grease === "unknown") {
    const check = !name ? "查看容器材质和投放点的回收标识" : "检查容器上是否有明显油污";
    return {
      state: "review",
      title: "需人工确认",
      message: `请先${check}。确认后可更改选项重新查看建议。`,
    };
  }
  const prep = grease === "light" ? "轻微油迹的容器可按杭州低值可回收物指引投放。" : "确认容器已倒空。";
  return {
    state: "guided",
    title: "可回收物",
    message: `${name}容器。${prep}投放时请看校园或小区的回收标识。`,
  };
}

function packagingAdvice(kind, { material, grease, residue }) {
  const advice = containerAdvice(material, grease);
  if (residue === "yes") {
    return {
      state: "review",
      title: "先倒空残留",
      message: `${RESIDUE_STEPS[kind]}容器处理建议：${advice.message}`,
    };
  }
  return advice;
}
(globalThis.WasteSort ??= {}).packaging = { packagingKind, packagingAdvice };
})();
