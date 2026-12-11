(() => {
  const find = (id) => document.getElementById(id);
  const modes = find("game-switches");
  const status = find("games-status");
  const mistakeKey = "waste-sort-mistakes-v1";
  const correctionKey = "waste-sort-corrections-v1";
  const recordKey = "waste-sort-challenge-record-v1";
  const memory = new Map();
  const tones = ["recycle", "food", "hazard", "other"];
  const reasons = [
    "查看材质和清洁状态，再按回收点标识投放。",
    "这是容易腐解的生活有机废弃物，按易腐垃圾指引投放。",
    "这种物品需要按有害垃圾渠道单独收集。",
    "这类物品按其他垃圾指引投放，留意当地是否有专门渠道。",
  ];
  let catalog;
  let dataset;
  let categories;
  let challenge;
  let randomItem;
  let sortItem;
  let sortDone = false;
  let selectedBin = 0;
  let pointer;
  let knowledge;
  let knowledgeIndex = 0;
  let knowledgeLoading = false;

  function read(key, fallback) {
    if (memory.has(key)) return memory.get(key);
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      memory.delete(key);
    } catch {
      memory.set(key, data);
    }
  }

  function list(key) {
    const values = read(key, []);
    return Array.isArray(values) ? values : [];
  }

  function singleSample(previous) {
    const choices = catalog.length > 1 ? catalog.filter((item) => item.name !== previous?.name) : catalog;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function challengeSamples() {
    const shuffled = catalog.slice();
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, 10);
  }

  function recordMistake(item, selected, mode) {
    const values = list(mistakeKey);
    const previous = values.find((entry) => entry.name === item.name && entry.selected === selected && entry.mode === mode);
    if (previous) {
      previous.count += 1;
      previous.last = new Date().toISOString();
    } else {
      values.push({ name: item.name, expected: item.label, selected, mode, count: 1, last: new Date().toISOString() });
    }
    save(mistakeKey, values);
    renderNotebook();
  }

  function explain(item, choice) {
    const matched = choice === item.label;
    return `${matched ? "答对了！" : `参考分类是${item.label}。`}${reasons[categories.indexOf(item.label)]}`;
  }

  function categoryButtons(container, action, bins = false) {
    categories.forEach((category, i) => {
      const button = document.createElement("button");
      button.className = bins ? "game-bin secondary" : "secondary";
      button.type = "button";
      button.dataset.tone = tones[i];
      button.dataset.category = category;
      button.textContent = category;
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-disabled") !== "true") action(category, button);
      });
      container.append(button);
    });
  }

  function markAnswer(container, correct, chosen) {
    for (const button of container.querySelectorAll("button")) {
      button.setAttribute("aria-disabled", "true");
      if (button.dataset.category === correct) button.dataset.answer = "correct";
      else if (button.dataset.category === chosen) button.dataset.answer = "selected";
    }
  }

  function resetAnswers(container) {
    for (const button of container.querySelectorAll("button")) {
      button.removeAttribute("aria-disabled");
      delete button.dataset.answer;
    }
  }

  function elapsed() {
    const seconds = (performance.now() - challenge.started) / 1000;
    return challenge.limit ? Math.min(seconds, challenge.limit) : seconds;
  }

  function updateRecord() {
    const high = read(recordKey, 0);
    find("challenge-record").textContent = `当前浏览器最高分 ${Number.isFinite(high) ? high : 0}`;
  }

  function showChallenge() {
    const item = challenge.items[challenge.index];
    find("challenge-progress").textContent = `第 ${challenge.index + 1} 题／${challenge.items.length} 题`;
    find("challenge-score").textContent = `得分 ${challenge.score} · 连击 ${challenge.streak}`;
    const question = find("challenge-question");
    question.textContent = `「${item.name}」应该投哪一类？`;
    find("challenge-feedback").textContent = "";
    find("challenge-next").hidden = true;
    resetAnswers(find("challenge-answers"));
    challenge.locked = false;
    question.focus();
  }

  function finishChallenge(timedOut = false) {
    if (!challenge || challenge.done) return;
    clearInterval(challenge.interval);
    challenge.done = true;
    challenge.seconds = Math.round(elapsed());
    const high = Math.max(Number(read(recordKey, 0)) || 0, challenge.score);
    save(recordKey, high);
    updateRecord();
    find("challenge-round").hidden = true;
    find("challenge-finish").hidden = false;
    const heading = find("challenge-result");
    heading.textContent = timedOut ? "时间到" : "挑战完成";
    find("challenge-summary").textContent =
      `${challenge.score} 分 · 正确率 ${accuracy()} · 答对 ${challenge.correct}／${challenge.items.length} 题 · 用时 ${challenge.seconds} 秒`;
    if (!find("mode-challenge").hidden && find("learning-games").open) heading.focus();
  }

  function tick() {
    if (!challenge.limit) return;
    const remaining = Math.max(0, Math.ceil(challenge.limit - (performance.now() - challenge.started) / 1000));
    find("challenge-timer").textContent = `剩余 ${remaining} 秒`;
    if (!remaining) finishChallenge(true);
  }

  function startChallenge() {
    if (challenge) clearInterval(challenge.interval);
    challenge = {
      items: challengeSamples(), index: 0, correct: 0, score: 0, streak: 0,
      limit: Number(find("challenge-limit").value), started: performance.now(),
    };
    find("challenge-start").textContent = "重新闯关";
    find("challenge-finish").hidden = true;
    find("challenge-round").hidden = false;
    find("challenge-timer").textContent = "不限时";
    showChallenge();
    tick();
    if (challenge.limit && !challenge.done) challenge.interval = setInterval(tick, 250);
  }

  function answerChallenge(choice) {
    if (!challenge || challenge.done || challenge.locked) return;
    tick();
    if (challenge.done) return;
    challenge.locked = true;
    const item = challenge.items[challenge.index];
    if (choice === item.label) {
      challenge.correct += 1;
      challenge.streak += 1;
      challenge.score += 100 + Math.min(challenge.streak - 1, 5) * 10;
    } else {
      challenge.streak = 0;
      recordMistake(item, choice, "闯关");
    }
    markAnswer(find("challenge-answers"), item.label, choice);
    find("challenge-score").textContent = `得分 ${challenge.score} · 连击 ${challenge.streak}`;
    const streak = challenge.streak > 1 ? `已连对 ${challenge.streak} 题。` : "";
    find("challenge-feedback").textContent = explain(item, choice) + streak;
    const next = find("challenge-next");
    next.textContent = challenge.index + 1 === challenge.items.length ? "查看成绩" : "下一题";
    next.hidden = false;
  }

  const accuracy = () => `${Math.round(100 * challenge.correct / challenge.items.length)}%`;

  function download(blob, filename) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function shareCard() {
    if (!challenge?.done) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 560;
    const ctx = canvas.getContext("2d");
    const colors = ctx.createLinearGradient(0, 0, 1080, 560);
    colors.addColorStop(0, "#103b31");
    colors.addColorStop(1, "#1a604c");
    ctx.fillStyle = colors;
    ctx.fillRect(0, 0, 1080, 560);
    ctx.fillStyle = "#f1f6f4";
    ctx.beginPath();
    ctx.roundRect(60, 155, 960, 337, 24);
    ctx.fill();
    ctx.font = '700 44px "Microsoft YaHei", sans-serif';
    ctx.fillText("杭州生活垃圾分类助手", 60, 99);
    ctx.fillStyle = "#18372f";
    ctx.font = '700 68px "Microsoft YaHei", sans-serif';
    ctx.fillText(`${challenge.score} 分`, 104, 268);
    ctx.font = '600 34px "Microsoft YaHei", sans-serif';
    ctx.fillText(`正确率 ${accuracy()}  ·  答对 ${challenge.correct}/${challenge.items.length} 题`, 104, 341);
    ctx.font = '400 26px "Microsoft YaHei", sans-serif';
    ctx.fillText(`用时 ${challenge.seconds} 秒`, 104, 397);
    ctx.fillText(document.querySelector('link[rel="canonical"]').href, 104, 453);
    canvas.toBlob((image) => download(image, "杭州垃圾分类挑战成绩.png"), "image/png");
  }

  function startRandom(item = singleSample(randomItem)) {
    randomItem = item;
    activate("random", false);
    const question = find("random-question");
    question.textContent = `「${item.name}」应该投哪一类？`;
    find("random-feedback").textContent = "";
    resetAnswers(find("random-answers"));
    question.focus();
  }

  function answerRandom(choice) {
    if (choice !== randomItem.label) recordMistake(randomItem, choice, "随机题");
    markAnswer(find("random-answers"), randomItem.label, choice);
    find("random-feedback").textContent = explain(randomItem, choice);
  }

  const sortCard = find("sort-item");
  const bins = find("game-bins");
  function moveSelection(index) {
    selectedBin = (index + categories.length) % categories.length;
    [...bins.children].forEach((bin, i) => bin.setAttribute("aria-pressed", String(i === selectedBin)));
  }

  function newSort() {
    sortItem = singleSample(sortItem);
    sortDone = false;
    sortCard.textContent = sortItem.name;
    sortCard.classList.remove("landed", "dragging");
    sortCard.removeAttribute("aria-disabled");
    sortCard.style.transform = "";
    find("sort-feedback").textContent = "";
    for (const bin of bins.children) {
      bin.removeAttribute("aria-disabled");
      delete bin.dataset.answer;
    }
    moveSelection(0);
  }

  function sortAnswer(choice, bin) {
    if (sortDone) return;
    const matched = choice === sortItem.label;
    for (const target of bins.children) delete target.dataset.answer;
    find("sort-feedback").textContent = explain(sortItem, choice);
    if (matched) {
      sortDone = true;
      bin.dataset.answer = "correct";
      const origin = sortCard.getBoundingClientRect();
      const target = bin.getBoundingClientRect();
      sortCard.style.setProperty("--land-x", `${target.left + target.width / 2 - origin.left - origin.width / 2}px`);
      sortCard.style.setProperty("--land-y", `${target.top + target.height / 2 - origin.top - origin.height / 2}px`);
      sortCard.classList.add("landed");
      sortCard.setAttribute("aria-disabled", "true");
      for (const target of bins.children) target.setAttribute("aria-disabled", "true");
      if (document.activeElement === sortCard) find("sort-next").focus();
    } else {
      recordMistake(sortItem, choice, "分桶");
      bin.dataset.answer = "selected";
      bin.getAnimations().forEach((animation) => animation.cancel());
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        bin.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }], { duration: 280 });
      }
    }
  }

  function resetPointer() {
    pointer = null;
    sortCard.style.transform = "";
    sortCard.classList.remove("dragging");
    for (const bin of bins.children) delete bin.dataset.hover;
  }

  function binAt(event) {
    return document.elementFromPoint(event.clientX, event.clientY)?.closest(".game-bin");
  }

  sortCard.addEventListener("pointerdown", (event) => {
    if (sortDone || !event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    sortCard.setPointerCapture(event.pointerId);
    sortCard.classList.add("dragging");
  });
  sortCard.addEventListener("pointermove", (event) => {
    if (pointer?.id !== event.pointerId) return;
    const target = binAt(event);
    for (const bin of bins.children) {
      if (bin === target) bin.dataset.hover = "true";
      else delete bin.dataset.hover;
    }
    sortCard.style.transform = `translate(${event.clientX - pointer.x}px,${event.clientY - pointer.y}px)`;
  });
  sortCard.addEventListener("pointerup", (event) => {
    if (pointer?.id !== event.pointerId) return;
    const target = binAt(event);
    resetPointer();
    if (target && bins.contains(target)) sortAnswer(target.dataset.category, target);
  });
  sortCard.addEventListener("pointercancel", resetPointer);
  sortCard.addEventListener("lostpointercapture", () => { if (pointer) resetPointer(); });
  find("mode-sort").addEventListener("keydown", (event) => {
    if (sortDone || !(event.target === sortCard || bins.contains(event.target))) return;
    const deltas = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
    if (deltas[event.key]) {
      event.preventDefault();
      const index = [...bins.children].indexOf(event.target);
      moveSelection((index >= 0 ? index : selectedBin) + deltas[event.key]);
      bins.children[selectedBin].focus();
    } else if (event.target === sortCard && event.key === "Enter") {
      event.preventDefault();
      const target = bins.children[selectedBin];
      sortAnswer(target.dataset.category, target);
    }
  });

  function noteRows() {
    const mistakes = list(mistakeKey).map((entry) => ({ ...entry, origin: "练习错题" }));
    const corrections = list(correctionKey).map((entry) => ({
      name: entry.查询词, selected: entry.预测类别, suggested: entry.用户选择, origin: "查询纠错",
    }));
    return [...mistakes, ...corrections].filter(({ name }) => typeof name === "string");
  }

  function renderNotebook() {
    if (!dataset) return;
    const rows = noteRows();
    const entries = find("notes-entries");
    entries.replaceChildren();
    find("notes-empty").hidden = rows.length > 0;
    find("notes-export").setAttribute("aria-disabled", String(rows.length === 0));
    const normalize = globalThis.WasteSort.classifier.normalize;
    for (const entry of rows) {
      const item = document.createElement("li");
      const heading = document.createElement("strong");
      heading.textContent = `${entry.name} · ${entry.origin}`;
      const description = document.createElement("p");
      const key = normalize(entry.name);
      const canonical = dataset.aliases.get(key) ?? key;
      const sample = catalog.find(({ name }) => normalize(name) === canonical);
      description.textContent = entry.origin === "查询纠错"
        ? `原预测 ${entry.selected} · 用户建议 ${entry.suggested}` + (sample ? ` · 词条参考 ${sample.label}` : "")
        : `上次选了 ${entry.selected} · 参考分类 ${entry.expected} · 答错 ${entry.count} 次`;
      const button = document.createElement("button");
      button.className = "secondary";
      button.type = "button";
      button.textContent = sample ? "重练" : "回到查询";
      button.addEventListener("click", () => {
        if (sample) startRandom({ ...sample, name: entry.name });
        else {
          const query = find("item-name");
          query.value = entry.name;
          query.focus();
          find("classifier-form").requestSubmit();
        }
      });
      item.append(heading, description, button);
      entries.append(item);
    }
  }

  function showKnowledge() {
    const [title, text, source, url] = knowledge[knowledgeIndex];
    const heading = document.createElement("h3");
    heading.textContent = title;
    const body = document.createElement("p");
    body.textContent = text;
    const link = document.createElement("a");
    link.href = url;
    link.textContent = source;
    find("knowledge-slide").replaceChildren(heading, body, link);
    find("knowledge-position").textContent = `第 ${knowledgeIndex + 1} 条／${knowledge.length} 条`;
  }

  async function loadKnowledge() {
    if (knowledge || knowledgeLoading) return;
    knowledgeLoading = true;
    const slide = find("knowledge-slide");
    slide.textContent = "正在读取知识条目。";
    try {
      const tsv = location.protocol === "file:" ? globalThis.WasteSortFileData.knowledge : await (async () => {
        const response = await fetch("./data/knowledge.tsv");
        if (!response.ok) throw new Error("Unable to load knowledge data");
        return response.text();
      })();
      const [header, ...rows] = tsv.trim().split(/\r?\n/u);
      if (header !== "title\ttext\tsource\turl" || !rows.length) throw new Error("Invalid knowledge table");
      const entries = rows.map((row) => row.split("\t"));
      if (entries.some((entry) => entry.length !== 4 || entry.some((field) => !field.trim()) || new URL(entry[3]).protocol !== "https:")) {
        throw new Error("Invalid knowledge entry");
      }
      knowledge = entries;
      knowledgeIndex = Math.floor((Date.now() + 8 * 3600000) / 86400000) % knowledge.length;
      showKnowledge();
      find("knowledge-next").hidden = find("knowledge-prev").hidden = knowledge.length < 2;
    } catch {
      slide.textContent = "小知识暂不可用。可再次点击上方入口重试。";
    } finally {
      knowledgeLoading = false;
    }
  }

  function activate(mode, initialize = true) {
    for (const control of modes.querySelectorAll("[data-game]")) {
      const selected = control.dataset.game === mode;
      control.setAttribute("aria-pressed", String(selected));
      find(control.getAttribute("aria-controls")).hidden = !selected;
    }
    if (!initialize) return;
    if (mode === "sort" && !sortItem) newSort();
    if (mode === "random") startRandom();
    if (mode === "notes") renderNotebook();
    if (mode === "knowledge") loadKnowledge();
  }

  function initialize() {
    if (dataset || !globalThis.WasteSort?.dataset) return;
    dataset = globalThis.WasteSort.dataset;
    categories = globalThis.WasteSort.classifier.CATEGORIES;
    catalog = dataset.rows.filter(({ split, label }) => (split === "train" || split === "train_web") && categories.includes(label));
    if (catalog.length < 10) {
      status.textContent = "题库不足十题，请检查分类数据。";
      return;
    }
    categoryButtons(find("challenge-answers"), answerChallenge);
    categoryButtons(find("random-answers"), answerRandom);
    categoryButtons(bins, sortAnswer, true);
    updateRecord();
    modes.hidden = false;
    status.hidden = true;
  }

  modes.addEventListener("click", (event) => {
    const control = event.target.closest("[data-game]");
    if (control) activate(control.dataset.game);
  });
  find("challenge-start").addEventListener("click", startChallenge);
  find("challenge-next").addEventListener("click", () => {
    if (!challenge?.locked || challenge.done) return;
    challenge.index += 1;
    if (challenge.index < challenge.items.length) showChallenge();
    else finishChallenge();
  });
  find("challenge-share").addEventListener("click", shareCard);
  find("random-next").addEventListener("click", () => startRandom());
  find("sort-next").addEventListener("click", () => { newSort(); sortCard.focus(); });
  for (const [id, delta] of [["knowledge-prev", -1], ["knowledge-next", 1]]) {
    find(id).addEventListener("click", () => {
      knowledgeIndex = (knowledgeIndex + delta + knowledge.length) % knowledge.length;
      showKnowledge();
    });
  }
  find("notes-export").addEventListener("click", () => {
    const rows = noteRows();
    if (rows.length) download(new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }), "杭州垃圾分类错题本.json");
  });
  find("notes-empty-practice").addEventListener("click", () => startRandom());
  window.addEventListener("waste-sort-dataset-ready", initialize);
  window.addEventListener("waste-sort-dataset-error", () => { status.textContent = "玩法需要分类数据，请在查询区重试。"; });
  window.addEventListener("waste-sort-corrections-updated", renderNotebook);
  initialize();
})();
