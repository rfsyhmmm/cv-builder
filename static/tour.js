// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

(function () {
  const SKIP_KEY = "cv_builder_skip_guide_v1";
  const safeClone = (v) => (typeof window.cloneData === "function" ? window.cloneData(v) : JSON.parse(JSON.stringify(v)));

  const DEMO_TOUR_STATE = {
    layout: "harvard",
    paperSize: "A4",
    fileName: "CV-Alex-Morgan",
    customOrder: false,
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    enabledSections: {
      summary: true,
      education: true,
      experience: true,
      projects: true,
      leadership: false,
      volunteering: false,
      awards: false,
      courses: false,
      skills: true
    },
    personal: {
      fullName: "Alex Morgan",
      headline: "Software Engineer | Backend & Cloud",
      location: "Jakarta, Indonesia",
      phone: "+62 811-0000-2048",
      email: "alex.morgan@example.com",
      linkedin: "linkedin.com/in/alexmorgan-dev",
      github: "github.com/alexmorgan-dev",
      portfolio: "",
      photo: "",
      customFields: []
    },
    summary: "Computer Science undergraduate focused on backend systems, REST APIs, and PostgreSQL.",
    education: [
      {
        institution: "Pacific Tech University",
        degree: "Bachelor of Computer Science - Expected Jul 2027",
        location: "Jakarta, Indonesia",
        period: "Aug 2023 - Present",
        details: ["Current GPA: 3.85 / 4.00"],
        extraFields: []
      }
    ],
    experience: [
      {
        role: "Backend Engineering Intern",
        company: "Northstar Cloud Labs",
        location: "Jakarta, Indonesia",
        period: "Jun 2026 - Sep 2026",
        bullets: ["Built Go & PostgreSQL APIs handling 15,000+ daily events."],
        extraFields: []
      }
    ],
    projects: [
      {
        name: "CloudLedger - Expense API",
        techStack: "Go, PostgreSQL, Redis, Docker",
        period: "Mar 2026 - May 2026",
        bullets: ["Implemented Redis rate limiting sustaining 2,500+ req/sec."],
        extraFields: []
      }
    ],
    leadership: [],
    volunteering: [],
    awards: [],
    courses: [],
    customSections: [],
    skills: [
      { category: "Programming Languages", items: "Go, Java, Python, TypeScript, SQL" },
      { category: "Tools", items: "Docker, Redis, Git, GitHub Actions" }
    ],
    languages: "Indonesian (Native), English (Fluent)"
  };

  let active = false;
  let stepIdx = 0;
  let preTourSnapshot = null;
  let preEditMode = false;
  let timers = [];
  let elevatedEls = [];

  function clearTimers() {
    timers.forEach(id => { clearTimeout(id); clearInterval(id); });
    timers = [];
  }

  function clearElevated() {
    elevatedEls.forEach(el => el.classList.remove("tour-elevated"));
    elevatedEls = [];
    const s2 = document.getElementById("tour-spotlight-2");
    if (s2) s2.classList.remove("visible");
  }

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function every(fn, ms) {
    const id = setInterval(() => {
      if (!document.hidden) fn();
    }, ms);
    timers.push(id);
    return id;
  }

  function renderAppNoSave() {
    syncTopbar();
    renderToggles();
    renderPersonalInputs();
    renderSections();
    renderPreview();
  }

  const STEPS = [
    {
      title: "5 Layout ATS & ID Photo",
      targets: () => [document.getElementById("layout-seg")],
      run(stage) {
        const layouts = [
          { key: "classic", label: "Classic" },
          { key: "harvard", label: "Academic" },
          { key: "jakes", label: "Compact Tech" },
          { key: "hybrid", label: "Hybrid" },
          { key: "id_photo", label: "ID Photo" }
        ];
        stage.innerHTML = `
          <div class="mini-row" style="margin-bottom:8px;">
            ${layouts.map(x => `<span class="mini-pill" data-ml="${x.key}">${x.label}</span>`).join("")}
          </div>
          <div id="mini-layout-readout" class="mini-input" style="margin:0;"></div>
        `;
        let i = 0;
        function tick() {
          const cur = layouts[i % layouts.length];
          state.layout = cur.key;
          syncTopbar();
          renderPreview();
          stage.querySelectorAll("[data-ml]").forEach(el => {
            el.classList.toggle("lit", el.dataset.ml === cur.key);
          });
          const ro = document.getElementById("mini-layout-readout");
          if (ro) {
            ro.innerHTML = `Layout aktif: <strong>${cur.label}</strong>${cur.key === "id_photo" ? " (+ Upload Foto 3x4)" : " (Tanpa Foto)"}`;
          }
          i++;
        }
        tick();
        every(tick, 1450);
      }
    },
    {
      title: "Isi Form & Live Preview",
      targets: () => [document.getElementById("p-fullName").closest(".card")],
      run(stage) {
        state.layout = "harvard";
        const targetName = "Alex Morgan";
        const targetRole = "Software Engineer";
        stage.innerHTML = `
          <div class="mini-input">Nama: <span id="mn-val"></span><span class="mini-caret"></span></div>
          <div class="mini-input" style="margin:0;">Headline: <span id="mh-val"></span></div>
        `;
        let pos = 0;
        function paint() {
          const typedName = targetName.slice(0, Math.min(pos, targetName.length));
          const typedRole = pos > targetName.length ? targetRole.slice(0, pos - targetName.length) : "";
          state.personal.fullName = typedName || " ";
          state.personal.headline = typedRole;
          const elName = document.getElementById("p-fullName");
          const elHl = document.getElementById("p-headline");
          if (elName) elName.value = typedName;
          if (elHl) elHl.value = typedRole;
          renderPreview();

          const mn = document.getElementById("mn-val");
          const mh = document.getElementById("mh-val");
          if (mn) mn.textContent = typedName;
          if (mh) mh.textContent = typedRole || "...";

          pos++;
          if (pos > targetName.length + targetRole.length + 8) pos = 0;
        }
        paint();
        every(paint, 185);
      }
    },
    {
      title: "Toggle & Drag Urutan Section",
      targets: () => [document.getElementById("toggles-bar")],
      run(stage) {
        state.personal.fullName = "Alex Morgan";
        state.personal.headline = "Software Engineer | Backend & Cloud";
        // Build DOM once so CSS transform transitions glide smoothly!
        stage.innerHTML = `
          <div id="mc-edu" class="mini-card"><span>⋮⋮ Education</span><span id="mp-edu" class="mini-pill lit">ON</span></div>
          <div id="mc-proj" class="mini-card" style="margin:0;"><span>⋮⋮ Projects</span><span id="mp-proj" class="mini-pill lit">ON</span></div>
        `;
        let phase = 0;
        function tick() {
          const step = phase % 3;
          const cEdu = document.getElementById("mc-edu");
          const cProj = document.getElementById("mc-proj");
          const pProj = document.getElementById("mp-proj");

          if (step === 0) {
            if (cEdu) cEdu.classList.remove("moving");
            if (cProj) cProj.classList.remove("shifted");
            if (pProj) { pProj.textContent = "ON"; pProj.className = "mini-pill lit"; }
            state.enabledSections.experience = true;
            state.sectionOrder = ["summary", "education", "experience", "projects", "skills"];
          } else if (step === 1) {
            if (cEdu) cEdu.classList.add("moving");
            if (cProj) cProj.classList.add("shifted");
            state.sectionOrder = ["summary", "projects", "education", "experience", "skills"];
          } else {
            if (pProj) { pProj.textContent = "OFF"; pProj.className = "mini-pill off"; }
            state.enabledSections.experience = false;
          }
          renderAppNoSave();
          phase++;
        }
        tick();
        every(tick, 1750);
      }
    },
    {
      title: "Custom Section & Grid 12-Kolom",
      targets: () => [document.querySelector('[data-sec-key="cs_tour_demo"]') || document.querySelector(".add-section-bottom")],
      run(stage) {
        const csId = "cs_tour_demo";
        state.customSections = [
          {
            id: csId,
            title: "Core Highlights",
            enabled: true,
            direction: "horizontal",
            gridPreset: "4|4|4",
            blocks: [
              { id: "tb1", span: 4, label: "Backend", sublabel: "Go & Java", metaRight: "", value: "REST APIs", extraFields: [] },
              { id: "tb2", span: 4, label: "Cloud", sublabel: "Docker", metaRight: "", value: "CI/CD", extraFields: [] },
              { id: "tb3", span: 4, label: "Database", sublabel: "PostgreSQL", metaRight: "", value: "Indexing", extraFields: [] }
            ]
          }
        ];
        state.sectionOrder = [csId, "summary", "education", "projects", "skills"];
        renderAppNoSave();

        const presets = ["12", "6|6", "4|4|4"];
        stage.innerHTML = `
          <div class="mini-row">
            ${presets.map(p => `<span class="mini-pill" data-gp="${p}">${p}</span>`).join("")}
          </div>
          <div class="mini-grid">
            <div id="mg-0" class="mini-cell">Backend</div>
            <div id="mg-1" class="mini-cell">Cloud</div>
            <div id="mg-2" class="mini-cell">Database</div>
          </div>
        `;

        let idx = 0;
        function tick() {
          const pk = presets[idx % presets.length];
          const spans = pk === "12" ? [12, 12, 12] : pk === "6|6" ? [6, 6, 12] : [4, 4, 4];
          state.customSections[0].direction = pk === "12" ? "vertical" : "horizontal";
          state.customSections[0].gridPreset = pk;
          state.customSections[0].blocks.forEach((b, bi) => { b.span = spans[bi]; });

          stage.querySelectorAll("[data-gp]").forEach(el => {
            el.classList.toggle("lit", el.dataset.gp === pk);
          });
          spans.forEach((sp, bi) => {
            const cell = document.getElementById(`mg-${bi}`);
            if (cell) cell.style.gridColumn = `span ${sp}`;
          });

          renderSections();
          renderPreview();
          const cardEl = document.querySelector('[data-sec-key="cs_tour_demo"]');
          if (cardEl && active && stepIdx === 3) positionSpotlights([cardEl], false);
          idx++;
        }
        tick();
        every(tick, 1750);
      }
    },
    {
      title: "Kanvas A4 / Letter & Batas Halaman",
      targets: () => [document.getElementById("paper-select"), document.getElementById("page-badge")],
      run(stage) {
        stage.innerHTML = `
          <div class="mini-row">
            <span id="mp-a4" class="mini-pill lit">A4 (210x297 mm)</span>
            <span id="mp-lt" class="mini-pill">Letter (8.5x11 in)</span>
          </div>
          <div class="mini-break">--- Batas Halaman 1 / Halaman 2 ---</div>
        `;
        let idx = 0;
        function tick() {
          const sz = idx % 2 === 0 ? "A4" : "LETTER";
          state.paperSize = sz;
          syncTopbar();
          renderPreview();
          const a4 = document.getElementById("mp-a4");
          const lt = document.getElementById("mp-lt");
          if (a4) a4.classList.toggle("lit", sz === "A4");
          if (lt) lt.classList.toggle("lit", sz === "LETTER");
          idx++;
        }
        tick();
        every(tick, 1600);
      }
    },
    {
      title: "Edit Langsung di Kanvas",
      targets: () => [document.getElementById("btn-edit-canvas")],
      run(stage) {
        const sample = "Alex Morgan - Senior Dev";
        let pos = 11;
        editCanvasMode = true;
        syncTopbar();
        renderPreview();
        stage.innerHTML = `
          <div class="mini-row" style="margin-bottom:6px;">
            <span class="mini-pill lit">Edit Canvas: ON</span>
            <span class="mini-pill">Sync ke Form Kiri</span>
          </div>
          <div class="mini-input" style="margin:0;"><span id="me-val"></span><span class="mini-caret"></span></div>
        `;
        function tick() {
          const txt = sample.slice(0, pos);
          state.personal.fullName = txt;
          const el = document.getElementById("p-fullName");
          if (el) el.value = txt;
          const me = document.getElementById("me-val");
          if (me) me.textContent = txt;
          renderPreview();
          pos++;
          if (pos > sample.length + 6) pos = 11;
        }
        tick();
        every(tick, 195);
      }
    },
    {
      title: "Nama File, JSON & Export PDF / DOCX",
      targets: () => [document.querySelector(".filename-wrap"), document.querySelector(".topbar-right")],
      run(stage) {
        editCanvasMode = false;
        syncTopbar();
        renderPreview();
        const fname = "CV-Alex-Morgan";
        const btns = ["Load JSON", "Save JSON", "Export DOCX", "Export PDF"];
        stage.innerHTML = `
          <div class="mini-input"><span id="mf-val"></span><span class="mini-caret"></span>.pdf</div>
          <div class="mini-row">
            ${btns.map((b, i) => `<span class="mini-pill" data-mb="${i}">${b}</span>`).join("")}
          </div>
        `;
        let pos = 0;
        function tick() {
          const typed = fname.slice(0, Math.min(pos, fname.length));
          const fnInput = document.getElementById("file-name-input");
          if (fnInput) fnInput.value = typed;
          const mf = document.getElementById("mf-val");
          if (mf) mf.textContent = typed || "CV-";
          const activeBtn = Math.floor(pos / 5) % btns.length;
          stage.querySelectorAll("[data-mb]").forEach(el => {
            el.classList.toggle("lit", Number(el.dataset.mb) === activeBtn);
          });
          pos++;
          if (pos > fname.length + 12) pos = 0;
        }
        tick();
        every(tick, 165);
      }
    }
  ];

  function positionSpotlights(rawTargets, shouldScroll = true) {
    const valid = (rawTargets || []).filter(Boolean);
    const spot1 = document.getElementById("tour-spotlight");
    const spot2 = document.getElementById("tour-spotlight-2");
    const pop = document.getElementById("tour-popover");
    if (!valid.length || !spot1 || !pop) return;

    clearElevated();
    const primary = valid[0];
    const secondary = valid[1] || null;

    if (shouldScroll) {
      primary.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    }

    later(() => {
      if (!active) return;
      const pad = 6;
      const r1 = primary.getBoundingClientRect();
      const s1x = Math.max(4, r1.left - pad);
      const s1y = Math.max(4, r1.top - pad);
      const s1w = Math.min(window.innerWidth - s1x - 4, r1.width + pad * 2);
      const s1h = Math.min(window.innerHeight - s1y - 4, r1.height + pad * 2);

      // If secondary target is on the same horizontal row & close (e.g. filename + topbar-right),
      // keep primary spotlight on target 1 and illuminate target 2 with crisp elevated highlight + ring!
      spot1.style.left = `${s1x}px`;
      spot1.style.top = `${s1y}px`;
      spot1.style.width = `${s1w}px`;
      spot1.style.height = `${s1h}px`;

      if (secondary && spot2) {
        secondary.classList.add("tour-elevated");
        elevatedEls.push(secondary);
        const r2 = secondary.getBoundingClientRect();
        const s2x = Math.max(4, r2.left - pad);
        const s2y = Math.max(4, r2.top - pad);
        const s2w = Math.min(window.innerWidth - s2x - 4, r2.width + pad * 2);
        const s2h = Math.min(window.innerHeight - s2y - 4, r2.height + pad * 2);
        spot2.style.left = `${s2x}px`;
        spot2.style.top = `${s2y}px`;
        spot2.style.width = `${s2w}px`;
        spot2.style.height = `${s2h}px`;
        spot2.classList.add("visible");
      }

      // Smart popover placement (avoid covering primary or secondary target)
      const popW = pop.offsetWidth || 340;
      const popH = pop.offsetHeight || 220;
      const gap = 14;

      let left = s1x;
      let top = s1y + s1h + gap;

      // If primary target is tall (e.g., Custom Section card), prefer placing popover to its right
      if (s1h > 220 && s1x + s1w + gap + popW < window.innerWidth - 12) {
        left = s1x + s1w + gap;
        top = Math.max(12, Math.min(window.innerHeight - popH - 12, s1y + 12));
      } else if (top + popH > window.innerHeight - 12) {
        if (s1y - popH - gap > 12) {
          top = s1y - popH - gap;
        } else {
          top = Math.max(12, Math.min(window.innerHeight - popH - 12, s1y));
          left = (s1x + s1w + gap + popW < window.innerWidth - 12) ? (s1x + s1w + gap) : Math.max(12, s1x - popW - gap);
        }
      }

      left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
      top = Math.max(12, Math.min(window.innerHeight - popH - 12, top));

      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
    }, shouldScroll ? 180 : 40);
  }

  function showStep(index) {
    clearTimers();
    clearElevated();
    stepIdx = index;
    const step = STEPS[stepIdx];
    const pill = document.getElementById("tour-step-pill");
    const title = document.getElementById("tour-title");
    const stage = document.getElementById("tour-stage");
    const nextBtn = document.getElementById("tour-next");

    pill.textContent = `${stepIdx + 1} / ${STEPS.length}`;
    title.textContent = step.title;
    nextBtn.innerHTML = stepIdx === STEPS.length - 1 ? "&#10003;" : "&rarr;";
    nextBtn.title = stepIdx === STEPS.length - 1 ? "Selesai" : "Lanjut";

    step.run(stage);
    positionSpotlights(step.targets(), true);
  }

  window.startGuide = function () {
    if (active) return;
    active = true;
    preTourSnapshot = safeClone(state);
    preEditMode = editCanvasMode;

    state = safeClone(DEMO_TOUR_STATE);
    editCanvasMode = false;
    renderAppNoSave();

    const layer = document.getElementById("tour-layer");
    const cb = document.getElementById("tour-skip-cb");
    if (cb) cb.checked = localStorage.getItem(SKIP_KEY) === "1";
    layer.classList.add("open");
    layer.setAttribute("aria-hidden", "false");

    showStep(0);
  };

  window.nextGuideStep = function () {
    if (!active) return;
    if (stepIdx < STEPS.length - 1) showStep(stepIdx + 1);
    else window.closeGuide();
  };

  window.closeGuide = function () {
    if (!active) return;
    active = false;
    clearTimers();
    clearElevated();

    const layer = document.getElementById("tour-layer");
    layer.classList.remove("open");
    layer.setAttribute("aria-hidden", "true");

    if (preTourSnapshot) {
      state = preTourSnapshot;
      preTourSnapshot = null;
    }
    editCanvasMode = preEditMode;
    renderAppNoSave();
  };

  window.onSkipGuideToggle = function (checked) {
    try {
      if (checked) localStorage.setItem(SKIP_KEY, "1");
      else localStorage.removeItem(SKIP_KEY);
    } catch (e) {}
  };

  window.addEventListener("resize", () => {
    if (!active) return;
    positionSpotlights(STEPS[stepIdx].targets(), false);
  });

  window.addEventListener("keydown", (e) => {
    if (!active) return;
    if (e.key === "Escape") window.closeGuide();
    if (e.key === "ArrowRight") window.nextGuideStep();
  });

  function autoLaunch() {
    if (localStorage.getItem(SKIP_KEY) !== "1") {
      setTimeout(() => {
        if (!active) window.startGuide();
      }, 450);
    }
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", autoLaunch);
  } else {
    autoLaunch();
  }
})();
