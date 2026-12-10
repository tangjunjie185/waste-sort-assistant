"""运行开发集、留出测试集及边界样例评估。"""

import json
import sys
from collections import Counter

from waste_model import CATEGORIES, REVIEW, WasteClassifier, load_data, normalize


def evaluate(model, rows, reject, check_scope=True):
    counts = Counter()
    details = []
    for name, expected in rows:
        result = model.predict(name, reject=reject, check_scope=check_scope)
        prediction = result["label"]
        counts[expected, prediction] += 1
        details.append({
            "name": name,
            "expected": expected,
            "prediction": prediction,
            "gap": round(result["gap"], 3),
            "reason": result["reason"],
        })
    labels = (*CATEGORIES, REVIEW)
    return {
        "n": len(rows),
        "correct": sum(counts[label, label] for label in labels),
        "reviews": sum(counts[label, REVIEW] for label in labels),
        "matrix": [[counts[expected, actual] for actual in labels] for expected in labels],
        "details": details,
    }


def main():
    data = load_data()
    names = [normalize(name) for rows in data.values() for name, _ in rows]
    assert all(names) and len(names) == len(set(names)), "存在空名称或跨集合重复样本"
    baseline = WasteClassifier(data["train"], bigrams=False)
    combined = WasteClassifier(data["train"], bigrams=True)
    report = {
        "splits": {split: len(rows) for split, rows in data.items()},
        "dev_baseline": evaluate(baseline, data["dev"], reject=False),
        "dev_combined": evaluate(combined, data["dev"], reject=False),
        "dev_threshold_only": evaluate(combined, data["dev"], reject=True, check_scope=False),
        "dev_final": evaluate(combined, data["dev"], reject=True),
        "test_baseline": evaluate(baseline, data["test"], reject=False),
        "test_combined": evaluate(combined, data["test"], reject=False),
        "test_final": evaluate(combined, data["test"], reject=True),
        "challenge_before_scope": evaluate(combined, data["challenge"], reject=True, check_scope=False),
        "challenge_final": evaluate(combined, data["challenge"], reject=True),
    }
    if "--json" in sys.argv:
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return
    for stage, counts in report.items():
        if stage == "splits":
            print("样本划分", counts)
            continue
        print(f"{stage:17} 正确 {counts['correct']}/{counts['n']}  待确认 {counts['reviews']}")
        for row in counts["details"]:
            if row["expected"] != row["prediction"]:
                print(f"  {row['name']}｜{row['expected']} → {row['prediction']}")


if __name__ == "__main__":
    main()
