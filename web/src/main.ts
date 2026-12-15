import "./styles.css";
import {
  ARCADE_LABS,
  TRIVIA_BANK,
  calculateArcadePoints,
  type ArcadeLab,
  type TrackName
} from "./data/arcadeData";
import { NebulaCanvas } from "./components/NebulaCanvas";

const TRACKS: ("All" | TrackName)[] = ["All", "Foundations", "Infrastructure", "Data & AI", "DevOps"];

const state = {
  selectedLabId: "GSP318",
  activeTrack: "All" as "All" | TrackName,
  completedLabs: new Set<string>(["GSP049", "GSP318", "GSP355"]),
  autoOrbit: true,
  copiedNotice: "",
  skillBadges: 9,
  monthlyGames: 2,
  triviaWeeks: 4,
  certBonus: 4,
  triviaIndex: 0,
  triviaChoice: null as number | null,
  triviaScore: 0
};

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("Root #app element not found");
}

app.innerHTML = `
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <div class="brand-dots" aria-hidden="true">
          <span class="dot blue"></span>
          <span class="dot red"></span>
          <span class="dot yellow"></span>
          <span class="dot green"></span>
        </div>
        <div>
          <h1>Cloud Arcade Solutions</h1>
          <p>Google Cloud Skill Badge Constellation · GSP Challenge Lab Automation & Arcade Trainer</p>
        </div>
      </div>
      <div class="pill-row">
        <span class="badge ok" id="progress-badge">3 / 10 Labs Completed</span>
        <span class="badge">Validator: 10/10 Labs Passing</span>
        <a class="btn" href="https://github.com/harinish45/cloudarcadesolutions" target="_blank" rel="noreferrer">GitHub Repo</a>
      </div>
    </header>

    <section class="hero-grid">
      <div class="panel">
        <div class="stage-wrap" id="nebula-stage">
          <div class="stage-hud">
            <span class="hud-chip">3D Arcade Nebula · Click any GSP node to inspect</span>
            <button class="btn hud-chip" id="toggle-orbit-btn" type="button">Pause Orbit</button>
          </div>
        </div>
      </div>

      <aside class="panel" id="lab-inspector"></aside>
    </section>

    <section class="panel">
      <div class="filter-bar">
        <h2 style="margin:0;font-size:1.05rem;">GSP Solution Blueprints</h2>
        <div class="pill-row" id="track-filters"></div>
      </div>
      <div class="labs-grid" id="labs-grid"></div>
    </section>

    <section class="two-col">
      <div class="panel" id="points-calculator"></div>
      <div class="panel" id="trivia-trainer"></div>
    </section>
  </div>
`;

const stageEl = document.getElementById("nebula-stage");
const inspectorEl = document.getElementById("lab-inspector");
const filtersEl = document.getElementById("track-filters");
const gridEl = document.getElementById("labs-grid");
const calcEl = document.getElementById("points-calculator");
const triviaEl = document.getElementById("trivia-trainer");
const progressBadge = document.getElementById("progress-badge");
const toggleOrbitBtn = document.getElementById("toggle-orbit-btn") as HTMLButtonElement | null;

if (!stageEl || !inspectorEl || !filtersEl || !gridEl || !calcEl || !triviaEl || !progressBadge) {
  throw new Error("Required UI mount elements missing");
}

const nebula = new NebulaCanvas(
  stageEl,
  ARCADE_LABS,
  state.selectedLabId,
  state.completedLabs,
  (labId) => {
    state.selectedLabId = labId;
    renderInspector();
    renderLabsGrid();
  }
);

toggleOrbitBtn?.addEventListener("click", () => {
  state.autoOrbit = !state.autoOrbit;
  nebula.setAutoOrbit(state.autoOrbit);
  toggleOrbitBtn.textContent = state.autoOrbit ? "Pause Orbit" : "Resume Orbit";
});

function getSelectedLab(): ArcadeLab {
  return ARCADE_LABS.find((l) => l.id === state.selectedLabId) ?? ARCADE_LABS[0];
}

function renderProgress(): void {
  if (progressBadge) {
    progressBadge.textContent = `${state.completedLabs.size} / ${ARCADE_LABS.length} Labs Completed`;
  }
}

function renderInspector(): void {
  if (!inspectorEl) return;
  const lab = getSelectedLab();
  const isDone = state.completedLabs.has(lab.id);
  const scriptBlock = lab.commands.join("\n");

  inspectorEl.innerHTML = `
    <div class="inspector-header">
      <div>
        <div style="font-family:var(--font-mono);font-size:0.8rem;color:#93c5fd;">${lab.id} · ${lab.difficulty}</div>
        <h2>${lab.title}</h2>
      </div>
      <span class="track-tag">${lab.track}</span>
    </div>
    <p style="margin:0.35rem 0 0.75rem;color:var(--muted);font-size:0.9rem;">${lab.summary}</p>
    <div class="services-list">
      ${lab.services.map((s) => `<span class="service-pill">${s}</span>`).join("")}
    </div>
    <div style="font-size:0.78rem;color:var(--muted);margin-top:0.5rem;">Cloud Shell Automation Preview (<code>solution.sh</code>)</div>
    <pre class="code-box">${scriptBlock}</pre>
    <div class="pill-row">
      <button class="btn primary" id="toggle-complete-btn" type="button">
        ${isDone ? "Completed ✓ (Click to Reset)" : "Mark Lab Completed"}
      </button>
      <button class="btn" id="copy-cmd-btn" type="button">
        ${state.copiedNotice || "Copy Cloud Shell Snippet"}
      </button>
    </div>
  `;

  document.getElementById("toggle-complete-btn")?.addEventListener("click", () => {
    if (state.completedLabs.has(lab.id)) {
      state.completedLabs.delete(lab.id);
    } else {
      state.completedLabs.add(lab.id);
    }
    nebula.setCompletedLabs(state.completedLabs);
    renderProgress();
    renderInspector();
    renderLabsGrid();
  });

  document.getElementById("copy-cmd-btn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(scriptBlock);
      state.copiedNotice = "Copied!";
    } catch {
      state.copiedNotice = "Snippet Ready";
    }
    renderInspector();
    setTimeout(() => {
      state.copiedNotice = "";
      renderInspector();
    }, 1500);
  });
}

function renderFilters(): void {
  if (!filtersEl) return;
  filtersEl.innerHTML = TRACKS.map(
    (track) =>
      `<button class="btn ${state.activeTrack === track ? "active" : ""}" data-track="${track}" type="button">${track}</button>`
  ).join("");

  filtersEl.querySelectorAll<HTMLButtonElement>("button[data-track]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.track as "All" | TrackName;
      state.activeTrack = t;
      renderFilters();
      renderLabsGrid();
    });
  });
}

function renderLabsGrid(): void {
  if (!gridEl) return;
  const visible =
    state.activeTrack === "All"
      ? ARCADE_LABS
      : ARCADE_LABS.filter((l) => l.track === state.activeTrack);

  gridEl.innerHTML = visible
    .map((lab) => {
      const selected = lab.id === state.selectedLabId ? "selected" : "";
      const done = state.completedLabs.has(lab.id) ? "completed" : "";
      return `
        <button class="lab-card ${selected} ${done}" data-lab="${lab.id}" type="button">
          <div class="lab-card-top">
            <span>${lab.id}</span>
            <span>${done ? "✓ Done" : lab.track}</span>
          </div>
          <h3>${lab.title}</h3>
          <p>${lab.services.join(" · ")}</p>
        </button>
      `;
    })
    .join("");

  gridEl.querySelectorAll<HTMLButtonElement>("button[data-lab]").forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.lab;
      if (!id) return;
      state.selectedLabId = id;
      nebula.setSelectedLab(id);
      renderInspector();
      renderLabsGrid();
    });
  });
}

function renderCalculator(): void {
  if (!calcEl) return;
  const result = calculateArcadePoints(
    state.skillBadges,
    state.monthlyGames,
    state.triviaWeeks,
    state.certBonus
  );

  calcEl.innerHTML = `
    <h2 style="margin:0 0 0.75rem;font-size:1.05rem;">Arcade Point & Swag Tier Calculator</h2>
    <div class="slider-row">
      <label><span>Skill Badges Completed (0.5 pt + milestone bonus)</span><strong>${state.skillBadges}</strong></label>
      <input id="inp-badges" type="range" min="0" max="24" value="${state.skillBadges}" />
    </div>
    <div class="slider-row">
      <label><span>Monthly Arcade Games (1 pt each)</span><strong>${state.monthlyGames}</strong></label>
      <input id="inp-games" type="range" min="0" max="12" value="${state.monthlyGames}" />
    </div>
    <div class="slider-row">
      <label><span>Weekly Trivia Badges (1 pt each)</span><strong>${state.triviaWeeks}</strong></label>
      <input id="inp-trivia" type="range" min="0" max="16" value="${state.triviaWeeks}" />
    </div>
    <div class="slider-row">
      <label><span>Certification / Arcade Insider Bonus</span><strong>${state.certBonus}</strong></label>
      <input id="inp-cert" type="range" min="0" max="20" value="${state.certBonus}" />
    </div>
    <div class="tier-box">
      <div>
        <div style="font-weight:700;">${result.tier}</div>
        <div style="font-size:0.8rem;color:var(--muted);">${result.reward} (Milestone Bonus: +${result.milestoneBonus} pts)</div>
      </div>
      <div class="tier-points">${result.total} pts</div>
    </div>
  `;

  const bindSlider = (id: string, key: "skillBadges" | "monthlyGames" | "triviaWeeks" | "certBonus") => {
    const input = document.getElementById(id) as HTMLInputElement | null;
    input?.addEventListener("input", () => {
      state[key] = Number(input.value);
      renderCalculator();
    });
  };

  bindSlider("inp-badges", "skillBadges");
  bindSlider("inp-games", "monthlyGames");
  bindSlider("inp-trivia", "triviaWeeks");
  bindSlider("inp-cert", "certBonus");
}

function renderTrivia(): void {
  if (!triviaEl) return;
  const q = TRIVIA_BANK[state.triviaIndex];

  triviaEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.65rem;">
      <h2 style="margin:0;font-size:1.05rem;">Arcade Weekly Trivia Trainer</h2>
      <span class="badge">${q.category} · Score ${state.triviaScore}/${TRIVIA_BANK.length}</span>
    </div>
    <p style="margin:0 0 0.65rem;font-weight:600;font-size:0.95rem;">Q${state.triviaIndex + 1}. ${q.prompt}</p>
    <div class="trivia-options">
      ${q.options
        .map((opt, idx) => {
          let cls = "trivia-opt";
          if (state.triviaChoice !== null) {
            if (idx === q.answerIndex) cls += " correct";
            else if (idx === state.triviaChoice) cls += " wrong";
          }
          return `<button class="${cls}" data-opt="${idx}" type="button">${opt}</button>`;
        })
        .join("")}
    </div>
    ${
      state.triviaChoice !== null
        ? `<div class="feedback-note">${q.explanation}</div>`
        : `<div style="font-size:0.8rem;color:var(--muted);">Select an option to verify against the Arcade Trivia Bank.</div>`
    }
    <div class="pill-row" style="margin-top:0.85rem;">
      <button class="btn primary" id="next-trivia-btn" type="button">Next Question →</button>
    </div>
  `;

  triviaEl.querySelectorAll<HTMLButtonElement>("button[data-opt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.triviaChoice !== null) return;
      const choice = Number(btn.dataset.opt);
      state.triviaChoice = choice;
      if (choice === q.answerIndex) {
        state.triviaScore += 1;
      }
      renderTrivia();
    });
  });

  document.getElementById("next-trivia-btn")?.addEventListener("click", () => {
    state.triviaIndex = (state.triviaIndex + 1) % TRIVIA_BANK.length;
    state.triviaChoice = null;
    if (state.triviaIndex === 0) {
      state.triviaScore = 0;
    }
    renderTrivia();
  });
}

renderProgress();
renderInspector();
renderFilters();
renderLabsGrid();
renderCalculator();
renderTrivia();
