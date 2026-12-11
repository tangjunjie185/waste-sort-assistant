# 生活垃圾分类助手

《人工智能基础与应用》课程作品。输入一件废弃物的名称，工具按杭州生活垃圾四分类给出可回收物、易腐垃圾、有害垃圾或其他垃圾的建议。它面向宿舍、食堂和校园公共空间的源头分类教学，帮助理解名称、材质和污染状态会怎样影响投放选择。

[打开网页版](https://tangjunjie185.github.io/waste-sort-assistant/) · [GitHub 源码](https://github.com/tangjunjie185/waste-sort-assistant)

## 使用网页版

- 输入「空汽水易拉罐」即可查看分类建议。输入停顿 200 毫秒后更新结果，回车可立即查询。查询词保存在地址栏的 `?q=` 中，点击示例或按回车确认的查询可用浏览器前进和后退恢复。
- 点击「外卖盒」或「奶茶杯」示例，选择容器材质、油污和残留情况，再查看容器和残留物的投放建议。输入「废旧沙发」会提示查询大件垃圾收运指引。
- 点击「清空」可重新查询。名称须包含文字或数字，清洗后最多 40 个字或数字。

- 低匹配度时可以点选相近条目。选择「分错了」可在当前浏览器中保存纠错，再导出 JSON。
- 首页下方的「校园分类小挑战」提供四道题，包含即时解析和本轮成绩。
- 展开「方法与数据」可在浏览器里重算原始四个划分的准确率和拒识结果，查看 SVG 图表并导出包含矩阵、阈值扫描和消融对比的 JSON。
- 「分类练习室」聚合十题闯关、拖拽分桶、随机题、错题本和今日小知识。选择不限时可取消倒计时。成绩和错题保存在当前浏览器，支持下载成绩 PNG 或导出错题 JSON。
- 展开「分类速查」的四张知识卡，可查看投放要求、易错点与处理去向。易混对照和特殊品类指引列在主查询区下方，来源与最近核验日期在页脚。

网页使用原生 HTML、CSS 和 JavaScript，查询内容与纠错均在浏览器本地处理。

### 本地运行

直接双击 `docs/index.html` 即可使用。若要模拟 GitHub Pages 的 HTTP 加载方式，也可在项目根目录用 Python 3.10 或更新版本启动预览，再打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

### GitHub Pages 发布

把项目根目录的内容上传到 GitHub 仓库的 `main` 分支，保留 `docs/.nojekyll`。在仓库的 **Settings → Pages** 选择 **Deploy from a branch**，分支选 `main`，文件夹选 `/docs`。部署完成后，从 Pages 设置里复制实际网页链接。仓库链接和网页链接分别用于查看源文件和打开作品。[GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 分类方法

网页版先统一字符形式、归一别名，再提取单字和相邻双字。使用带加一平滑的多项式朴素贝叶斯，对已命中的标准词条增加权重，然后用 softmax 将四类得分转换为总和为 100% 的文字匹配度。线索不足时，用编辑距离召回三个相近词条。含糊名称和大件仍给出核对提示。

网页版的外卖盒和奶茶杯使用追问规则。容器有残留时，页面先提示倒空并分开处理。轻微油迹和明显油污对应不同的处理建议，拿不准材质时提示核对投放点的回收标识。规则参考杭州 2026 年的低值回收口径。[杭州垃圾分类新规解读](https://ori.hangzhou.com.cn/ornews/content/2026-08/18/content_9283362.htm)

## 源文件和复现实验

| 路径 | 内容 |
| --- | --- |
| `docs/index.html`、`docs/styles.css`、`docs/app.mjs` | 网页、样式、查询交互和输入验证 |
| `docs/classifier.mjs` | 浏览器中的文本处理、模型训练、预测与人工确认规则 |
| `docs/packaging.mjs` | 外卖盒、奶茶杯的识别和追问建议 |
| `docs/data/waste_data.tsv` | 网页训练 241 条，包含桌面版原来的 80 条训练样本；桌面开发 15 条、留出 24 条、边界诊断 8 条 |
| `docs/data/aliases.tsv` | 75 个常用别名对应的标准词条 |
| `docs/data/knowledge.tsv` | 每日小知识的显示文字与出处 |
| `docs/data/file-data.js` | 双击打开时读取的原始 TSV 对照表。修改 TSV 时同步这份内容 |
| `desktop/waste_app.pyw`、`desktop/waste_model.py` | Python 桌面原型及模型 |
| `desktop/evaluate.py`、`desktop/evaluation.json` | 评估脚本和逐条结果 |

```powershell
python desktop/evaluate.py
python -X utf8 desktop/evaluate.py --json
python desktop/waste_app.pyw
```

桌面版需安装带 Tkinter 的 Python。原桌面实验在 24 条留出样本中正确自动归类 22 条，2 条转人工。边界诊断集参与修订，回测命中数由 5/8 提升到 7/8。网页扩充词条使用 `train_web` 标记，桌面评估仍使用原训练集。

## 数据口径与适用场景

样本是按杭州四分类口径编写的教学数据。大件规则覆盖少量常见名称。实际投放请以物品材质、污染状态和当地投放点指引为准。[杭州市政府网站刊载的分类指南解读](https://hzmm.hangzhou.gov.cn/art/2020/6/10/art_1229702313_1143.html) · [浙江省生活垃圾分类指导目录](https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web3112/site/attach/0/de09aac87e6b42d587d0a3e176c25d0c.pdf)
