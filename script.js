const skillSelect = document.querySelector("#skillSelect");
const resetButton = document.querySelector("#resetButton");
const skillTitle = document.querySelector("#skillTitle");
const skillDescription = document.querySelector("#skillDescription");
const levelStat = document.querySelector("#levelStat");
const hoursStat = document.querySelector("#hoursStat");
const sessionsStat = document.querySelector("#sessionsStat");
const streakStat = document.querySelector("#streakStat");
const progressBar = document.querySelector("#progressBar");
const levelInput = document.querySelector("#levelInput");
const minutesInput = document.querySelector("#minutesInput");
const confidenceInput = document.querySelector("#confidenceInput");
const noteInput = document.querySelector("#noteInput");
const logButton = document.querySelector("#logButton");
const levelLabel = document.querySelector("#levelLabel");
const guidanceList = document.querySelector("#guidanceList");
const chart = document.querySelector("#chart");
const averageStat = document.querySelector("#averageStat");
const milestoneList = document.querySelector("#milestoneList");
const pathButtons = document.querySelectorAll(".path-button");

const skills = {
  coding: {
    name: "Coding",
    description: "Build programming fluency through small projects, debugging reps, and code review habits.",
    guidance: [
      "Pick one small feature and finish it end to end before starting another.",
      "After each session, write down the bug or concept that slowed you down.",
      "Read one well-written source file and copy one useful pattern into your next project."
    ],
    milestones: ["Set up a daily practice loop", "Ship a tiny project", "Explain one concept clearly", "Refactor old code", "Build without a tutorial"]
  },
  design: {
    name: "Design",
    description: "Improve visual judgment with layout studies, interface critiques, and deliberate redesigns.",
    guidance: [
      "Recreate one strong screen and notice spacing, contrast, rhythm, and hierarchy.",
      "Limit each practice session to one design problem so feedback is specific.",
      "Compare your version with the reference and record three visible differences."
    ],
    milestones: ["Collect references", "Recreate a screen", "Design a component set", "Run a critique", "Publish a polished case study"]
  },
  communication: {
    name: "Communication",
    description: "Strengthen clarity, confidence, and influence across writing, speaking, and feedback.",
    guidance: [
      "Summarize one complex idea in five sentences, then reduce it to one sentence.",
      "Practice one difficult conversation out loud before having it for real.",
      "Ask for feedback on whether your message was clear, concise, and actionable."
    ],
    milestones: ["Clarify a goal", "Write a concise update", "Practice active listening", "Lead a discussion", "Give useful feedback"]
  },
  fitness: {
    name: "Fitness",
    description: "Track consistency, progressive overload, confidence, and recovery as part of the journey.",
    guidance: [
      "Choose one repeatable workout and improve either form, reps, or time each week.",
      "Treat recovery as part of practice: sleep, mobility, and easy walks count.",
      "Log energy after sessions so progress is not only measured by intensity."
    ],
    milestones: ["Choose a routine", "Complete week one", "Improve one metric", "Protect recovery", "Maintain four steady weeks"]
  }
};

const storageKey = "skillpath-progress-v1";
let state = loadState();
let selectedSkill = state.selectedSkill || "coding";

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return { selectedSkill: "coding", progress: {} };
  try {
    return JSON.parse(saved);
  } catch {
    return { selectedSkill: "coding", progress: {} };
  }
}

function saveState() {
  state.selectedSkill = selectedSkill;
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function getProgress(skillId) {
  if (!state.progress[skillId]) {
    state.progress[skillId] = { level: 25, confidence: 3, sessions: [] };
  }
  return state.progress[skillId];
}

function getLevelName(level) {
  if (level >= 85) return "Advanced";
  if (level >= 60) return "Capable";
  if (level >= 35) return "Building";
  return "Beginner";
}

function getTotalMinutes(progress) {
  return progress.sessions.reduce((total, session) => total + session.minutes, 0);
}

function formatPracticeTime(minutes) {
  if (minutes < 60) return `${minutes}m`;
  return `${(minutes / 60).toFixed(1)}h`;
}

function getStreak(progress) {
  const uniqueDays = [...new Set(progress.sessions.map((session) => session.date))].sort().reverse();
  if (!uniqueDays.length) return 0;

  let streak = 0;
  const today = new Date();
  for (const day of uniqueDays) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - streak);
    const expectedValue = expected.toISOString().slice(0, 10);
    if (day !== expectedValue) break;
    streak += 1;
  }
  return streak;
}

function renderOptions() {
  skillSelect.replaceChildren();
  Object.entries(skills).forEach(([id, skill]) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = skill.name;
    skillSelect.append(option);
  });
  skillSelect.value = selectedSkill;
}

function renderDashboard() {
  const skill = skills[selectedSkill];
  const progress = getProgress(selectedSkill);
  const totalMinutes = getTotalMinutes(progress);
  const sessionCount = progress.sessions.length;
  const averageMinutes = sessionCount ? Math.round(totalMinutes / sessionCount) : 0;

  skillTitle.textContent = skill.name;
  skillDescription.textContent = skill.description;
  levelInput.value = progress.level;
  confidenceInput.value = progress.confidence;
  levelStat.textContent = `${progress.level}%`;
  hoursStat.textContent = formatPracticeTime(totalMinutes);
  sessionsStat.textContent = sessionCount;
  streakStat.textContent = getStreak(progress);
  progressBar.style.width = `${progress.level}%`;
  levelLabel.textContent = `${getLevelName(progress.level)} · ${progress.confidence}/5`;
  averageStat.textContent = `${averageMinutes} min avg`;

  renderGuidance(skill);
  renderChart(progress);
  renderMilestones(skill, progress);
  saveState();
}

function renderGuidance(skill) {
  guidanceList.replaceChildren();
  skill.guidance.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    guidanceList.append(li);
  });
}

function renderChart(progress) {
  chart.replaceChildren();
  const recent = progress.sessions.slice(-7);
  const values = recent.length ? recent : [{ minutes: 0, date: "Start" }];
  const maxMinutes = Math.max(...values.map((session) => session.minutes), 60);

  values.forEach((session) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    const fill = document.createElement("span");
    fill.style.height = `${Math.max(8, (session.minutes / maxMinutes) * 170)}px`;
    const label = document.createElement("small");
    label.textContent = session.date === "Start" ? "Start" : `${session.minutes}m`;
    bar.append(fill, label);
    chart.append(bar);
  });
}

function renderMilestones(skill, progress) {
  milestoneList.replaceChildren();
  const completed = Math.min(skill.milestones.length, Math.floor(progress.level / 20));
  skill.milestones.forEach((milestone, index) => {
    const item = document.createElement("div");
    item.className = `milestone ${index < completed ? "is-done" : ""}`;
    const marker = document.createElement("strong");
    marker.textContent = index < completed ? "✓" : index + 1;
    const text = document.createElement("p");
    text.textContent = milestone;
    item.append(marker, text);
    milestoneList.append(item);
  });
}

function addSession() {
  const progress = getProgress(selectedSkill);
  const minutes = Number(minutesInput.value) || 30;
  const today = new Date().toISOString().slice(0, 10);

  progress.level = Number(levelInput.value);
  progress.confidence = Number(confidenceInput.value);
  progress.sessions.push({
    date: today,
    minutes,
    note: noteInput.value.trim()
  });
  noteInput.value = "";
  renderDashboard();
}

renderOptions();
renderDashboard();

skillSelect.addEventListener("change", (event) => {
  selectedSkill = event.target.value;
  renderDashboard();
});

levelInput.addEventListener("input", () => {
  getProgress(selectedSkill).level = Number(levelInput.value);
  renderDashboard();
});

confidenceInput.addEventListener("input", () => {
  getProgress(selectedSkill).confidence = Number(confidenceInput.value);
  renderDashboard();
});

logButton.addEventListener("click", addSession);

pathButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedSkill = button.dataset.skill;
    skillSelect.value = selectedSkill;
    renderDashboard();
    document.querySelector("#tracker").scrollIntoView({ behavior: "smooth" });
  });
});

resetButton.addEventListener("click", () => {
  state.progress[selectedSkill] = { level: 25, confidence: 3, sessions: [] };
  noteInput.value = "";
  renderDashboard();
});