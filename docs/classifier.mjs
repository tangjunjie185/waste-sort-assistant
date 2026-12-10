export const CATEGORIES = ["可回收物", "易腐垃圾", "有害垃圾", "其他垃圾"];
export const REVIEW = "需人工确认";

const INCOMPLETE_NAMES = new Set(["电池", "废电池", "旧电池", "废旧电池", "瓶", "纸盒", "奶茶杯"]);
const BULKY_ITEMS = new Set(["沙发", "旧沙发", "废沙发", "废旧沙发", "床垫", "旧床垫", "废旧床垫"]);

export function normalize(name) {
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

export function readDataset(tsv) {
  const [header, ...lines] = tsv.trim().split(/\r?\n/u);
  if (header !== "split\tname\tlabel") {
    throw new Error("无法识别数据表的字段");
  }
  return lines.map((line) => {
    const [split, name, label] = line.split("\t");
    if (!(split && normalize(name ?? "") && (CATEGORIES.includes(label) || label === REVIEW))) {
      throw new Error("数据表中含有无效样本");
    }
    return { split, name, label };
  });
}

export class WasteClassifier {
  constructor(samples, { bigrams = true } = {}) {
    this.bigrams = bigrams;
    this.vocabulary = new Set();
    this.classes = new Map(CATEGORIES.map((category) => [
      category, { counts: new Map(), examples: 0, tokenCount: 0 },
    ]));

    for (const { name, label } of samples) {
      const stats = this.classes.get(label);
      if (!stats) throw new Error("训练样本的类别无效");
      stats.examples += 1;
      for (const token of features(normalize(name), this.bigrams)) {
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

  logLikelihood(category, token) {
    const { counts, denominator } = this.classes.get(category);
    return Math.log(((counts.get(token) ?? 0) + 1) / denominator);
  }

  predict(rawName, { reject = true, checkScope = true } = {}) {
    const name = normalize(rawName);
    const tokens = features(name, this.bigrams).filter((token) => this.vocabulary.has(token));
    const distinct = new Set(tokens);
    const scores = Object.fromEntries(CATEGORIES.map((category) => {
      const evidence = tokens.reduce((sum, token) => sum + this.logLikelihood(category, token), 0);
      return [category, this.classes.get(category).logPrior + evidence];
    }));
    const [first, second] = [...CATEGORIES].sort((left, right) => scores[right] - scores[left]);
    const gap = scores[first] - scores[second];

    let reason = "";
    if (reject) {
      if (checkScope && BULKY_ITEMS.has(name)) {
        reason = "可能属于大件垃圾，请查询属地收运指引";
      } else if (checkScope && INCOMPLETE_NAMES.has(name)) {
        reason = "名称缺少类型、材质或污染状态";
      } else if (distinct.size < 2) {
        reason = "已见特征不足";
      } else if (gap < 1) {
        reason = "前两类得分接近";
      }
    }

    const evidence = [...distinct]
      .filter((token) => this.classes.get(first).counts.has(token))
      .map((token) => ({
        token,
        difference: this.logLikelihood(first, token) - this.logLikelihood(second, token),
      }))
      .sort((left, right) => right.difference - left.difference)
      .slice(0, 5)
      .map(({ token }) => token);

    return { label: reason ? REVIEW : first, candidate: first, gap, reason, evidence, scores };
  }
}
