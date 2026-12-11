// Load independently from the lookup so the quiz also works when opened from disk.
(() => {
  const questions = [
    { item: "鸡蛋壳", category: "易腐垃圾", reason: "鸡蛋壳是厨房产生的易腐食材废料。" },
    { item: "榴莲壳", category: "其他垃圾", reason: "榴莲外壳又厚又硬，按其他垃圾投放。" },
    { item: "干净快递纸箱", category: "可回收物", reason: "干净纸箱可以回收利用，压平后按纸类指引投放。" },
    { item: "废旧荧光灯管", category: "有害垃圾", reason: "废旧荧光灯管要送到有害垃圾收集点，避免打碎。" },
  ];
  const find = (id) => document.getElementById(id);
  const start = find("quiz-start");
  const round = find("quiz-round");
  const progress = find("quiz-progress");
  const question = find("quiz-question");
  const options = find("quiz-options");
  const answers = [...options.querySelectorAll("button")];
  const feedback = find("quiz-feedback");
  const next = find("quiz-next");
  let current = 0;
  let score = 0;
  let answered = false;

  function showQuestion() {
    const item = questions[current];
    answered = false;
    progress.textContent = `第 ${current + 1} 题，共 ${questions.length} 题`;
    question.textContent = `「${item.item}」应该投哪一类？`;
    feedback.textContent = "";
    options.hidden = false;
    next.hidden = true;
    next.textContent = current === questions.length - 1 ? "查看成绩" : "下一题";
    for (const button of answers) {
      button.removeAttribute("aria-disabled");
      button.removeAttribute("aria-describedby");
      button.removeAttribute("tabindex");
      delete button.dataset.answer;
    }
    question.focus();
  }

  function startQuiz() {
    current = 0;
    score = 0;
    start.hidden = true;
    round.hidden = false;
    showQuestion();
  }

  options.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || answered) return;
    answered = true;
    const { category, reason } = questions[current];
    const correct = button.textContent === category;
    if (correct) score += 1;
    for (const option of answers) {
      option.setAttribute("aria-disabled", "true");
      option.setAttribute("aria-describedby", "quiz-feedback");
      if (option !== button) option.tabIndex = -1;
      if (option.textContent === category) option.dataset.answer = "correct";
    }
    if (!correct) button.dataset.answer = "selected";
    feedback.textContent = correct ? `答对了！${reason}` : `正确分类是${category}。${reason}`;
    next.hidden = false;
  });

  next.addEventListener("click", () => {
    if (current === questions.length) {
      startQuiz();
      return;
    }
    current += 1;
    if (current < questions.length) {
      showQuestion();
      return;
    }
    progress.textContent = "挑战完成";
    question.textContent = `答对了 ${score} 道题，共 ${questions.length} 道。`;
    options.hidden = true;
    feedback.textContent = "";
    next.textContent = "再玩一次";
    question.focus();
  });

  start.addEventListener("click", startQuiz);
  start.hidden = false;
})();
