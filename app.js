"use strict";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const formatPct = (value) => `${Math.round(value)}%`;
const monthNames = ["1 月", "2 月", "3 月", "4 月", "5 月", "6 月", "7 月", "8 月", "9 月", "10 月", "11 月", "12 月"];

const resourcesMeta = [
  ["industry", "工业"],
  ["research", "科研"],
  ["logistics", "补给"],
  ["influence", "影响"],
  ["stability", "稳定"],
  ["orbital", "轨道"]
];

const regions = [
  { id: "western_europe", name: "西欧", theater: "欧洲战区", x: 0.47, y: 0.37, control: 72, resistance: 30, industry: 20, research: 10, logistics: 18, importance: 1.15, neighbors: ["britain", "eastern_front", "north_africa", "italy"], battle: "fall_france" },
  { id: "britain", name: "不列颠", theater: "北海与英伦", x: 0.42, y: 0.31, control: 18, resistance: 58, industry: 12, research: 14, logistics: 12, importance: 1.05, neighbors: ["western_europe", "atlantic"], battle: "battle_britain" },
  { id: "eastern_front", name: "东线", theater: "欧亚大陆", x: 0.56, y: 0.35, control: 40, resistance: 64, industry: 22, research: 9, logistics: 11, importance: 1.25, neighbors: ["western_europe", "middle_east", "asia_mainland"], battle: "stalingrad" },
  { id: "north_africa", name: "北非", theater: "地中海", x: 0.48, y: 0.52, control: 42, resistance: 44, industry: 8, research: 4, logistics: 9, importance: 0.82, neighbors: ["western_europe", "middle_east", "italy"], battle: "el_alamein" },
  { id: "italy", name: "意大利", theater: "地中海", x: 0.50, y: 0.43, control: 62, resistance: 36, industry: 9, research: 4, logistics: 10, importance: 0.78, neighbors: ["western_europe", "north_africa"], battle: "monte_cassino" },
  { id: "atlantic", name: "大西洋航线", theater: "海上交通线", x: 0.31, y: 0.42, control: 30, resistance: 40, industry: 7, research: 5, logistics: 18, importance: 0.94, neighbors: ["britain", "americas", "western_europe"], battle: "atlantic_convoys" },
  { id: "pacific", name: "太平洋", theater: "海空战区", x: 0.77, y: 0.50, control: 44, resistance: 46, industry: 10, research: 7, logistics: 16, importance: 1.04, neighbors: ["asia_mainland", "americas", "australia"], battle: "midway" },
  { id: "asia_mainland", name: "东亚大陆", theater: "亚洲大陆", x: 0.69, y: 0.43, control: 51, resistance: 68, industry: 18, research: 8, logistics: 12, importance: 1.16, neighbors: ["eastern_front", "pacific", "middle_east"], battle: "burma" },
  { id: "middle_east", name: "中东", theater: "能源走廊", x: 0.57, y: 0.52, control: 34, resistance: 52, industry: 9, research: 5, logistics: 14, importance: 0.88, neighbors: ["north_africa", "eastern_front", "asia_mainland"], battle: "caucasus" },
  { id: "americas", name: "美洲工业圈", theater: "西半球", x: 0.20, y: 0.44, control: 8, resistance: 70, industry: 30, research: 22, logistics: 20, importance: 1.38, neighbors: ["atlantic", "pacific"], battle: "operation_overlord" },
  { id: "australia", name: "澳洲基地群", theater: "南太平洋", x: 0.78, y: 0.69, control: 22, resistance: 48, industry: 8, research: 6, logistics: 10, importance: 0.72, neighbors: ["pacific"], battle: "guadalcanal" },
  { id: "polar_orbit", name: "极地与轨道", theater: "近未来", x: 0.54, y: 0.18, control: 0, resistance: 20, industry: 6, research: 18, logistics: 8, importance: 0.86, neighbors: ["eastern_front", "americas"], battle: null }
];

const battles = [
  { id: "fall_france", name: "法国战役", date: "1940", region: "western_europe", unlock: 3, difficulty: 42, reward: "工业 +10", text: "高速机动作战考验西欧正面。", resolved: false },
  { id: "battle_britain", name: "不列颠空战", date: "1940", region: "britain", unlock: 4, difficulty: 62, reward: "科研 +12", text: "制空权决定海峡两岸的主动权。", resolved: false },
  { id: "atlantic_convoys", name: "大西洋护航战", date: "1941", region: "atlantic", unlock: 6, difficulty: 55, reward: "补给上限 +8", text: "潜航、雷达与护航体系的消耗战。", resolved: false },
  { id: "caucasus", name: "高加索攻势", date: "1942", region: "middle_east", unlock: 9, difficulty: 58, reward: "工业 +8", text: "能源走廊牵动东线与中东局势。", resolved: false },
  { id: "midway", name: "中途岛海战", date: "1942", region: "pacific", unlock: 10, difficulty: 68, reward: "太平洋控制 +12", text: "航母机动与侦察优势将决定海上命运。", resolved: false },
  { id: "el_alamein", name: "阿拉曼战役", date: "1942", region: "north_africa", unlock: 10, difficulty: 54, reward: "地中海补给 +10", text: "沙漠补给线比装甲矛头更脆弱。", resolved: false },
  { id: "stalingrad", name: "斯大林格勒战役", date: "1942", region: "eastern_front", unlock: 12, difficulty: 76, reward: "东线控制 +16", text: "城市、冬季与漫长补给线构成惨烈压力。", resolved: false },
  { id: "guadalcanal", name: "瓜岛战役", date: "1942", region: "australia", unlock: 13, difficulty: 52, reward: "南太平洋据点 +10", text: "岛屿机场与海上夜战塑造南太平洋节奏。", resolved: false },
  { id: "monte_cassino", name: "卡西诺山战役", date: "1944", region: "italy", unlock: 18, difficulty: 57, reward: "稳定 +6", text: "山地防线与后勤交通节点的拉锯。", resolved: false },
  { id: "operation_overlord", name: "诺曼底登陆", date: "1944", region: "americas", unlock: 19, difficulty: 82, reward: "盟军反攻受挫", text: "两栖投送与空海支援构成决定性威胁。", resolved: false }
];

const techs = [
  { id: "radio_coordination", name: "无线电协同", era: "战争", cost: 34, prereq: null, effect: "战役胜率 +7", progress: 0, unlocked: false },
  { id: "deep_logistics", name: "深层补给网", era: "战争", cost: 48, prereq: "radio_coordination", effect: "每季度补给 +6", progress: 0, unlocked: false },
  { id: "jet_airframes", name: "喷气式机队", era: "战争", cost: 62, prereq: "radio_coordination", effect: "空海战役胜率 +8", progress: 0, unlocked: false },
  { id: "stability_bureau", name: "重建监察署", era: "秩序", cost: 72, prereq: "deep_logistics", effect: "反抗压力增长降低", progress: 0, unlocked: false },
  { id: "orbital_industry", name: "轨道工业", era: "秩序", cost: 92, prereq: "jet_airframes", effect: "开放轨道工程", progress: 0, unlocked: false },
  { id: "cyber_planning", name: "控制论计划局", era: "秩序", cost: 108, prereq: "stability_bureau", effect: "工业与科研产出 +10%", progress: 0, unlocked: false },
  { id: "fusion_drive", name: "聚变推进", era: "太空", cost: 146, prereq: "orbital_industry", effect: "开放火星船团", progress: 0, unlocked: false },
  { id: "mars_habitats", name: "火星栖居群", era: "太空", cost: 172, prereq: "fusion_drive", effect: "完成殖民目标", progress: 0, unlocked: false }
];

const worldShapes = [
  { color: "rgba(92, 105, 84, 0.20)", points: [[0.09, 0.28], [0.18, 0.22], [0.28, 0.28], [0.31, 0.39], [0.24, 0.50], [0.15, 0.49], [0.08, 0.40]] },
  { color: "rgba(108, 92, 72, 0.18)", points: [[0.26, 0.55], [0.33, 0.61], [0.32, 0.78], [0.25, 0.88], [0.20, 0.74], [0.21, 0.62]] },
  { color: "rgba(122, 111, 81, 0.22)", points: [[0.38, 0.27], [0.50, 0.21], [0.72, 0.25], [0.84, 0.36], [0.77, 0.49], [0.60, 0.48], [0.54, 0.62], [0.43, 0.57], [0.39, 0.43]] },
  { color: "rgba(96, 110, 82, 0.19)", points: [[0.48, 0.51], [0.58, 0.56], [0.59, 0.74], [0.52, 0.83], [0.44, 0.70], [0.43, 0.57]] },
  { color: "rgba(125, 105, 76, 0.20)", points: [[0.73, 0.65], [0.83, 0.66], [0.88, 0.73], [0.83, 0.80], [0.72, 0.77], [0.69, 0.70]] }
];

const state = {
  monthIndex: 0,
  phase: "war",
  selectedRegion: "western_europe",
  activeResearch: "radio_coordination",
  auto: false,
  victory: false,
  resources: {
    industry: 56,
    research: 28,
    logistics: 44,
    influence: 25,
    stability: 48,
    unrest: 24,
    orbital: 0
  },
  mars: 0,
  logs: [
    { type: "critical", text: "原型设定：你指挥的是架空反乌托邦政权；游戏不使用现实极端主义符号，也不美化迫害。" },
    { type: "success", text: "1939 年 9 月：欧洲战云压境，第一批历史战役节点已进入战略日程。" }
  ]
};

const canvas = document.getElementById("warCanvas");
const ctx = canvas.getContext("2d", { alpha: false });
const tooltip = document.getElementById("mapTooltip");
const els = {
  resourceStrip: document.getElementById("resourceStrip"),
  phaseLabel: document.getElementById("phaseLabel"),
  dateLabel: document.getElementById("dateLabel"),
  advanceBtn: document.getElementById("advanceBtn"),
  autoBtn: document.getElementById("autoBtn"),
  globalControlPill: document.getElementById("globalControlPill"),
  globalControlValue: document.getElementById("globalControlValue"),
  globalControlBar: document.getElementById("globalControlBar"),
  stabilityValue: document.getElementById("stabilityValue"),
  stabilityBar: document.getElementById("stabilityBar"),
  unrestValue: document.getElementById("unrestValue"),
  unrestBar: document.getElementById("unrestBar"),
  objectiveState: document.getElementById("objectiveState"),
  objectiveList: document.getElementById("objectiveList"),
  eventFeed: document.getElementById("eventFeed"),
  regionName: document.getElementById("regionName"),
  regionTheater: document.getElementById("regionTheater"),
  regionStats: document.getElementById("regionStats"),
  actionGrid: document.getElementById("actionGrid"),
  battleList: document.getElementById("battleList"),
  battleCount: document.getElementById("battleCount"),
  techList: document.getElementById("techList"),
  activeResearchLabel: document.getElementById("activeResearchLabel")
};

let hoverRegion = null;
let lastAutoTick = 0;
let lastFrame = performance.now();
let fpsSamples = [];

function dateParts() {
  const total = 8 + state.monthIndex * 3;
  const year = 1939 + Math.floor(total / 12);
  const month = total % 12;
  return { year, month };
}

function weightedControl() {
  const totalWeight = regions.reduce((sum, region) => sum + region.importance, 0);
  return regions.reduce((sum, region) => sum + region.control * region.importance, 0) / totalWeight;
}

function techUnlocked(id) {
  return techs.some((tech) => tech.id === id && tech.unlocked);
}

function battleByRegion(regionId) {
  return battles.find((battle) => battle.region === regionId && !battle.resolved && state.monthIndex >= battle.unlock);
}

function selectedRegion() {
  return regions.find((region) => region.id === state.selectedRegion) || regions[0];
}

function battleStatus(battle) {
  if (battle.resolved) return "resolved";
  if (state.monthIndex >= battle.unlock) return "active";
  return "locked";
}

function addLog(text, type = "") {
  state.logs.unshift({ text, type });
  state.logs = state.logs.slice(0, 10);
}

function spend(costs) {
  const ok = Object.entries(costs).every(([key, value]) => state.resources[key] >= value);
  if (!ok) return false;
  Object.entries(costs).forEach(([key, value]) => {
    state.resources[key] -= value;
  });
  return true;
}

function gain(values) {
  Object.entries(values).forEach(([key, value]) => {
    state.resources[key] = clamp(state.resources[key] + value, 0, key === "stability" || key === "unrest" ? 100 : 999);
  });
}

function operationScore(region, battle = null) {
  let score = 32 + state.resources.logistics * 0.36 + region.control * 0.22 - region.resistance * 0.18;
  if (techUnlocked("radio_coordination")) score += 7;
  if (techUnlocked("deep_logistics")) score += 6;
  if (techUnlocked("jet_airframes") && ["britain", "pacific", "atlantic", "australia"].includes(region.id)) score += 8;
  if (state.phase !== "war") score += 9;
  if (battle) score -= battle.difficulty * 0.32;
  return clamp(score, 8, 92);
}

function executeOffensive(regionId = state.selectedRegion) {
  const region = regions.find((item) => item.id === regionId);
  if (!region) return;
  const battle = battleByRegion(region.id);
  if (!spend({ industry: 12, logistics: 10 })) {
    addLog("工业或补给不足，攻势被参谋部搁置。", "critical");
    renderUI();
    return;
  }

  const score = operationScore(region, battle);
  const roll = 12 + Math.random() * 88;
  const margin = score - roll;
  const win = margin >= -6;
  if (win) {
    const delta = clamp(10 + margin * 0.16 + Math.random() * 8, 6, 22);
    region.control = clamp(region.control + delta, 0, 100);
    region.resistance = clamp(region.resistance - 3 - Math.random() * 4, 8, 90);
    gain({ influence: 4, stability: 1, unrest: battle ? 1 : 2 });
    if (battle) {
      battle.resolved = true;
      applyBattleReward(battle, region);
      addLog(`${battle.name}：战役达成，${region.name}控制提升至 ${formatPct(region.control)}。`, "success");
    } else {
      addLog(`${region.name}攻势推进，控制提升至 ${formatPct(region.control)}。`, "success");
    }
  } else {
    const loss = clamp(5 + Math.abs(margin) * 0.12, 4, 15);
    region.control = clamp(region.control - loss, 0, 100);
    region.resistance = clamp(region.resistance + 4, 10, 96);
    gain({ unrest: 5 });
    state.resources.stability = clamp(state.resources.stability - 3, 0, 100);
    addLog(`${region.name}攻势受挫，补给线过长导致控制跌至 ${formatPct(region.control)}。`, "critical");
  }
  checkPhaseTransitions();
  renderUI();
}

function applyBattleReward(battle, region) {
  if (battle.id === "fall_france") gain({ industry: 10 });
  if (battle.id === "battle_britain") gain({ research: 12 });
  if (battle.id === "atlantic_convoys") gain({ logistics: 8 });
  if (battle.id === "caucasus") gain({ industry: 8 });
  if (battle.id === "midway") region.control = clamp(region.control + 12, 0, 100);
  if (battle.id === "el_alamein") gain({ logistics: 10 });
  if (battle.id === "stalingrad") region.control = clamp(region.control + 16, 0, 100);
  if (battle.id === "guadalcanal") region.control = clamp(region.control + 10, 0, 100);
  if (battle.id === "monte_cassino") gain({ stability: 6 });
  if (battle.id === "operation_overlord") {
    gain({ influence: 12, stability: 4 });
    regions.find((item) => item.id === "western_europe").control = clamp(regions.find((item) => item.id === "western_europe").control + 9, 0, 100);
  }
}

function reinforceRegion() {
  const region = selectedRegion();
  if (!spend({ industry: 8 })) {
    addLog("工业储备不足，无法整编补给。", "critical");
  } else {
    region.logistics = clamp(region.logistics + 5, 0, 40);
    gain({ logistics: 8 });
    addLog(`${region.name}补给枢纽扩建完成。`, "success");
  }
  renderUI();
}

function pacifyRegion() {
  const region = selectedRegion();
  if (!spend({ influence: 8, industry: 5 })) {
    addLog("影响力或工业不足，重建计划无法执行。", "critical");
  } else {
    region.resistance = clamp(region.resistance - 12, 0, 100);
    gain({ stability: 4, unrest: -5 });
    addLog(`${region.name}民生重建降低了反抗压力。`, "success");
  }
  renderUI();
}

function mobilizeIndustry() {
  gain({ industry: 14, logistics: -2, unrest: 2 });
  addLog("战时工业动员完成，短期产能上升。");
  renderUI();
}

function intelligenceOperation() {
  if (!spend({ influence: 6 })) {
    addLog("影响力不足，情报行动取消。", "critical");
  } else {
    const region = selectedRegion();
    region.resistance = clamp(region.resistance - 6, 0, 100);
    gain({ research: 5 });
    addLog(`${region.name}情报网削弱了盟军反制。`, "success");
  }
  renderUI();
}

function buildOrbital() {
  if (!techUnlocked("orbital_industry")) {
    addLog("需要先完成“轨道工业”。", "critical");
    renderUI();
    return;
  }
  if (!spend({ industry: 24, research: 12, logistics: 14 })) {
    addLog("轨道工程资源不足。", "critical");
    renderUI();
    return;
  }
  gain({ orbital: 18, stability: 1 });
  addLog("轨道工厂模块入轨，近未来阶段正在成形。", "space");
  checkPhaseTransitions();
  renderUI();
}

function launchMarsConvoy() {
  if (!techUnlocked("fusion_drive")) {
    addLog("需要先完成“聚变推进”。", "critical");
    renderUI();
    return;
  }
  if (!spend({ orbital: 24, industry: 20, research: 14 })) {
    addLog("火星船团资源不足。", "critical");
    renderUI();
    return;
  }
  state.mars = clamp(state.mars + 22, 0, 100);
  addLog(`火星船团窗口开启，殖民进度达到 ${formatPct(state.mars)}。`, "space");
  checkPhaseTransitions();
  renderUI();
}

function selectResearch(id) {
  const tech = techs.find((item) => item.id === id);
  if (!tech || tech.unlocked || !canResearch(tech)) return;
  state.activeResearch = id;
  addLog(`科研项目切换为“${tech.name}”。`);
  renderUI();
}

function boostResearch(id) {
  const tech = techs.find((item) => item.id === id);
  if (!tech || tech.unlocked || !canResearch(tech)) return;
  if (!spend({ research: 10 })) {
    addLog("科研点不足，无法加速项目。", "critical");
    renderUI();
    return;
  }
  tech.progress += 18;
  addLog(`“${tech.name}”获得额外研究投入。`, "success");
  completeTechs();
  renderUI();
}

function canResearch(tech) {
  return !tech.prereq || techUnlocked(tech.prereq);
}

function completeTechs() {
  techs.forEach((tech) => {
    if (!tech.unlocked && tech.progress >= tech.cost) {
      tech.unlocked = true;
      tech.progress = tech.cost;
      addLog(`科技完成：“${tech.name}”。${tech.effect}`, tech.era === "太空" ? "space" : "success");
      if (tech.id === "orbital_industry") {
        const polar = regions.find((region) => region.id === "polar_orbit");
        polar.control = Math.max(polar.control, 22);
      }
    }
  });
}

function advanceQuarter() {
  state.monthIndex += 1;
  const global = weightedControl();
  const controlledIndustry = regions.reduce((sum, region) => sum + region.industry * region.control / 100, 0);
  const controlledResearch = regions.reduce((sum, region) => sum + region.research * region.control / 100, 0);
  const cyberBonus = techUnlocked("cyber_planning") ? 1.1 : 1;
  const logisticsBonus = techUnlocked("deep_logistics") ? 6 : 0;
  const stabilityDrag = Math.max(0, 52 - state.resources.stability) * 0.08;

  gain({
    industry: Math.round((8 + controlledIndustry * 0.38) * cyberBonus - stabilityDrag),
    research: Math.round((5 + controlledResearch * 0.34) * cyberBonus),
    logistics: Math.round(6 + logisticsBonus + global * 0.035),
    influence: Math.round(3 + global * 0.03),
    unrest: Math.round(2 + Math.max(0, 55 - global) * 0.035 - (techUnlocked("stability_bureau") ? 1.5 : 0)),
    stability: Math.round(global * 0.025 - state.resources.unrest * 0.035)
  });

  const active = techs.find((tech) => tech.id === state.activeResearch && !tech.unlocked && canResearch(tech));
  if (active) {
    active.progress += Math.round(10 + controlledResearch * 0.08);
    completeTechs();
  }

  enemyPressure();
  activateHistoricalPulse();
  checkPhaseTransitions();
  const { year, month } = dateParts();
  addLog(`${year} 年 ${monthNames[month]}：季度结算完成，工业与科研已入账。`);
  renderUI();
}

function enemyPressure() {
  const contested = regions.filter((region) => region.control < 70 && region.id !== "polar_orbit");
  const pressureCount = state.phase === "war" ? 2 : 1;
  for (let i = 0; i < pressureCount; i += 1) {
    const region = contested[Math.floor(Math.random() * contested.length)];
    if (!region) continue;
    const activeBattle = battleByRegion(region.id);
    const pressure = (activeBattle ? 4.2 : 2.5) + Math.random() * 2.2;
    region.control = clamp(region.control - pressure, 0, 100);
    region.resistance = clamp(region.resistance + 2.2, 0, 100);
  }
}

function activateHistoricalPulse() {
  const newlyActive = battles.filter((battle) => !battle.resolved && state.monthIndex === battle.unlock);
  newlyActive.forEach((battle) => {
    addLog(`${battle.date}：${battle.name}成为关键历史战役节点。`, "critical");
  });
}

function checkPhaseTransitions() {
  const global = weightedControl();
  if (state.phase === "war" && global >= 78) {
    state.phase = "order";
    gain({ stability: 10, influence: 18, unrest: -8 });
    addLog("二战阶段结束：黑曜秩序建立，全球进入高压重建与太空竞逐阶段。", "success");
  }
  if (state.phase === "order" && state.resources.orbital >= 100 && techUnlocked("orbital_industry")) {
    state.phase = "space";
    addLog("近地轨道工业闭环完成，火星殖民成为最高目标。", "space");
  }
  if (!state.victory && state.mars >= 100 && techUnlocked("mars_habitats")) {
    state.victory = true;
    addLog("火星第一座永久栖居群上线。你仍可继续统治这个反乌托邦秩序。", "space");
  }
}

function phaseTitle() {
  if (state.victory) return "火星殖民后";
  if (state.phase === "space") return "火星殖民阶段";
  if (state.phase === "order") return "黑曜秩序阶段";
  return "二战阶段";
}

function renderUI() {
  const { year, month } = dateParts();
  const global = weightedControl();
  els.phaseLabel.textContent = phaseTitle();
  els.dateLabel.textContent = `${year} 年 ${monthNames[month]}`;
  els.globalControlPill.textContent = global >= 78 ? "霸权" : "争夺中";
  els.globalControlValue.textContent = formatPct(global);
  els.globalControlBar.style.width = `${clamp(global, 0, 100)}%`;
  els.stabilityValue.textContent = formatPct(state.resources.stability);
  els.stabilityBar.style.width = `${clamp(state.resources.stability, 0, 100)}%`;
  els.unrestValue.textContent = formatPct(state.resources.unrest);
  els.unrestBar.style.width = `${clamp(state.resources.unrest, 0, 100)}%`;
  els.objectiveState.textContent = state.victory ? "可继续" : "进行中";

  renderResources();
  renderObjectives(global);
  renderEvents();
  renderSelectedRegion();
  renderBattles();
  renderTechs();
}

function renderResources() {
  els.resourceStrip.innerHTML = resourcesMeta.map(([key, label]) => {
    const value = Math.round(state.resources[key]);
    return `<div class="resource"><span>${label}</span><strong>${value}</strong></div>`;
  }).join("");
}

function renderObjectives(global) {
  const objectives = [
    { text: "赢得二战：全球控制达到 78%", done: global >= 78 },
    { text: "建立黑曜秩序：稳定维持在 55% 以上", done: state.phase !== "war" && state.resources.stability >= 55 },
    { text: "完成轨道工业：轨道资源达到 100", done: state.resources.orbital >= 100 },
    { text: "启动火星殖民：火星进度达到 100%", done: state.victory }
  ];
  els.objectiveList.innerHTML = objectives.map((objective) => `<li class="${objective.done ? "done" : ""}">${objective.text}</li>`).join("");
}

function renderEvents() {
  els.eventFeed.innerHTML = state.logs.map((event) => `<div class="event ${event.type}">${event.text}</div>`).join("");
}

function renderSelectedRegion() {
  const region = selectedRegion();
  const activeBattle = battleByRegion(region.id);
  els.regionName.textContent = region.name;
  els.regionTheater.textContent = region.theater;
  els.regionStats.innerHTML = [
    ["控制", formatPct(region.control)],
    ["反抗", formatPct(region.resistance)],
    ["工业权重", region.industry],
    ["补给节点", region.logistics]
  ].map(([label, value]) => `<div class="stat-card"><span>${label}</span><strong>${value}</strong></div>`).join("");

  const actions = [
    { label: activeBattle ? "发动历史战役" : "区域攻势", cost: "工业 12 · 补给 10", fn: "offensive", enabled: state.resources.industry >= 12 && state.resources.logistics >= 10 },
    { label: "整编补给", cost: "工业 8", fn: "reinforce", enabled: state.resources.industry >= 8 },
    { label: "民生重建", cost: "影响 8 · 工业 5", fn: "pacify", enabled: state.resources.influence >= 8 && state.resources.industry >= 5 },
    { label: "情报行动", cost: "影响 6", fn: "intel", enabled: state.resources.influence >= 6 },
    { label: "战时动员", cost: "反抗 +2", fn: "industry", enabled: true },
    { label: "轨道工程", cost: "工业 24 · 科研 12 · 补给 14", fn: "orbital", enabled: state.phase !== "war" && techUnlocked("orbital_industry") },
    { label: "火星船团", cost: "轨道 24 · 工业 20 · 科研 14", fn: "mars", enabled: techUnlocked("fusion_drive") },
  ];
  els.actionGrid.innerHTML = actions.map((action) => `
    <button data-action="${action.fn}" ${action.enabled ? "" : "disabled"}>
      ${action.label}
      <small>${action.cost}</small>
    </button>
  `).join("");
}

function renderBattles() {
  const activeCount = battles.filter((battle) => battleStatus(battle) === "active").length;
  els.battleCount.textContent = `${activeCount} 个活跃`;
  els.battleList.innerHTML = battles.map((battle) => {
    const region = regions.find((item) => item.id === battle.region);
    const status = battleStatus(battle);
    const score = operationScore(region, status === "active" ? battle : null);
    const button = status === "active"
      ? `<button data-battle="${battle.id}">指挥战役 · ${Math.round(score)}%</button>`
      : `<button disabled>${status === "resolved" ? "已解决" : "未到时机"}</button>`;
    return `
      <article class="battle-card ${status}">
        <div class="card-row"><span>${battle.date}</span><span>${region.name}</span></div>
        <h3>${battle.name}</h3>
        <p>${battle.text}</p>
        <div class="card-row"><span>难度 ${battle.difficulty}</span><span>${battle.reward}</span></div>
        ${button}
      </article>
    `;
  }).join("");
}

function renderTechs() {
  const active = techs.find((tech) => tech.id === state.activeResearch);
  els.activeResearchLabel.textContent = active ? active.name : "无";
  els.techList.innerHTML = techs.map((tech) => {
    const available = canResearch(tech);
    const progress = clamp(tech.progress / tech.cost * 100, 0, 100);
    const action = tech.unlocked
      ? `<button disabled>已完成</button>`
      : available
        ? `<button data-tech="${tech.id}">${state.activeResearch === tech.id ? "加速研究" : "设为项目"}</button>`
        : `<button disabled>需要前置</button>`;
    return `
      <article class="tech-card ${tech.unlocked ? "unlocked" : ""}">
        <div class="card-row"><span>${tech.era}</span><span>${Math.round(tech.progress)}/${tech.cost}</span></div>
        <h3>${tech.name}</h3>
        <p>${tech.effect}</p>
        <div class="tech-progress"><span style="width: ${progress}%"></span></div>
        ${action}
      </article>
    `;
  }).join("");
}

function attachEvents() {
  els.advanceBtn.addEventListener("click", advanceQuarter);
  els.autoBtn.addEventListener("click", () => {
    state.auto = !state.auto;
    els.autoBtn.innerHTML = `<span class="button-icon ${state.auto ? "pause-icon" : "play-icon"}" aria-hidden="true"></span>`;
  });
  els.actionGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "offensive") executeOffensive();
    if (action === "reinforce") reinforceRegion();
    if (action === "pacify") pacifyRegion();
    if (action === "intel") intelligenceOperation();
    if (action === "industry") mobilizeIndustry();
    if (action === "orbital") buildOrbital();
    if (action === "mars") launchMarsConvoy();
  });
  els.battleList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-battle]");
    if (!button) return;
    const battle = battles.find((item) => item.id === button.dataset.battle);
    if (battle) {
      state.selectedRegion = battle.region;
      executeOffensive(battle.region);
    }
  });
  els.techList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-tech]");
    if (!button) return;
    const id = button.dataset.tech;
    if (state.activeResearch === id) {
      boostResearch(id);
    } else {
      selectResearch(id);
    }
  });
  canvas.addEventListener("mousemove", handleCanvasMove);
  canvas.addEventListener("mouseleave", () => {
    hoverRegion = null;
    tooltip.hidden = true;
  });
  canvas.addEventListener("click", () => {
    if (hoverRegion) {
      state.selectedRegion = hoverRegion.id;
      renderUI();
    }
  });
  window.addEventListener("resize", resizeCanvas);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
    w: rect.width,
    h: rect.height
  };
}

function handleCanvasMove(event) {
  const point = canvasPoint(event);
  const found = regions.find((region) => {
    const x = region.x * point.w;
    const y = region.y * point.h;
    const radius = region.id === "polar_orbit" ? 20 : 26;
    return Math.hypot(point.x - x, point.y - y) < radius;
  });
  hoverRegion = found || null;
  if (found) {
    tooltip.hidden = false;
    tooltip.style.left = `${clamp(point.x + 18, 8, point.w - 226)}px`;
    tooltip.style.top = `${clamp(point.y + 18, 8, point.h - 120)}px`;
    const battle = battleByRegion(found.id);
    tooltip.innerHTML = `<strong>${found.name}</strong>控制 ${formatPct(found.control)} · 反抗 ${formatPct(found.resistance)}<br>${battle ? `历史战役：${battle.name}` : found.theater}`;
  } else {
    tooltip.hidden = true;
  }
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const width = Math.max(1, Math.floor(rect.width * dpr));
  const height = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

function drawWorld(time) {
  resizeCanvas();
  const width = canvas.width;
  const height = canvas.height;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = width / dpr;
  const h = height / dpr;
  ctx.fillStyle = "#090a0a";
  ctx.fillRect(0, 0, w, h);

  drawGrid(w, h, time);
  drawContinents(w, h);
  drawRoutes(w, h, time);
  drawRegions(w, h, time);
  drawSpaceLayer(w, h, time);
}

function drawGrid(w, h, time) {
  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.strokeStyle = "rgba(230, 210, 165, 0.08)";
  ctx.lineWidth = 1;
  const gap = 64;
  const offset = (time * 0.006) % gap;
  for (let x = -gap + offset; x < w + gap; x += gap) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + h * 0.18, h);
    ctx.stroke();
  }
  for (let y = -gap; y < h + gap; y += gap) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + w * 0.06);
    ctx.stroke();
  }
  ctx.restore();
}

function drawContinents(w, h) {
  worldShapes.forEach((shape) => {
    ctx.beginPath();
    shape.points.forEach(([px, py], index) => {
      const x = px * w;
      const y = py * h;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = shape.color;
    ctx.fill();
    ctx.strokeStyle = "rgba(215, 181, 109, 0.14)";
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

function drawRoutes(w, h, time) {
  ctx.save();
  regions.forEach((region) => {
    region.neighbors.forEach((neighborId) => {
      if (region.id > neighborId) return;
      const neighbor = regions.find((item) => item.id === neighborId);
      const x1 = region.x * w;
      const y1 = region.y * h;
      const x2 = neighbor.x * w;
      const y2 = neighbor.y * h;
      const controlAverage = (region.control + neighbor.control) * 0.5;
      ctx.strokeStyle = controlAverage > 50 ? "rgba(199, 72, 63, 0.26)" : "rgba(63, 167, 164, 0.24)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 8]);
      ctx.lineDashOffset = -time * 0.025;
      ctx.beginPath();
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2 - Math.hypot(x1 - x2, y1 - y2) * 0.08;
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(midX, midY, x2, y2);
      ctx.stroke();
    });
  });
  ctx.setLineDash([]);
  ctx.restore();
}

function drawRegions(w, h, time) {
  regions.forEach((region) => {
    const x = region.x * w;
    const y = region.y * h;
    const selected = region.id === state.selectedRegion;
    const hovered = hoverRegion && hoverRegion.id === region.id;
    const activeBattle = battleByRegion(region.id);
    const radius = region.id === "polar_orbit" ? 16 : 22;
    const pulse = 1 + Math.sin(time * 0.004 + region.x * 8) * 0.05;
    const allied = 100 - region.control;

    ctx.save();
    ctx.shadowBlur = selected || hovered ? 22 : 10;
    ctx.shadowColor = region.control > 50 ? "rgba(199, 72, 63, 0.48)" : "rgba(63, 167, 164, 0.42)";

    ctx.beginPath();
    ctx.arc(x, y, radius * pulse + 7, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, radius * pulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * region.control / 100);
    ctx.closePath();
    ctx.fillStyle = "rgba(199, 72, 63, 0.86)";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, radius * pulse, -Math.PI / 2 + Math.PI * 2 * region.control / 100, Math.PI * 1.5);
    ctx.closePath();
    ctx.fillStyle = allied > 0 ? "rgba(63, 167, 164, 0.78)" : "rgba(63, 167, 164, 0.18)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, radius * pulse, 0, Math.PI * 2);
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeStyle = activeBattle ? "rgba(215, 181, 109, 0.94)" : selected ? "rgba(244, 239, 227, 0.82)" : "rgba(230, 210, 165, 0.28)";
    ctx.stroke();

    ctx.fillStyle = "#f4efe3";
    ctx.font = "12px Segoe UI, Microsoft YaHei, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const label = region.name;
    const textY = y + radius + 9;
    ctx.fillText(label, x, textY);

    if (activeBattle) {
      ctx.beginPath();
      const flare = radius + 12 + Math.sin(time * 0.008) * 3;
      ctx.arc(x, y, flare, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(215, 181, 109, 0.44)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  });
}

function drawSpaceLayer(w, h, time) {
  if (state.phase === "war") return;
  ctx.save();
  const orbit = Math.min(state.resources.orbital, 100) / 100;
  const mars = state.mars / 100;
  const cx = w * 0.54;
  const cy = h * 0.18;
  ctx.strokeStyle = "rgba(63, 167, 164, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 90 + orbit * 70, 32 + orbit * 28, -0.12, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const a = time * 0.001 + i * Math.PI * 2 / 3;
    const sx = cx + Math.cos(a) * (90 + orbit * 70);
    const sy = cy + Math.sin(a) * (32 + orbit * 28);
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5 + orbit * 3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(215, 181, 109, 0.86)";
    ctx.fill();
  }
  if (techUnlocked("fusion_drive")) {
    ctx.strokeStyle = "rgba(199, 72, 63, 0.34)";
    ctx.setLineDash([10, 10]);
    ctx.lineDashOffset = -time * 0.04;
    ctx.beginPath();
    ctx.moveTo(cx + 80, cy + 12);
    ctx.quadraticCurveTo(w * 0.70, h * 0.08, w * 0.86, h * 0.22);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(w * 0.86, h * 0.22, 12 + mars * 18, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(199, 72, 63, 0.34)";
    ctx.fill();
    ctx.strokeStyle = "rgba(215, 181, 109, 0.42)";
    ctx.stroke();
  }
  ctx.restore();
}

function frame(time) {
  const dt = time - lastFrame;
  lastFrame = time;
  if (dt > 0) {
    fpsSamples.push(1000 / dt);
    if (fpsSamples.length > 90) fpsSamples.shift();
  }
  if (state.auto && time - lastAutoTick > 1600) {
    lastAutoTick = time;
    advanceQuarter();
  }
  drawWorld(time);
  window.__gamePerf = {
    fps: Math.round(fpsSamples.reduce((sum, value) => sum + value, 0) / Math.max(1, fpsSamples.length)),
    dpr: Math.min(window.devicePixelRatio || 1, 1.75),
    regions: regions.length
  };
  requestAnimationFrame(frame);
}

attachEvents();
renderUI();
resizeCanvas();
requestAnimationFrame(frame);
