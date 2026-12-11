// This file also runs as a classic script when index.html is opened from disk.
(() => {
  const CATEGORIES = ["可回收物", "易腐垃圾", "有害垃圾", "其他垃圾"];
  const INCOMPLETE = new Set(["电池", "废电池", "旧电池", "废旧电池", "碱性电池", "干电池", "普通干电池", "瓶", "纸盒", "奶茶杯", "塑料袋"]);
  const BULKY = new Set(["沙发", "旧沙发", "废沙发", "废旧沙发", "床垫", "旧床垫", "废旧床垫", "书桌", "旧书桌", "衣柜", "旧衣柜", "旧椅子"]);
  const ELECTRONICS = new Set(["旧手机", "废旧充电宝", "坏鼠标", "旧键盘", "废旧耳机", "旧遥控器"]);

  function normalize(name) {
    return name.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  }

  function features(name, bigrams) {
    const characters = Array.from(name);
    const tokens = [...characters];
    if (bigrams) {
      for (let i = 1; i < characters.length; i += 1) {
        tokens.push(characters[i - 1] + characters[i]);
      }
    }
    return tokens;
  }

  function rows(tsv, expectedHeader) {
    const [header, ...lines] = tsv.trim().split(/\r?\n/u);
    if (header !== expectedHeader) throw new Error("无法识别数据表");
    return lines.map((line) => line.split("\t"));
  }

  function readDataset(tsv) {
    return rows(tsv, "split\tname\tlabel").map(([split, name, label]) => {
      if (!split || !name || !normalize(name) || (!CATEGORIES.includes(label) && label !== "需人工确认")) {
        throw new Error("数据表中含有无效样本");
      }
      return { split, name, label };
    });
  }

  function readAliases(tsv) {
    const aliases = new Map();
    for (const [alias, canonical] of rows(tsv, "alias\tcanonical")) {
      if (!alias || !canonical || !normalize(alias) || !normalize(canonical)) {
        throw new Error("别名表中含有无效条目");
      }
      const key = normalize(alias);
      if (aliases.has(key)) throw new Error("别名表中有重复条目");
      aliases.set(key, normalize(canonical));
    }
    return aliases;
  }

  function distance(left, right) {
    let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let i = 0; i < left.length; i += 1) {
      const next = [i + 1];
      for (let j = 0; j < right.length; j += 1) {
        next.push(Math.min(previous[j + 1] + 1, next[j] + 1, previous[j] + Number(left[i] !== right[j])));
      }
      previous = next;
    }
    return previous[right.length];
  }

  function matchingPercentages(scores) {
    const peak = Math.max(...scores);
    const weights = scores.map((value) => Math.exp(value - peak));
    const total = weights.reduce((sum, value) => sum + value, 0);
    const exact = weights.map((value) => 100 * value / total);
    const percentages = exact.map(Math.floor);
    const remainder = 100 - percentages.reduce((sum, value) => sum + value, 0);
    const order = CATEGORIES.map((_, i) => i)
      .sort((a, b) => (exact[b] - percentages[b]) - (exact[a] - percentages[a]));
    for (const i of order.slice(0, remainder)) percentages[i] += 1;
    return percentages;
  }

  class WasteClassifier {
    constructor(samples, { bigrams = true, aliases = new Map() } = {}) {
      this.bigrams = bigrams;
      this.aliases = aliases;
      this.vocabulary = new Set();
      this.catalog = new Map();
      this.classes = new Map(CATEGORIES.map((category) => [
        category, { counts: new Map(), examples: 0, tokenCount: 0 },
      ]));
      for (const { name, label } of samples) {
        const stats = this.classes.get(label);
        if (!stats) throw new Error("训练样本的类别无效");
        const key = normalize(name);
        this.catalog.set(key, { name, label, characters: Array.from(key) });
        stats.examples += 1;
        for (const token of features(key, bigrams)) {
          stats.counts.set(token, (stats.counts.get(token) ?? 0) + 1);
          stats.tokenCount += 1;
          this.vocabulary.add(token);
        }
      }
      for (const stats of this.classes.values()) {
        if (!stats.examples) throw new Error("训练数据至少需要覆盖每个类别一次");
        stats.logPrior = Math.log(stats.examples / samples.length);
        stats.denominator = stats.tokenCount + this.vocabulary.size;
      }
    }

    canonical(rawName) {
      const key = normalize(rawName);
      return this.aliases.get(key) ?? key;
    }

    logLikelihood(category, token) {
      const { counts, denominator } = this.classes.get(category);
      return Math.log(((counts.get(token) ?? 0) + 1) / denominator);
    }

    nearby(name) {
      const query = Array.from(name);
      return [...this.catalog.entries()].map(([key, { characters, name: label }]) => ({
        label,
        insertion: key.includes(name) ? 0 : 1,
        distance: distance(query, characters),
      })).sort((a, b) => a.insertion - b.insertion || a.distance - b.distance)
        .slice(0, 3).map(({ label }) => label);
    }

    scoreName(name) {
      const all = features(name, this.bigrams);
      const tokens = all.filter((token) => this.vocabulary.has(token));
      const scores = CATEGORIES.map((category) => {
        const evidence = tokens.reduce((sum, token) => sum + this.logLikelihood(category, token), 0);
        return this.classes.get(category).logPrior + evidence;
      });
      return { all, tokens, distinct: [...new Set(tokens)], scores };
    }

    evaluationEvidence(rawName) {
      const name = normalize(rawName);
      const { distinct, scores } = this.scoreName(name);
      const [first, second] = CATEGORIES.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
      return {
        category: CATEGORIES[first],
        gap: scores[first] - scores[second],
        fixedReview: BULKY.has(name) || INCOMPLETE.has(name) || distinct.length < 2,
      };
    }

    predict(rawName) {
      const name = this.canonical(rawName);
      const { all, tokens, distinct, scores } = this.scoreName(name);
      const entry = this.catalog.get(name);
      if (entry) {
        const index = CATEGORIES.indexOf(entry.label);
        const strongestAlternative = Math.max(...scores.filter((_, i) => i !== index));
        scores[index] = Math.max(scores[index], strongestAlternative + Math.log(75));
      }
      const ranked = CATEGORIES.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
      const [first, runnerUp] = ranked;
      const category = CATEGORIES[first];
      const percentages = matchingPercentages(scores);
      const evidence = distinct.map((token) => ({
        token,
        advantage: this.logLikelihood(category, token) - this.logLikelihood(CATEGORIES[runnerUp], token),
      })).filter(({ advantage }) => advantage > 0).sort((a, b) => b.advantage - a.advantage);
      const terms = [];
      for (const { token } of evidence) {
        if (!terms.some((term) => term.includes(token) || token.includes(term))) terms.push(token);
        if (terms.length === 2) break;
      }
      const suggestions = distinct.length < 2 ? this.nearby(name) : [];
      const review = (reason) => ({ category, percentages, high: false, reason, suggestions });
      if (BULKY.has(name)) return review("这件物品可能需要大件收运，请查看校园或小区的收运指引。");
      if (INCOMPLETE.has(name)) return review("名称还缺少类型、材质或污染状态，请补充后再查。");
      if (distinct.length < 2) return review("能识别的线索较少，可以试试下方的相近条目。");
      if (entry) {
        const next = ELECTRONICS.has(name) ? "，建议交给电子废物回收点" : "";
        return { category, percentages, high: true, reason: `已匹配常见词条「${entry.name}」${next}。`, suggestions };
      }
      if (percentages[first] < 90 || tokens.length / all.length < .7 || !terms.length) {
        return review("当前名称与已收录物品的匹配不够明确，建议补充完整名称、材质或污染状态。");
      }
      return {
        category, percentages, high: true, suggestions,
        reason: `名称中的${terms.map((term) => `「${term}」`).join("、")}更符合${category}的常见词条。`,
      };
    }
  }

  (globalThis.WasteSort ??= {}).classifier = { CATEGORIES, normalize, readDataset, readAliases, WasteClassifier };
})();
