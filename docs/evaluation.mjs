(() => {
  const splits = ["train", "test", "dev", "challenge"];
  const reviewLabel = "需人工确认";
  const defaultGap = 1;
  const percent = (value) => value === null ? "—" : `${(100 * value).toFixed(1)}%`;

  function summarize(entries, labels, gap) {
    const matrix = labels.map(() => labels.map(() => 0));
    let clear = 0;
    let correct = 0;
    let wrongClear = 0;
    for (const entry of entries) {
      const category = entry.fixedReview || entry.gap < gap ? reviewLabel : entry.category;
      matrix[labels.indexOf(entry.label)][labels.indexOf(category)] += 1;
      if (category !== reviewLabel) {
        clear += 1;
        if (category !== entry.label) wrongClear += 1;
      }
      if (category === entry.label) correct += 1;
    }
    const samples = entries.length;
    return {
      samples, clear, reviews: samples - clear, correct, wrong: samples - correct, wrongClear,
      accuracy: samples ? correct / samples : null,
      coverage: samples ? clear / samples : null,
      errorRate: clear ? wrongClear / clear : null,
      matrix,
    };
  }

  function calculate(rows, { CATEGORIES, WasteClassifier }) {
    const labels = [...CATEGORIES, reviewLabel];
    const train = rows.filter(({ split }) => split === "train");
    const model = new WasteClassifier(train, { bigrams: true });
    const baseline = new WasteClassifier(train, { bigrams: false });
    const evidence = Object.fromEntries(splits.map((split) => [split, rows
      .filter((row) => row.split === split)
      .map(({ name, label }) => ({ label, ...model.evaluationEvidence(name) }))]));
    const metrics = Object.fromEntries(splits.map((split) => [split, summarize(evidence[split], labels, defaultGap)]));
    const thresholds = Array.from({ length: 10 }, (_, i) => (i + 1) / 5)
      .map((gap) => ({ gap, ...summarize(evidence.test, labels, gap) }));
    const withoutBigrams = rows.filter(({ split }) => split === "test")
      .map(({ name, label }) => ({ label, ...baseline.evaluationEvidence(name) }));
    return {
      labels, trainingSplit: "train", trainingSamples: train.length, defaultGap,
      matrixRows: "reference", matrixColumns: "prediction",
      metricDefinitions: {
        accuracy: "correct / samples", coverage: "clear / samples",
        errorRate: "wrongClear / clear", wrong: "samples - correct",
      },
      metrics, thresholdSplit: "test", thresholds,
      ablation: {
        split: "test", gap: defaultGap,
        withoutBigrams: { ...summarize(withoutBigrams, labels, defaultGap), vocabularySize: baseline.vocabulary.size },
        withBigrams: { ...metrics.test, vocabularySize: model.vocabulary.size },
      },
    };
  }

  (globalThis.WasteSort ??= {}).calculateEvaluation = calculate;
  if (typeof document === "undefined") return;
  const svgNS = "http://www.w3.org/2000/svg";
  const find = (id) => document.getElementById(id);
  const panel = find("method-and-data");
  const status = find("evaluation-status");
  const display = find("evaluation-dashboard");
  const base = find("matrix-split");
  let evaluation;

  function svgElement(tag, attributes, content) {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attributes ?? {})) element.setAttribute(name, value);
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function chart(container, height, label) {
    const svg = svgElement("svg", { viewBox: `0 0 400 ${height}`, role: "img", "aria-label": label });
    container.replaceChildren(svg);
    return svg;
  }

  function text(svg, x, y, value, className = "", anchor = "middle") {
    svg.append(svgElement("text", { x, y, "text-anchor": anchor, class: className }, value));
  }

  function drawMetrics() {
    const body = find("evaluation-rows");
    body.replaceChildren();
    for (const [split, metric] of Object.entries(evaluation.metrics)) {
      const row = body.insertRow();
      const head = document.createElement("th");
      head.scope = "row";
      head.textContent = split;
      row.append(head);
      for (const value of [metric.samples, metric.clear, metric.reviews, percent(metric.accuracy), metric.wrong, metric.wrongClear]) {
        row.insertCell().textContent = value;
      }
    }
  }

  function drawMatrix() {
    const split = base.value;
    const { matrix } = evaluation.metrics[split];
    const short = ["可回收", "易腐", "有害", "其他", "转人工"];
    const descriptions = matrix.map((row, i) => `${evaluation.labels[i]}：${row.join("、")}`);
    const svg = chart(find("matrix-chart"), 268, `${split} 混淆矩阵，行是真实标签，列是预测标签。${descriptions.join("；")}`);
    const peak = Math.max(1, ...matrix.flat());
    short.forEach((name, i) => {
      text(svg, 122 + 52 * i, 34, name);
      text(svg, 91, 67 + 37 * i, name, "", "end");
    });
    matrix.forEach((row, i) => row.forEach((value, j) => {
      const level = value / peak;
      const rgb = [228 - 193 * level, 241 - 137 * level, 233 - 157 * level].map(Math.round);
      const x = 97 + 52 * j;
      const y = 43 + 37 * i;
      svg.append(svgElement("rect", { x, y, width: 49, height: 34, rx: 5, fill: `rgb(${rgb.join(" ")})` }));
      svg.append(svgElement("text", { x: x + 24.5, y: y + 22, "text-anchor": "middle", fill: level > .64 ? "#fff" : "#15372d" }, value));
    }));
    text(svg, 226, 250, "列为预测标签 · 行为真实标签", "axis-caption");
  }

  function axes(svg, width, height) {
    for (let tick = 0; tick <= 4; tick += 1) {
      const y = 24 + tick * height / 4;
      svg.append(svgElement("line", { x1: 50, y1: y, x2: 50 + width, y2: y, class: "gridline" }));
      text(svg, 43, y + 4, `${100 - 25 * tick}%`, "axis-caption", "end");
    }
  }

  function drawThresholds() {
    const values = evaluation.thresholds;
    const svg = chart(find("threshold-chart"), 252, "测试集阈值敏感性。" + values.map((row) =>
      `阈值 ${row.gap}，覆盖率 ${percent(row.coverage)}，错误率 ${percent(row.errorRate)}`).join("；"));
    axes(svg, 319, 153);
    for (const [name, label, style, legendX] of [
      ["coverage", "覆盖率", "series-one", 114], ["errorRate", "错误率", "series-two", 253],
    ]) {
      let route = "";
      let continuing = false;
      values.forEach((row, i) => {
        if (row[name] === null) {
          continuing = false;
          return;
        }
        const x = 50 + 319 * i / (values.length - 1);
        const y = 24 + 153 * (1 - row[name]);
        route += `${continuing ? "L" : "M"}${x},${y} `;
        continuing = true;
        const point = svgElement("circle", { cx: x, cy: y, r: 3, class: style });
        point.append(svgElement("title", {}, `${row.gap.toFixed(1)} · ${label} ${percent(row[name])}`));
        svg.append(point);
      });
      svg.append(svgElement("path", { d: route, class: `plot-line ${style}` }));
      svg.append(svgElement("line", { x1: legendX - 31, x2: legendX - 12, y1: 231, y2: 231, class: `plot-line ${style}` }));
      text(svg, legendX - 5, 235, label, "", "start");
    }
    values.forEach(({ gap }, i) => text(svg, 50 + 319 * i / 9, 197, gap.toFixed(1), "axis-caption"));
    text(svg, 209, 215, "拒识阈值", "axis-caption");
    const point = values.find(({ gap }) => gap === defaultGap);
    find("threshold-note").textContent =
      `阈值 1.0 时，测试集的覆盖率为 ${percent(point.coverage)}，明确结果错误率为 ${percent(point.errorRate)}。从 0.2 到 2.0，明确数从 ${values[0].clear} 条变为 ${values.at(-1).clear} 条。`;
  }

  function drawAblation() {
    const { withoutBigrams, withBigrams } = evaluation.ablation;
    const cohorts = [withoutBigrams, withBigrams];
    const svg = chart(find("ablation-chart"), 252,
      `单双字对比。仅单字准确率 ${percent(withoutBigrams.accuracy)}，覆盖率 ${percent(withoutBigrams.coverage)}。加入双字准确率 ${percent(withBigrams.accuracy)}，覆盖率 ${percent(withBigrams.coverage)}。`);
    axes(svg, 315, 153);
    for (const [group, metric, name] of [[0, "accuracy", "准确率"], [1, "coverage", "覆盖率"]]) {
      cohorts.forEach((cohort, i) => {
        const x = 83 + group * 156 + i * 52;
        const height = 153 * (cohort[metric] ?? 0);
        svg.append(svgElement("rect", { x, y: 177 - height, width: 40, height, rx: 4, class: i ? "series-one" : "series-two" }));
        text(svg, x + 20, Math.max(16, 172 - height), percent(cohort[metric]));
      });
      text(svg, 130 + group * 156, 201, name);
    }
    svg.append(svgElement("rect", { x: 94, y: 222, width: 14, height: 10, rx: 2, class: "series-two" }));
    text(svg, 115, 232, "仅单字", "", "start");
    svg.append(svgElement("rect", { x: 210, y: 222, width: 14, height: 10, rx: 2, class: "series-one" }));
    text(svg, 231, 232, "单字＋双字", "", "start");
    const delta = 100 * ((withBigrams.accuracy ?? 0) - (withoutBigrams.accuracy ?? 0));
    const change = Math.abs(delta) < .05 ? "持平" : `${delta > 0 ? "提高" : "降低"} ${Math.abs(delta).toFixed(1)} 个百分点`;
    find("ablation-note").textContent = `加入双字后，测试集准确率${change}，训练词表从 ${withoutBigrams.vocabularySize} 个特征增至 ${withBigrams.vocabularySize} 个。双字保留「蛋壳」等相邻线索；罕见组合需要更多样本。`;
  }

  function renderWhenOpen() {
    if (!panel.open || evaluation || !globalThis.WasteSort.dataset) return;
    try {
      evaluation = calculate(globalThis.WasteSort.dataset.rows, globalThis.WasteSort.classifier);
      drawMetrics();
      drawMatrix();
      drawThresholds();
      drawAblation();
      display.hidden = false;
      status.textContent = `本次评估由浏览器使用 ${evaluation.trainingSamples} 条原始训练样本重新计算。`;
    } catch {
      evaluation = null;
      display.hidden = true;
      status.textContent = "无法计算评估，请检查数据后再试。";
    }
  }

  panel.addEventListener("toggle", renderWhenOpen);
  window.addEventListener("waste-sort-dataset-ready", renderWhenOpen);
  window.addEventListener("waste-sort-dataset-error", () => {
    status.textContent = "评估需要分类数据，请在上方查询区重试。";
  });
  base.addEventListener("change", () => { if (evaluation) drawMatrix(); });
  find("export-evaluation").addEventListener("click", () => {
    if (!evaluation) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(evaluation, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "waste-sort-evaluation.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  renderWhenOpen();
})();
