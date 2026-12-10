"""以字符特征训练和评估中文生活垃圾名称分类器。"""

import csv
import math
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

CATEGORIES = ("可回收物", "易腐垃圾", "有害垃圾", "其他垃圾")
REVIEW = "需人工确认"
DATA_PATH = Path(__file__).resolve().parents[1] / "docs" / "data" / "waste_data.tsv"
INCOMPLETE_NAMES = {"电池", "废电池", "旧电池", "废旧电池", "瓶", "纸盒", "奶茶杯"}
BULKY_ITEMS = {"沙发", "旧沙发", "废沙发", "废旧沙发", "床垫", "旧床垫", "废旧床垫"}


def normalize(name):
    normalized = unicodedata.normalize("NFKC", name).casefold()
    return "".join(char for char in normalized if char.isalnum())


def features(name, bigrams):
    name = normalize(name)
    tokens = list(name)
    if bigrams:
        tokens.extend(name[index:index + 2] for index in range(len(name) - 1))
    return tokens


def load_data():
    splits = defaultdict(list)
    with DATA_PATH.open(encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file, delimiter="\t"):
            splits[row["split"]].append((row["name"], row["label"]))
    return splits


class WasteClassifier:
    def __init__(self, samples, bigrams=True):
        self.bigrams = bigrams
        self.tallies = {category: Counter() for category in CATEGORIES}
        self.sample_counts = Counter()
        for name, category in samples:
            self.tallies[category].update(features(name, bigrams))
            self.sample_counts[category] += 1
        self.vocabulary = set().union(*self.tallies.values())
        self.denominators = {
            category: sum(counts.values()) + len(self.vocabulary)
            for category, counts in self.tallies.items()
        }

    def predict(self, name, reject=True, check_scope=True):
        name = normalize(name)
        tokens = [
            token for token in features(name, self.bigrams)
            if token in self.vocabulary
        ]
        scores = {}
        for category, counts in self.tallies.items():
            prior = math.log(self.sample_counts[category] / self.sample_counts.total())
            denominator = self.denominators[category]
            scores[category] = prior + sum(
                math.log((counts[token] + 1) / denominator) for token in tokens
            )
        ranked = sorted(CATEGORIES, key=scores.__getitem__, reverse=True)
        first, second = ranked[:2]
        gap = scores[first] - scores[second]
        reason = ""
        if reject and check_scope and name in BULKY_ITEMS:
            reason = "可能属于大件垃圾，请查询属地收运指引"
        elif reject and check_scope and name in INCOMPLETE_NAMES:
            reason = "名称缺少类型、材质或污染状态"
        elif reject and len(set(tokens)) < 2:
            reason = "已见特征不足"
        elif reject and gap < 1.0:
            reason = "前两类得分接近"
        distinct_tokens = dict.fromkeys(tokens)
        evidence = sorted(
            (
                token for token in distinct_tokens
                if self.tallies[first][token] > 0
            ),
            key=lambda token: math.log(
                (self.tallies[first][token] + 1) / self.denominators[first]
            ) - math.log(
                (self.tallies[second][token] + 1) / self.denominators[second]
            ),
            reverse=True,
        )
        return {
            "label": REVIEW if reason else first,
            "candidate": first,
            "gap": gap,
            "reason": reason,
            "features": evidence[:5],
            "scores": scores,
        }
