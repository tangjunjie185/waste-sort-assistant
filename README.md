# 生活垃圾分类助手

《人工智能基础与应用》课程作品。输入一件废弃物的名称，工具按杭州生活垃圾四分类给出可回收物、易腐垃圾、有害垃圾或其他垃圾的建议。它面向宿舍、食堂和校园公共空间的源头分类教学，帮助理解名称、材质和污染状态会怎样影响投放选择。

[打开网页版](https://tangjunjie185.github.io/waste-sort-assistant/) · [GitHub 源码](https://github.com/tangjunjie185/waste-sort-assistant)

## 使用网页版

- 输入「空汽水易拉罐」后按回车或点击「开始分类」，可查看类别、四类相对得分和支持特征。
- 点击示例「奶茶杯」，可看到补充材质或污染状态的提示。输入「废旧沙发」会提示查询大件垃圾收运指引。
- 点击「清空」可重新查询。名称须包含文字或数字，清洗后最多 40 个字或数字。

网页使用原生 HTML、CSS 和 JavaScript。页面加载教学数据后，在浏览器中训练模型和执行分类，查询内容由浏览器本地处理。

### 本地运行

在项目根目录用 Python 3.10 或更新版本启动本地服务器，再打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

### GitHub Pages 发布

把项目根目录的内容上传到 GitHub 仓库的 `main` 分支，保留 `docs/.nojekyll`。在仓库的 **Settings → Pages** 选择 **Deploy from a branch**，分支选 `main`，文件夹选 `/docs`。部署完成后，从 Pages 设置里复制实际网页链接。仓库链接和网页链接分别用于查看源文件和打开作品。[GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 分类方法

把名称统一字符形式、转换大小写，并去掉标点与空白，提取单字和相邻双字。使用带加一平滑的多项式朴素贝叶斯，按各类对数得分排序。已见特征少于两种、前两类得分差小于 1.0，或遇到预设的含糊名称和常见大件名称时，提示人工确认。界面的相对得分是各类得分与最高分的差值。

## 源文件和复现实验

| 路径 | 内容 |
| --- | --- |
| `docs/index.html`、`docs/styles.css`、`docs/app.mjs` | 网页、样式、查询交互和输入验证 |
| `docs/classifier.mjs` | 浏览器中的文本处理、模型训练、预测与人工确认规则 |
| `docs/data/waste_data.tsv` | 网页和 Python 实验共用的数据。训练 80 条，开发 15 条，留出 24 条，边界诊断 8 条 |
| `desktop/waste_app.pyw`、`desktop/waste_model.py` | Python 桌面原型及模型 |
| `desktop/evaluate.py`、`desktop/evaluation.json` | 评估脚本和逐条结果 |

```powershell
python desktop/evaluate.py
python -X utf8 desktop/evaluate.py --json
python desktop/waste_app.pyw
```

桌面版需安装带 Tkinter 的 Python。最终版在 24 条留出样本中正确自动归类 22 条，2 条转人工。边界诊断集参与修订，回测命中数由 5/8 提升到 7/8。

## 数据口径与适用场景

样本是按杭州四分类口径编写的教学数据。大件规则覆盖少量常见名称。实际投放请以物品材质、污染状态和当地投放点指引为准。[杭州市政府网站刊载的分类指南解读](https://hzmm.hangzhou.gov.cn/art/2020/6/10/art_1229702313_1143.html)
