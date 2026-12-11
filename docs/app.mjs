(() => {
  const { CATEGORIES, WasteClassifier, normalize, readAliases, readDataset } = globalThis.WasteSort.classifier;
  const { packagingAdvice, packagingKind } = globalThis.WasteSort.packaging;
  const find = (selector) => document.querySelector(selector);
  const form = find("#classifier-form");
  const input = find("#item-name");
  const examples = document.querySelectorAll(".example");
  const availability = find("#availability");
  const retry = find("#retry");
  const result = find("#result");
  const outcome = find("#outcome");
  const detail = find("#detail");
  const explanation = find("#explanation");
  const scoreNodes = document.querySelectorAll("[data-score]");
  const suggestionPanel = find("#suggestions");
  const similarItems = find("#similar-items");
  const packagingForm = find("#packaging-form");
  const packagingTitle = find("#packaging-title");
  const packagingMaterial = find("#packaging-material");
  const residueLabel = find("#residue-label");
  const correction = find("#correction");
  const reportError = find("#report-error");
  const correctionForm = find("#correction-form");
  const correctCategory = find("#correct-category");
  const correctionStatus = find("#correction-status");
  const exportButton = find("#export-corrections");
  const exportHint = find("#export-hint");
  const tones = new Map(CATEGORIES.map((category, index) => [
    category, ["recycle", "food", "hazard", "other"][index],
  ]));
  const packagingLabels = {
    box: { title: "外卖盒投放查询", residue: "是否有食物或汤汁残留" },
    cup: { title: "奶茶杯投放查询", residue: "是否有饮料或配料残留" },
  };
  const storageKey = "waste-sort-corrections-v1";
  const initiallyInactive = [input, find("#classify"), find("#clear"), ...examples];
  let model;
  let timer;
  let composing = false;
  let compositionEnter = false;
  let activePackaging;
  let feedbackContext;
  let savedCorrections = readCorrections();
  let committedQuery = readQuery();
  input.value = committedQuery;

  function readQuery() {
    return (new URL(location.href).searchParams.get("q") ?? "").slice(0, 40);
  }

  function queryURL(query) {
    const url = new URL(location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    return url;
  }

  function updateHistory(query, commit) {
    if (commit && committedQuery !== query) {
      history.replaceState(null, "", queryURL(committedQuery));
      history.pushState(null, "", queryURL(query));
      committedQuery = query;
    } else {
      history.replaceState(null, "", queryURL(query));
    }
  }

  function show(state, title, message, category) {
    result.dataset.state = state;
    outcome.textContent = title;
    detail.textContent = message;
    if (category) result.dataset.tone = tones.get(category);
    else delete result.dataset.tone;
    explanation.hidden = true;
    suggestionPanel.hidden = true;
    correction.hidden = true;
    correctionForm.hidden = true;
    reportError.setAttribute("aria-expanded", "false");
    correctionStatus.textContent = "";
    feedbackContext = null;
    if (state === "invalid") input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function showMatches(percentages, suggestions) {
    explanation.hidden = false;
    for (const node of scoreNodes) {
      const percentage = percentages[CATEGORIES.indexOf(node.dataset.score)];
      node.textContent = `${percentage}%`;
      node.nextElementSibling.firstElementChild.style.width = `${percentage}%`;
    }
    if (suggestions.length) {
      const buttons = suggestions.map((name) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.className = "secondary";
        button.type = "button";
        button.textContent = name;
        button.addEventListener("click", () => searchExample(name));
        item.append(button);
        return item;
      });
      similarItems.replaceChildren(...buttons);
      suggestionPanel.hidden = false;
    }
  }

  function showCorrection(query, category) {
    feedbackContext = { 查询词: query, 预测类别: category };
    correctionForm.reset();
    correction.hidden = false;
  }

  function askAboutPackaging() {
    show("followup", "建议核对", "请先补充盒身或杯身的材质、油污和残留情况。");
  }

  function resetPackaging() {
    activePackaging = null;
    packagingForm.hidden = true;
    packagingForm.reset();
  }

  function classify({ commit = false, focusPackaging = false } = {}) {
    if (!model || composing) return;
    const query = input.value.trim();
    updateHistory(query, commit);
    if (activePackaging?.query !== query) resetPackaging();
    if (!query) {
      show("waiting", "等待输入", "输入废弃物名称，或选择上方示例。");
      return;
    }
    const name = normalize(query);
    if (!name || Array.from(name).length > 40) {
      const message = name ? "名称最多 40 个字或数字。" : "请输入包含文字或数字的废弃物名称。";
      show("invalid", "请检查输入", message);
      return;
    }
    const kind = packagingKind(model.canonical(query));
    if (kind === "multiple") {
      show("review", "建议核对", "请分别查询外卖盒和奶茶杯，一次填写一件容器。");
      return;
    }
    if (kind) {
      if (!activePackaging) {
        activePackaging = { kind, query };
        packagingTitle.textContent = packagingLabels[kind].title;
        residueLabel.textContent = packagingLabels[kind].residue;
        askAboutPackaging();
        packagingForm.hidden = false;
      }
      if (focusPackaging) packagingMaterial.focus();
      return;
    }
    const { category, percentages, high, reason, suggestions } = model.predict(query);
    show(high ? "classified" : "review", high ? `${category} · 高置信度` : "建议核对", reason, high ? category : null);
    showMatches(percentages, suggestions);
    showCorrection(query, category);
  }

  function searchExample(name) {
    if (!model) return;
    clearTimeout(timer);
    input.value = name;
    input.focus();
    classify({ commit: true, focusPackaging: true });
  }

  function queueSearch() {
    clearTimeout(timer);
    if (!composing) timer = setTimeout(() => classify(), 200);
  }

  input.addEventListener("input", queueSearch);
  input.addEventListener("compositionstart", () => {
    composing = true;
    clearTimeout(timer);
  });
  input.addEventListener("compositionend", () => {
    composing = false;
    queueSearch();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.isComposing || composing || event.keyCode === 229)) {
      compositionEnter = true;
      setTimeout(() => { compositionEnter = false; }, 0);
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (event.isComposing || composing || compositionEnter || !model) return;
    clearTimeout(timer);
    classify({ commit: true, focusPackaging: true });
  });
  window.addEventListener("popstate", () => {
    clearTimeout(timer);
    committedQuery = readQuery();
    input.value = committedQuery;
    resetPackaging();
    classify();
  });
  find("#clear").addEventListener("click", () => {
    if (!model) return;
    clearTimeout(timer);
    input.value = "";
    classify({ commit: true });
    input.focus();
  });
  for (const button of examples) button.addEventListener("click", () => searchExample(button.textContent));

  packagingForm.addEventListener("change", askAboutPackaging);
  packagingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!activePackaging) return;
    const answers = Object.fromEntries(new FormData(packagingForm));
    const advice = packagingAdvice(activePackaging.kind, answers);
    const guided = advice.state === "guided";
    const message = guided ? advice.message : `${advice.title}。${advice.message}`;
    show(advice.state, guided ? `${advice.title} · 高置信度` : "建议核对", message, guided ? advice.title : null);
    showCorrection(activePackaging.query, guided ? advice.title : "建议核对");
    outcome.scrollIntoView({ block: "nearest" });
  });

  function readCorrections() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function updateExport() {
    exportButton.setAttribute("aria-disabled", String(savedCorrections.length === 0));
    exportHint.textContent = savedCorrections.length
      ? `当前浏览器保存了 ${savedCorrections.length} 条纠错记录。`
      : "还没有可导出的纠错记录。";
  }

  reportError.addEventListener("click", () => {
    correctionForm.hidden = !correctionForm.hidden;
    reportError.setAttribute("aria-expanded", String(!correctionForm.hidden));
    if (!correctionForm.hidden) correctCategory.focus();
  });
  correctionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!feedbackContext || !CATEGORIES.includes(correctCategory.value)) return;
    const entry = { ...feedbackContext, 用户选择: correctCategory.value };
    const updated = [...readCorrections(), entry];
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
      savedCorrections = updated;
      window.dispatchEvent(new Event("waste-sort-corrections-updated"));
      updateExport();
      correctionForm.hidden = true;
      reportError.setAttribute("aria-expanded", "false");
      reportError.focus();
      correctionStatus.textContent = "纠错已保存在当前浏览器，可导出 JSON。";
    } catch {
      correctionStatus.textContent = "当前浏览器无法保存纠错记录，请检查存储设置。";
    }
  });
  exportButton.addEventListener("click", () => {
    if (!savedCorrections.length) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(savedCorrections, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "waste-sort-corrections.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  async function loadData(reload = false) {
    if (location.protocol === "file:") {
      const data = globalThis.WasteSortFileData;
      return [data.waste, data.aliases];
    }
    return Promise.all(["waste_data.tsv", "aliases.tsv"].map(async (name) => {
      const response = await fetch(`./data/${name}`, { cache: reload ? "reload" : "default" });
      if (!response.ok) throw new Error("无法读取分类数据");
      return response.text();
    }));
  }

  async function initialize(reload = false) {
    result.setAttribute("aria-busy", "true");
    availability.textContent = "正在准备分类数据，查询暂不可用。";
    find("#skeleton").hidden = false;
    retry.hidden = true;
    show("loading", "正在加载", "正在读取分类数据。");
    try {
      const [waste, aliases] = await loadData(reload);
      const rows = readDataset(waste);
      const aliasesByName = readAliases(aliases);
      const training = rows.filter(({ split }) => split === "train" || split === "train_web");
      model = new WasteClassifier(training, { aliases: aliasesByName });
      for (const control of initiallyInactive) {
        control.removeAttribute("aria-disabled");
        control.removeAttribute("aria-describedby");
      }
      input.readOnly = false;
      input.setAttribute("aria-describedby", "input-hint");
      availability.hidden = true;
      classify();
      globalThis.WasteSort.dataset = { rows, aliases: aliasesByName };
      window.dispatchEvent(new Event("waste-sort-dataset-ready"));
      if (reload) input.focus();
    } catch {
      model = null;
      availability.textContent = "查询暂不可用，请在结果区重试。";
      show("error", "分类数据加载失败", "请检查网络连接后重试。");
      retry.hidden = false;
      window.dispatchEvent(new Event("waste-sort-dataset-error"));
    } finally {
      result.setAttribute("aria-busy", "false");
      find("#skeleton").hidden = true;
    }
  }

  retry.addEventListener("click", () => initialize(true));
  updateExport();
  initialize();
})();
