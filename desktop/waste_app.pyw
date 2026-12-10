"""中文垃圾分类助手的离线桌面界面。"""

import tkinter as tk
from tkinter import font

from waste_model import CATEGORIES, REVIEW, WasteClassifier, load_data, normalize

BG = "#f3f5f1"
PANEL = "#ffffff"
INK = "#17362b"
MUTED = "#52675e"
GREEN = "#225b47"
LINE = "#d8e1db"
EXAMPLES = ("空汽水易拉罐", "苹果果皮", "废旧荧光灯管", "碎陶瓷花盆", "奶茶杯")


class WasteApp:
    def __init__(self, root, model):
        self.root = root
        self.model = model
        root.title("生活垃圾分类助手")
        root.geometry("754x628")
        root.minsize(754, 628)
        root.configure(bg=BG)
        fonts = set(font.families(root))
        family = next(
            (name for name in ("Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC",
                               "Noto Sans CJK SC", "SimHei") if name in fonts),
            "TkDefaultFont",
        )
        self.font = lambda size, weight="normal": (family, size, weight)

        main = tk.Frame(root, bg=BG)
        main.pack(fill="both", expand=True, padx=30, pady=21)
        main.columnconfigure(0, weight=1)
        main.rowconfigure(4, weight=1)

        self.label(main, "生活垃圾分类助手", 25, "bold").grid(row=0, sticky="w")
        self.label(
            main, "输入废弃物名称，按杭州生活垃圾四分类给出建议。", 10, color=MUTED
        ).grid(row=1, sticky="w", pady=(3, 15))

        form = tk.Frame(main, bg=BG)
        form.grid(row=2, sticky="ew")
        form.columnconfigure(0, weight=1)
        self.input_text = tk.StringVar()
        self.entry = tk.Entry(
            form, textvariable=self.input_text, font=self.font(13), fg=INK,
            bg=PANEL, insertbackground=INK, relief="flat", borderwidth=8,
            highlightthickness=1, highlightbackground=LINE, highlightcolor=GREEN,
        )
        self.entry.grid(row=0, column=0, sticky="nsew", padx=(0, 8))
        self.button(form, "开始分类", self.classify, primary=True).grid(
            row=0, column=1, padx=(0, 6), sticky="ns"
        )
        self.button(form, "清空", self.clear).grid(row=0, column=2, sticky="ns")
        self.entry.bind("<Return>", lambda _event: self.classify())

        examples = tk.Frame(main, bg=BG)
        examples.grid(row=3, sticky="w", pady=(11, 14))
        self.label(examples, "示例", 10, color=MUTED).pack(side="left", padx=(0, 9))
        for example in EXAMPLES:
            self.button(examples, example, lambda value=example: self.try_example(value)).pack(
                side="left", padx=(0, 6)
            )

        result = tk.Frame(main, bg=PANEL, padx=20, pady=12, highlightthickness=1,
                          highlightbackground=LINE)
        result.grid(row=4, sticky="nsew")
        self.label(result, "分类结果", 11, "bold", bg=PANEL).pack(anchor="w")
        self.status = self.label(result, "", 20, "bold", GREEN, PANEL)
        self.status.pack(anchor="w", pady=(3, 2))
        self.detail = self.label(result, "", 10, color=MUTED, bg=PANEL)
        self.detail.configure(wraplength=610)
        self.detail.pack(anchor="w", pady=(0, 8))

        scores = tk.Frame(result, bg=PANEL)
        scores.pack(fill="x")
        self.score_values = {}
        for col, category in enumerate(CATEGORIES):
            scores.columnconfigure(col, weight=1, uniform="score")
            tile = tk.Frame(scores, bg=BG, padx=9, pady=7)
            tile.grid(row=0, column=col, sticky="ew", padx=(0, 6 if col < 3 else 0))
            self.label(tile, category, 10, color=MUTED).pack(anchor="w")
            value = self.label(tile, "—", 12, "bold")
            value.pack(anchor="w")
            self.score_values[category] = value
        self.label(result, "类别得分显示与最高分的差值，0.00 表示排名第一。", 9,
                   color=MUTED, bg=PANEL).pack(anchor="w", pady=(7, 0))
        self.evidence = self.label(result, "", 10, color=INK, bg=PANEL)
        self.evidence.pack(anchor="w", pady=(8, 0))

        self.label(main, "杭州四分类  ·  源头分类教学演示", 9, color=MUTED).grid(
            row=5, sticky="w", pady=(10, 0)
        )
        self.clear()

    def label(self, parent, text, size, weight="normal", color=INK, bg=BG):
        return tk.Label(parent, text=text, font=self.font(size, weight), fg=color, bg=bg,
                        anchor="w", justify="left", padx=0, pady=0)

    def button(self, parent, text, command, primary=False):
        return tk.Button(
            parent, text=text, command=command, font=self.font(10, "bold" if primary else "normal"),
            bg=GREEN if primary else "#e7eee9", fg=PANEL if primary else INK,
            activebackground="#316c57" if primary else "#d8e6dc",
            activeforeground=PANEL if primary else INK,
            relief="flat", borderwidth=0, highlightthickness=1, highlightbackground=LINE,
            highlightcolor=GREEN, padx=12, pady=6, cursor="hand2",
        )

    def set_scores(self, scores=None):
        for category, label in self.score_values.items():
            label.config(text="—" if scores is None else f"{scores[category] - max(scores.values()):.2f}")

    def clear(self):
        self.input_text.set("")
        self.status.config(text="等待输入", fg=GREEN)
        self.detail.config(text="输入废弃物名称后按回车，或从上方示例选一个试试。")
        self.evidence.config(text="支持特征  —")
        self.set_scores()
        self.entry.focus_set()

    def try_example(self, name):
        self.input_text.set(name)
        self.classify()

    def classify(self):
        name = normalize(self.input_text.get())
        if not name or len(name) > 40:
            message = "请输入包含文字或数字的废弃物名称。" if not name else "名称最多 40 个字或数字。"
            self.status.config(text="请检查输入", fg="#8d5224")
            self.detail.config(text=message)
            self.evidence.config(text="支持特征  —")
            self.set_scores()
            return

        result = self.model.predict(name)
        review = result["label"] == REVIEW
        self.status.config(text=result["label"], fg="#8d5224" if review else GREEN)
        if review:
            self.detail.config(text=f"{result['reason']}。请核对投放点指引。")
            self.set_scores()
            self.evidence.config(text="支持特征  —")
        else:
            self.detail.config(text=f"前两类对数得分差为 {result['gap']:.2f}。")
            self.set_scores(result["scores"])
            evidence = "、".join(result["features"]) or "—"
            self.evidence.config(text=f"支持特征  {evidence}")


def main():
    root = tk.Tk()
    WasteApp(root, WasteClassifier(load_data()["train"]))
    root.mainloop()


if __name__ == "__main__":
    main()
