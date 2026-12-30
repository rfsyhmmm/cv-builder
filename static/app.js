const STORAGE_KEY = "ats_cv_builder_state_v5";

// Wipe any legacy localStorage snapshots so opening the app starts completely clean
["ats_cv_builder_state_v1", "ats_cv_builder_state_v2", "ats_cv_builder_state_v3", "ats_cv_builder_state_v4"].forEach(k => {
  try { localStorage.removeItem(k); } catch (e) {}
});

const PAGE_DIMS = {
  A4: { width: 794, height: 1123, label: "A4 (210x297 mm)" },
  LETTER: { width: 816, height: 1056, label: "Letter (8.5x11 in)" }
};

const DEFAULT_ORDERS = {
  classic: ["summary", "education", "experience", "volunteering", "projects", "leadership", "awards", "courses", "skills"],
  harvard: ["summary", "education", "experience", "volunteering", "leadership", "projects", "awards", "courses", "skills"],
  jakes: ["summary", "education", "experience", "projects", "volunteering", "leadership", "awards", "courses", "skills"],
  hybrid: ["summary", "skills", "education", "experience", "projects", "volunteering", "leadership", "awards", "courses"],
  id_photo: ["experience", "education", "leadership", "volunteering", "projects", "awards", "courses", "skills"]
};

const GRID_PRESETS = {
  "12": [12],
  "6|6": [6, 6],
  "8|4": [8, 4],
  "4|4|4": [4, 4, 4],
  "3|3|3|3": [3, 3, 3, 3]
};

const SECTION_DEFS = [
  { key: "summary", label: "Summary" },
  { key: "education", label: "Education" },
  { key: "experience", label: "Work Experience" },
  { key: "projects", label: "Projects" },
  { key: "leadership", label: "Organizations" },
  { key: "volunteering", label: "Volunteering" },
  { key: "awards", label: "Awards" },
  { key: "courses", label: "Certifications" },
  { key: "skills", label: "Skills" }
];

const DEFAULT_STATE = {
  layout: "harvard",
  paperSize: "A4",
  fileName: "",
  customOrder: false,
  sectionOrder: [...DEFAULT_ORDERS.harvard],
  enabledSections: {
    summary: true,
    education: true,
    experience: false,
    projects: true,
    leadership: false,
    volunteering: false,
    awards: false,
    courses: false,
    skills: true
  },
  personal: {
    fullName: "",
    headline: "",
    location: "",
    phone: "",
    email: "",
    linkedin: "",
    github: "",
    portfolio: "",
    photo: "",
    customFields: []
  },
  summary: "",
  education: [
    {
      institution: "",
      degree: "",
      location: "",
      period: "",
      details: [""],
      extraFields: []
    }
  ],
  experience: [],
  projects: [
    {
      name: "",
      techStack: "",
      period: "",
      bullets: [""],
      extraFields: []
    }
  ],
  leadership: [],
  volunteering: [],
  awards: [],
  courses: [],
  customSections: [],
  skills: [
    { category: "", items: "" }
  ],
  languages: ""
};

function normDash(val) {
  return String(val ?? "").replace(/\u2014/g, "-").replace(/\u2013/g, "-");
}

function deepNormDashes(obj) {
  if (typeof obj === "string") return normDash(obj);
  if (Array.isArray(obj)) return obj.map(deepNormDashes);
  if (obj && typeof obj === "object") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = k === "photo" ? v : deepNormDashes(v);
    return out;
  }
  return obj;
}

function normalizeCustomSection(cs, idx) {
  const id = cs.id || `cs_${Date.now()}_${idx}`;
  let blocks = cs.blocks;
  if (!Array.isArray(blocks)) {
    blocks = (cs.items || []).map((it, bi) => ({
      id: `blk_${id}_${bi}`,
      span: 12,
      label: it.title || "",
      sublabel: it.subtitle || "",
      metaRight: it.metaRight || "",
      value: (it.bullets || []).filter(Boolean).join("\n"),
      extraFields: Array.isArray(it.extraFields) ? it.extraFields : []
    }));
    if (!blocks.length) {
      blocks = [{ id: `blk_${id}_0`, span: 12, label: "", sublabel: "", metaRight: "", value: "", extraFields: [] }];
    }
  } else {
    blocks = blocks.map((b, bi) => ({
      id: b.id || `blk_${id}_${bi}`,
      span: Math.max(1, Math.min(12, Number(b.span) || 12)),
      label: b.label || "",
      sublabel: b.sublabel || "",
      metaRight: b.metaRight || "",
      value: b.value || "",
      extraFields: Array.isArray(b.extraFields) ? b.extraFields : []
    }));
  }
  return {
    id,
    title: cs.title || `Custom Section ${idx + 1}`,
    enabled: cs.enabled !== false,
    direction: cs.direction === "horizontal" ? "horizontal" : "vertical",
    gridPreset: cs.gridPreset || "12",
    blocks
  };
}

function syncSectionOrder(s) {
  const def = DEFAULT_ORDERS[s.layout] || DEFAULT_ORDERS.classic;
  const customIds = (s.customSections || []).map(cs => cs.id);
  const validSet = new Set([...SECTION_DEFS.map(d => d.key), ...customIds]);
  let ord = Array.isArray(s.sectionOrder) && s.sectionOrder.length ? s.sectionOrder.filter(k => validSet.has(k)) : [...def];
  for (const k of [...def, ...customIds]) {
    if (!ord.includes(k)) ord.push(k);
  }
  if (!ord.includes("summary")) ord.unshift("summary");
  s.sectionOrder = ord;
  return s;
}

function normalizeStateShape(parsed) {
  const s = { ...structuredClone(DEFAULT_STATE), ...parsed };
  s.personal = { ...structuredClone(DEFAULT_STATE.personal), ...(parsed.personal || {}) };
  s.personal.customFields = Array.isArray(s.personal.customFields) ? s.personal.customFields : [];
  s.enabledSections = { ...DEFAULT_STATE.enabledSections, ...(parsed.enabledSections || {}) };
  s.fileName = parsed.fileName || deriveFileName(s.personal.fullName);
  s.volunteering = Array.isArray(parsed.volunteering) ? parsed.volunteering : [];
  s.awards = Array.isArray(parsed.awards) ? parsed.awards : [];
  s.courses = Array.isArray(parsed.courses) ? parsed.courses : [];
  s.customSections = (Array.isArray(parsed.customSections) ? parsed.customSections : []).map(normalizeCustomSection);
  s.languages = parsed.languages ?? "";
  s.customOrder = !!parsed.customOrder;
  return syncSectionOrder(s);
}

let state = loadInitialState();
let previewMode = "visual";
let editCanvasMode = false;

// Drag state (Editor-only!)
let dragCtx = null; // { type: 'section', key } | { type: 'block', csIdx, blkIdx }

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = deepNormDashes(JSON.parse(raw));
      if (parsed && parsed.personal) return normalizeStateShape(parsed);
    }
  } catch (e) {}
  return syncSectionOrder(structuredClone(DEFAULT_STATE));
}

function deriveFileName(fullName) {
  const clean = normDash(fullName || "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return clean ? `CV-${clean}` : "CV-ATS";
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2100);
}

function esc(s) {
  return normDash(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function setLayout(layout) {
  state.layout = layout;
  if (!state.customOrder) {
    const def = [...(DEFAULT_ORDERS[layout] || DEFAULT_ORDERS.classic)];
    const customIds = (state.customSections || []).map(cs => cs.id);
    if (def.includes("skills") && layout !== "hybrid") {
      const si = def.indexOf("skills");
      state.sectionOrder = [...def.slice(0, si), ...customIds, ...def.slice(si)];
    } else {
      state.sectionOrder = [...def, ...customIds];
    }
    syncSectionOrder(state);
  }
  saveState();
  renderAll();
}

function resetSectionOrder() {
  state.customOrder = false;
  setLayout(state.layout);
  showToast("Urutan section di-reset");
}

function setPaperSize(size) {
  state.paperSize = size;
  saveState();
  syncTopbar();
  renderPreview();
}

function updateFileName(val) {
  state.fileName = normDash(val);
  saveState();
}

function setPreviewMode(mode) {
  previewMode = mode;
  document.getElementById("pill-visual").classList.toggle("active", mode === "visual");
  document.getElementById("pill-ats").classList.toggle("active", mode === "ats");
  document.getElementById("btn-edit-canvas").style.display = mode === "visual" ? "inline-flex" : "none";
  renderPreview();
}

function toggleEditCanvas() {
  editCanvasMode = !editCanvasMode;
  document.getElementById("btn-edit-canvas").classList.toggle("on", editCanvasMode);
  renderPreview();
  showToast(editCanvasMode ? "Edit Canvas aktif" : "Edit Canvas nonaktif");
}

function toggleSection(key) {
  state.enabledSections[key] = !state.enabledSections[key];
  if (state.enabledSections[key] && Array.isArray(state[key]) && state[key].length === 0) {
    addItem(key, true);
  }
  saveState();
  renderToggles();
  renderSections();
  renderPreview();
}

/* Section Reordering (Move Up / Down + Drag & Drop) */
function isSectionVisibleInEditor(key) {
  if (SECTION_DEFS.some(d => d.key === key)) return !!state.enabledSections[key];
  const cs = (state.customSections || []).find(c => c.id === key);
  return !!(cs && cs.enabled);
}

function moveSectionStep(key, delta) {
  const visible = state.sectionOrder.filter(isSectionVisibleInEditor);
  const vIdx = visible.indexOf(key);
  const targetVIdx = vIdx + delta;
  if (vIdx < 0 || targetVIdx < 0 || targetVIdx >= visible.length) return;
  const targetKey = visible[targetVIdx];
  const fromIdx = state.sectionOrder.indexOf(key);
  const toIdx = state.sectionOrder.indexOf(targetKey);
  state.sectionOrder.splice(fromIdx, 1);
  state.sectionOrder.splice(toIdx, 0, key);
  state.customOrder = true;
  saveState();
  renderToggles();
  renderSections();
  renderPreview();
}

function reorderSectionDrop(dragKey, targetKey, placeAfter) {
  if (!dragKey || !targetKey || dragKey === targetKey) return;
  const fromIdx = state.sectionOrder.indexOf(dragKey);
  if (fromIdx < 0) return;
  state.sectionOrder.splice(fromIdx, 1);
  let toIdx = state.sectionOrder.indexOf(targetKey);
  if (toIdx < 0) toIdx = state.sectionOrder.length;
  else if (placeAfter) toIdx += 1;
  state.sectionOrder.splice(toIdx, 0, dragKey);
  state.customOrder = true;
  saveState();
  renderToggles();
  renderSections();
  renderPreview();
}

/* Custom Grid Sections */
function addCustomSection() {
  if (!Array.isArray(state.customSections)) state.customSections = [];
  const num = state.customSections.length + 1;
  const id = `cs_${Date.now()}_${num}`;
  state.customSections.push({
    id,
    title: `Custom Section ${num}`,
    enabled: true,
    direction: "horizontal",
    gridPreset: "4|4|4",
    blocks: [
      { id: `b_${Date.now()}_1`, span: 4, label: "", sublabel: "", metaRight: "", value: "", extraFields: [] },
      { id: `b_${Date.now()}_2`, span: 4, label: "", sublabel: "", metaRight: "", value: "", extraFields: [] },
      { id: `b_${Date.now()}_3`, span: 4, label: "", sublabel: "", metaRight: "", value: "", extraFields: [] }
    ]
  });
  state.sectionOrder.push(id);
  saveState();
  renderToggles();
  renderSections();
  renderPreview();
  showToast("Custom section ditambahkan");
  requestAnimationFrame(() => {
    const card = document.querySelector(`[data-sec-key="${id}"]`);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function toggleCustomSection(csIdx) {
  const cs = state.customSections[csIdx];
  if (!cs) return;
  cs.enabled = !cs.enabled;
  saveState();
  renderToggles();
  renderSections();
  renderPreview();
}

function removeCustomSection(csIdx) {
  const cs = state.customSections[csIdx];
  if (!cs) return;
  state.customSections.splice(csIdx, 1);
  state.sectionOrder = state.sectionOrder.filter(k => k !== cs.id);
  saveState();
  renderToggles();
  renderSections();
  renderPreview();
}

function updateCustomSectionTitle(csIdx, val) {
  state.customSections[csIdx].title = normDash(val);
  saveState();
  renderToggles();
  renderPreview();
}

function setCustomDirection(csIdx, dir) {
  const cs = state.customSections[csIdx];
  cs.direction = dir;
  if (dir === "horizontal" && (!cs.gridPreset || cs.gridPreset === "12")) {
    applyGridPreset(csIdx, "4|4|4", true);
  }
  saveState();
  renderSections();
  renderPreview();
}

function applyGridPreset(csIdx, presetKey, silent = false) {
  const cs = state.customSections[csIdx];
  const pattern = GRID_PRESETS[presetKey] || [12];
  cs.gridPreset = presetKey;
  cs.direction = presetKey === "12" ? cs.direction : "horizontal";
  while (cs.blocks.length < pattern.length) {
    cs.blocks.push({
      id: `b_${Date.now()}_${cs.blocks.length}`,
      span: pattern[cs.blocks.length % pattern.length],
      label: "",
      sublabel: "",
      metaRight: "",
      value: "",
      extraFields: []
    });
  }
  cs.blocks.forEach((b, i) => {
    b.span = pattern[i % pattern.length];
  });
  if (!silent) {
    saveState();
    renderSections();
    renderPreview();
  }
}

function addGridBlock(csIdx) {
  const cs = state.customSections[csIdx];
  const pattern = GRID_PRESETS[cs.gridPreset] || [12];
  const nextSpan = cs.direction === "horizontal" ? pattern[cs.blocks.length % pattern.length] : 12;
  cs.blocks.push({
    id: `b_${Date.now()}_${cs.blocks.length}`,
    span: nextSpan,
    label: "",
    sublabel: "",
    metaRight: "",
    value: "",
    extraFields: []
  });
  saveState();
  renderSections();
  renderPreview();
}

function removeGridBlock(csIdx, blkIdx) {
  state.customSections[csIdx].blocks.splice(blkIdx, 1);
  saveState();
  renderSections();
  renderPreview();
}

function updateGridBlockField(csIdx, blkIdx, field, val) {
  const b = state.customSections[csIdx].blocks[blkIdx];
  b[field] = field === "span" ? Number(val) : normDash(val);
  saveState();
  if (field === "span") renderSections();
  renderPreview();
}

function reorderGridBlock(csIdx, fromIdx, toIdx) {
  if (fromIdx === toIdx) return;
  const arr = state.customSections[csIdx].blocks;
  const [moved] = arr.splice(fromIdx, 1);
  arr.splice(toIdx, 0, moved);
  saveState();
  renderSections();
  renderPreview();
}

function addCustomBlockAttr(csIdx, blkIdx) {
  const b = state.customSections[csIdx].blocks[blkIdx];
  if (!Array.isArray(b.extraFields)) b.extraFields = [];
  b.extraFields.push({ label: "", value: "" });
  saveState();
  renderSections();
  renderPreview();
}

function updateCustomBlockAttr(csIdx, blkIdx, attrIdx, key, val) {
  state.customSections[csIdx].blocks[blkIdx].extraFields[attrIdx][key] = normDash(val);
  saveState();
  renderPreview();
}

function removeCustomBlockAttr(csIdx, blkIdx, attrIdx) {
  state.customSections[csIdx].blocks[blkIdx].extraFields.splice(attrIdx, 1);
  saveState();
  renderSections();
  renderPreview();
}

/* Contact Custom Attributes */
function addContactAttr() {
  if (!Array.isArray(state.personal.customFields)) state.personal.customFields = [];
  state.personal.customFields.push({ label: "", value: "" });
  saveState();
  renderContactAttrs();
  renderPreview();
}

function updateContactAttr(idx, key, val) {
  state.personal.customFields[idx][key] = normDash(val);
  saveState();
  renderPreview();
}

function removeContactAttr(idx) {
  state.personal.customFields.splice(idx, 1);
  saveState();
  renderContactAttrs();
  renderPreview();
}

function renderContactAttrs() {
  const el = document.getElementById("contact-custom-attrs");
  if (!el) return;
  const list = state.personal.customFields || [];
  el.innerHTML = list.map((cf, i) => `
    <div class="attr-row">
      <input data-editor-bind="personal.customFields.${i}.label" placeholder="Label" value="${esc(cf.label)}" oninput="updateContactAttr(${i}, 'label', this.value)" />
      <input data-editor-bind="personal.customFields.${i}.value" placeholder="Nilai" value="${esc(cf.value)}" oninput="updateContactAttr(${i}, 'value', this.value)" />
      <button class="btn-remove" onclick="removeContactAttr(${i})">Hapus</button>
    </div>
  `).join("");
}

/* Built-in Item Custom Attributes */
function addItemAttr(section, idx) {
  const it = state[section][idx];
  if (!Array.isArray(it.extraFields)) it.extraFields = [];
  it.extraFields.push({ label: "", value: "" });
  saveState();
  renderSections();
  renderPreview();
}

function updateItemAttr(section, idx, attrIdx, key, val) {
  state[section][idx].extraFields[attrIdx][key] = normDash(val);
  saveState();
  renderPreview();
}

function removeItemAttr(section, idx, attrIdx) {
  state[section][idx].extraFields.splice(attrIdx, 1);
  saveState();
  renderSections();
  renderPreview();
}

function renderExtraAttrsEditor(section, idx, attrs) {
  const list = attrs || [];
  if (!list.length) return "";
  const rows = list.map((a, ai) => `
    <div class="attr-row">
      <input data-editor-bind="${section}.${idx}.extraFields.${ai}.label" placeholder="Label" value="${esc(a.label)}" oninput="updateItemAttr('${section}', ${idx}, ${ai}, 'label', this.value)" />
      <input data-editor-bind="${section}.${idx}.extraFields.${ai}.value" placeholder="Nilai" value="${esc(a.value)}" oninput="updateItemAttr('${section}', ${idx}, ${ai}, 'value', this.value)" />
      <button class="btn-remove" onclick="removeItemAttr('${section}', ${idx}, ${ai})">x</button>
    </div>
  `).join("");
  return `<div class="attr-list">${rows}</div>`;
}

function updatePersonal(key, val) {
  state.personal[key] = normDash(val);
  saveState();
  renderPreview();
}

function updateField(key, val) {
  state[key] = normDash(val);
  saveState();
  renderPreview();
}

function addItem(section, silent = false) {
  const tpl = {
    experience: { role: "", company: "", location: "", period: "", bullets: [""], extraFields: [] },
    education: { institution: "", degree: "", location: "", period: "", details: [""], extraFields: [] },
    projects: { name: "", techStack: "", period: "", bullets: [""], extraFields: [] },
    leadership: { organization: "", role: "", location: "", period: "", bullets: [""], extraFields: [] },
    volunteering: { organization: "", role: "", location: "", period: "", bullets: [""], extraFields: [] },
    awards: { title: "", issuer: "", year: "", extraFields: [] },
    courses: { name: "", provider: "", year: "", extraFields: [] },
    skills: { category: "", items: "" }
  };
  if (!Array.isArray(state[section])) state[section] = [];
  state[section].push(tpl[section]);
  if (!silent) {
    saveState();
    renderSections();
    renderPreview();
  }
}

function removeItem(section, idx) {
  state[section].splice(idx, 1);
  saveState();
  renderSections();
  renderPreview();
}

function updateListItem(section, idx, key, val) {
  state[section][idx][key] = normDash(val);
  saveState();
  renderPreview();
}

function updateBullets(section, idx, key, text) {
  state[section][idx][key] = normDash(text).split("\n");
  saveState();
  renderPreview();
}

function syncTopbar() {
  document.querySelectorAll("#layout-seg button").forEach(b => {
    b.classList.toggle("active", b.dataset.layout === state.layout);
  });
  document.getElementById("paper-select").value = state.paperSize || "A4";
  const fnEl = document.getElementById("file-name-input");
  if (document.activeElement !== fnEl) fnEl.value = state.fileName || "";
  document.getElementById("btn-edit-canvas").classList.toggle("on", editCanvasMode);
  syncPhotoControls();
}

function syncPhotoControls() {
  const row = document.getElementById("photo-upload-row");
  const thumb = document.getElementById("photo-thumb");
  const btnDel = document.getElementById("btn-remove-photo");
  if (!row) return;
  row.classList.toggle("visible", state.layout === "id_photo");
  const photo = (state.personal && state.personal.photo) || "";
  if (photo) {
    thumb.innerHTML = `<img src="${photo}" alt="Foto" />`;
    btnDel.style.display = "inline-block";
  } else {
    thumb.innerHTML = "3x4";
    btnDel.style.display = "none";
  }
}

function handlePhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const targetRatio = 0.78;
      const curRatio = img.width / img.height;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (curRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / targetRatio;
        sy = Math.max(0, (img.height - sh) * 0.25);
      }
      const canvas = document.createElement("canvas");
      canvas.width = 360;
      canvas.height = 462;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      state.personal.photo = canvas.toDataURL("image/jpeg", 0.92);
      saveState();
      syncPhotoControls();
      renderPreview();
      showToast("Foto profil dimuat");
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
  e.target.value = "";
}

function removePhoto() {
  state.personal.photo = "";
  saveState();
  syncPhotoControls();
  renderPreview();
  showToast("Foto dihapus");
}

function renderToggles() {
  const builtin = SECTION_DEFS.map(s => {
    const on = !!state.enabledSections[s.key];
    return `<button class="toggle-chip ${on ? "on" : ""}" onclick="toggleSection('${s.key}')">
      <span class="toggle-dot"></span>${s.label}
    </button>`;
  }).join("");

  const custom = (state.customSections || []).map((cs, i) => `
    <button class="toggle-chip ${cs.enabled ? "on" : ""}" onclick="toggleCustomSection(${i})">
      <span class="toggle-dot"></span>${esc(cs.title || `Custom ${i + 1}`)}
    </button>
  `).join("");

  const resetChip = state.customOrder
    ? `<button class="toggle-chip" onclick="resetSectionOrder()">Reset Urutan</button>`
    : "";

  document.getElementById("toggles-bar").innerHTML = builtin + custom +
    `<button class="toggle-chip add-chip" onclick="addCustomSection()">+ Add Section</button>` + resetChip;
}

function renderPersonalInputs() {
  ["fullName", "headline", "location", "phone", "email", "linkedin", "github", "portfolio"].forEach(k => {
    const el = document.getElementById(`p-${k}`);
    if (el) el.value = state.personal[k] || "";
  });
  renderContactAttrs();
}

function secCardShell(secKey, titleHtml, extraRightHtml, bodyHtml) {
  return `
    <div class="card sec-card" data-sec-key="${secKey}">
      <div class="card-head">
        <div class="card-head-left">
          <span class="drag-handle" data-sec-handle="${secKey}" title="Drag untuk ubah urutan">⋮⋮</span>
          ${titleHtml}
        </div>
        <div class="card-head-actions">
          ${extraRightHtml}
          <button class="icon-btn" title="Naik" onclick="moveSectionStep('${secKey}', -1)">↑</button>
          <button class="icon-btn" title="Turun" onclick="moveSectionStep('${secKey}', 1)">↓</button>
        </div>
      </div>
      ${bodyHtml}
    </div>
  `;
}

function renderBuiltInSectionCard(key) {
  if (!state.enabledSections[key]) return "";

  if (key === "summary") {
    return secCardShell("summary", `<h2 class="card-title">Summary</h2>`, "", `
      <div class="field">
        <textarea data-editor-bind="summary" placeholder="Ringkasan singkat..." oninput="updateField('summary', this.value)">${esc(state.summary)}</textarea>
      </div>
    `);
  }

  if (key === "education") {
    const body = (state.education || []).map((e, i) => `
      <div class="subcard">
        <div class="subcard-top">
          <span class="subcard-idx">#${i + 1}</span>
          <div>
            <button class="btn-ghost" onclick="addItemAttr('education', ${i})">+ Atribut</button>
            <button class="btn-remove" onclick="removeItem('education', ${i})">Hapus</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Institusi</label><input data-editor-bind="education.${i}.institution" value="${esc(e.institution)}" oninput="updateListItem('education', ${i}, 'institution', this.value)" /></div>
          <div class="field"><label>Jurusan / Gelar</label><input data-editor-bind="education.${i}.degree" value="${esc(e.degree)}" oninput="updateListItem('education', ${i}, 'degree', this.value)" /></div>
          <div class="field"><label>Lokasi</label><input data-editor-bind="education.${i}.location" value="${esc(e.location)}" oninput="updateListItem('education', ${i}, 'location', this.value)" /></div>
          <div class="field"><label>Periode</label><input data-editor-bind="education.${i}.period" value="${esc(e.period)}" oninput="updateListItem('education', ${i}, 'period', this.value)" /></div>
        </div>
        ${renderExtraAttrsEditor("education", i, e.extraFields)}
        <div class="field" style="margin-top:6px;">
          <label>IPK / Mata Kuliah Relevan</label>
          <textarea data-editor-bind="education.${i}.details" style="min-height:48px" oninput="updateBullets('education', ${i}, 'details', this.value)">${esc((e.details || []).join("\n"))}</textarea>
        </div>
      </div>
    `).join("");
    return secCardShell("education", `<h2 class="card-title">Education</h2>`, `<button class="btn-ghost" onclick="addItem('education')">+ Tambah</button>`, body);
  }

  if (key === "experience") {
    const body = (state.experience || []).map((e, i) => `
      <div class="subcard">
        <div class="subcard-top">
          <span class="subcard-idx">#${i + 1}</span>
          <div>
            <button class="btn-ghost" onclick="addItemAttr('experience', ${i})">+ Atribut</button>
            <button class="btn-remove" onclick="removeItem('experience', ${i})">Hapus</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Posisi</label><input data-editor-bind="experience.${i}.role" value="${esc(e.role)}" oninput="updateListItem('experience', ${i}, 'role', this.value)" /></div>
          <div class="field"><label>Perusahaan</label><input data-editor-bind="experience.${i}.company" value="${esc(e.company)}" oninput="updateListItem('experience', ${i}, 'company', this.value)" /></div>
          <div class="field"><label>Lokasi</label><input data-editor-bind="experience.${i}.location" value="${esc(e.location)}" oninput="updateListItem('experience', ${i}, 'location', this.value)" /></div>
          <div class="field"><label>Periode</label><input data-editor-bind="experience.${i}.period" value="${esc(e.period)}" oninput="updateListItem('experience', ${i}, 'period', this.value)" /></div>
        </div>
        ${renderExtraAttrsEditor("experience", i, e.extraFields)}
        <div class="field" style="margin-top:6px;">
          <label>Poin Pencapaian</label>
          <textarea data-editor-bind="experience.${i}.bullets" oninput="updateBullets('experience', ${i}, 'bullets', this.value)">${esc((e.bullets || []).join("\n"))}</textarea>
        </div>
      </div>
    `).join("");
    return secCardShell("experience", `<h2 class="card-title">Work Experience</h2>`, `<button class="btn-ghost" onclick="addItem('experience')">+ Tambah</button>`, body);
  }

  if (key === "projects") {
    const body = (state.projects || []).map((p, i) => `
      <div class="subcard">
        <div class="subcard-top">
          <span class="subcard-idx">#${i + 1}</span>
          <div>
            <button class="btn-ghost" onclick="addItemAttr('projects', ${i})">+ Atribut</button>
            <button class="btn-remove" onclick="removeItem('projects', ${i})">Hapus</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Nama Project</label><input data-editor-bind="projects.${i}.name" value="${esc(p.name)}" oninput="updateListItem('projects', ${i}, 'name', this.value)" /></div>
          <div class="field"><label>Tech / Tools</label><input data-editor-bind="projects.${i}.techStack" value="${esc(p.techStack)}" oninput="updateListItem('projects', ${i}, 'techStack', this.value)" /></div>
        </div>
        <div class="field"><label>Periode</label><input data-editor-bind="projects.${i}.period" value="${esc(p.period)}" oninput="updateListItem('projects', ${i}, 'period', this.value)" /></div>
        ${renderExtraAttrsEditor("projects", i, p.extraFields)}
        <div class="field" style="margin-top:6px;">
          <label>Deskripsi</label>
          <textarea data-editor-bind="projects.${i}.bullets" style="min-height:52px" oninput="updateBullets('projects', ${i}, 'bullets', this.value)">${esc((p.bullets || []).join("\n"))}</textarea>
        </div>
      </div>
    `).join("");
    return secCardShell("projects", `<h2 class="card-title">Projects</h2>`, `<button class="btn-ghost" onclick="addItem('projects')">+ Tambah</button>`, body);
  }

  if (key === "leadership" || key === "volunteering") {
    const title = key === "leadership" ? "Organizations" : "Volunteering & Community Service";
    const orgLabel = key === "leadership" ? "Organisasi" : "Instansi / Acara";
    const body = (state[key] || []).map((x, i) => `
      <div class="subcard">
        <div class="subcard-top">
          <span class="subcard-idx">#${i + 1}</span>
          <div>
            <button class="btn-ghost" onclick="addItemAttr('${key}', ${i})">+ Atribut</button>
            <button class="btn-remove" onclick="removeItem('${key}', ${i})">Hapus</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="field"><label>${orgLabel}</label><input data-editor-bind="${key}.${i}.organization" value="${esc(x.organization)}" oninput="updateListItem('${key}', ${i}, 'organization', this.value)" /></div>
          <div class="field"><label>Posisi</label><input data-editor-bind="${key}.${i}.role" value="${esc(x.role)}" oninput="updateListItem('${key}', ${i}, 'role', this.value)" /></div>
          <div class="field"><label>Lokasi</label><input data-editor-bind="${key}.${i}.location" value="${esc(x.location)}" oninput="updateListItem('${key}', ${i}, 'location', this.value)" /></div>
          <div class="field"><label>Periode</label><input data-editor-bind="${key}.${i}.period" value="${esc(x.period)}" oninput="updateListItem('${key}', ${i}, 'period', this.value)" /></div>
        </div>
        ${renderExtraAttrsEditor(key, i, x.extraFields)}
        <div class="field" style="margin-top:6px;">
          <label>Kontribusi</label>
          <textarea data-editor-bind="${key}.${i}.bullets" style="min-height:52px" oninput="updateBullets('${key}', ${i}, 'bullets', this.value)">${esc((x.bullets || []).join("\n"))}</textarea>
        </div>
      </div>
    `).join("");
    return secCardShell(key, `<h2 class="card-title">${title}</h2>`, `<button class="btn-ghost" onclick="addItem('${key}')">+ Tambah</button>`, body);
  }

  if (key === "awards") {
    const body = (state.awards || []).map((a, i) => `
      <div class="subcard">
        <div class="subcard-top">
          <span class="subcard-idx">#${i + 1}</span>
          <div>
            <button class="btn-ghost" onclick="addItemAttr('awards', ${i})">+ Atribut</button>
            <button class="btn-remove" onclick="removeItem('awards', ${i})">Hapus</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Penghargaan / Lomba</label><input data-editor-bind="awards.${i}.title" value="${esc(a.title)}" oninput="updateListItem('awards', ${i}, 'title', this.value)" /></div>
          <div class="field"><label>Penyelenggara</label><input data-editor-bind="awards.${i}.issuer" value="${esc(a.issuer)}" oninput="updateListItem('awards', ${i}, 'issuer', this.value)" /></div>
        </div>
        <div class="field"><label>Tahun</label><input data-editor-bind="awards.${i}.year" value="${esc(a.year)}" oninput="updateListItem('awards', ${i}, 'year', this.value)" /></div>
        ${renderExtraAttrsEditor("awards", i, a.extraFields)}
      </div>
    `).join("");
    return secCardShell("awards", `<h2 class="card-title">Awards</h2>`, `<button class="btn-ghost" onclick="addItem('awards')">+ Tambah</button>`, body);
  }

  if (key === "courses") {
    const body = (state.courses || []).map((c, i) => `
      <div class="subcard">
        <div class="subcard-top">
          <span class="subcard-idx">#${i + 1}</span>
          <div>
            <button class="btn-ghost" onclick="addItemAttr('courses', ${i})">+ Atribut</button>
            <button class="btn-remove" onclick="removeItem('courses', ${i})">Hapus</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Nama Sertifikasi / Kursus</label><input data-editor-bind="courses.${i}.name" value="${esc(c.name)}" oninput="updateListItem('courses', ${i}, 'name', this.value)" /></div>
          <div class="field"><label>Penyelenggara</label><input data-editor-bind="courses.${i}.provider" value="${esc(c.provider)}" oninput="updateListItem('courses', ${i}, 'provider', this.value)" /></div>
        </div>
        <div class="field"><label>Tahun</label><input data-editor-bind="courses.${i}.year" value="${esc(c.year)}" oninput="updateListItem('courses', ${i}, 'year', this.value)" /></div>
        ${renderExtraAttrsEditor("courses", i, c.extraFields)}
      </div>
    `).join("");
    return secCardShell("courses", `<h2 class="card-title">Certifications &amp; Training</h2>`, `<button class="btn-ghost" onclick="addItem('courses')">+ Tambah</button>`, body);
  }

  if (key === "skills") {
    const body = (state.skills || []).map((s, i) => `
      <div class="subcard">
        <div class="subcard-top">
          <span class="subcard-idx">#${i + 1}</span>
          <button class="btn-remove" onclick="removeItem('skills', ${i})">Hapus</button>
        </div>
        <div class="grid-2">
          <div class="field"><label>Kategori</label><input data-editor-bind="skills.${i}.category" value="${esc(s.category)}" oninput="updateListItem('skills', ${i}, 'category', this.value)" /></div>
          <div class="field"><label>Daftar Skill</label><input data-editor-bind="skills.${i}.items" value="${esc(s.items)}" oninput="updateListItem('skills', ${i}, 'items', this.value)" /></div>
        </div>
      </div>
    `).join("") + `
      <div class="field" style="margin-top:9px;">
        <label>Bahasa</label>
        <input data-editor-bind="languages" value="${esc(state.languages)}" oninput="updateField('languages', this.value)" />
      </div>
    `;
    return secCardShell("skills", `<h2 class="card-title">Skills &amp; Languages</h2>`, `<button class="btn-ghost" onclick="addItem('skills')">+ Kategori</button>`, body);
  }

  return "";
}

function renderCustomSectionCard(csIdx) {
  const cs = state.customSections[csIdx];
  if (!cs || !cs.enabled) return "";
  const isHoriz = cs.direction === "horizontal";

  const presetButtons = Object.keys(GRID_PRESETS).map(pk => `
    <button class="preset-pill ${cs.gridPreset === pk ? "active" : ""}" onclick="applyGridPreset(${csIdx}, '${pk}')">${pk}</button>
  `).join("");

  const blocksHtml = (cs.blocks || []).map((b, bi) => {
    const colSpan = isHoriz ? Math.max(1, Math.min(12, Number(b.span) || 12)) : 12;
    const attrsHtml = (b.extraFields || []).map((a, ai) => `
      <div class="attr-row">
        <input data-editor-bind="customSections.${csIdx}.blocks.${bi}.extraFields.${ai}.label" placeholder="Label" value="${esc(a.label)}" oninput="updateCustomBlockAttr(${csIdx}, ${bi}, ${ai}, 'label', this.value)" />
        <input data-editor-bind="customSections.${csIdx}.blocks.${bi}.extraFields.${ai}.value" placeholder="Nilai" value="${esc(a.value)}" oninput="updateCustomBlockAttr(${csIdx}, ${bi}, ${ai}, 'value', this.value)" />
        <button class="btn-remove" onclick="removeCustomBlockAttr(${csIdx}, ${bi}, ${ai})">x</button>
      </div>
    `).join("");

    const narrowCls = isHoriz && colSpan <= 4 ? "narrow-block" : "";
    return `
      <div class="grid-block ${narrowCls}" style="grid-column: span ${colSpan};" data-block-cs="${csIdx}" data-block-idx="${bi}">
        <div class="grid-block-top">
          <div style="display:flex; align-items:center; gap:4px; min-width:0;">
            <span class="drag-handle" data-blk-handle="${csIdx}:${bi}" title="Drag blok">⋮⋮</span>
            ${isHoriz ? `
              <select class="span-select" title="Lebar kolom (dari 12)" onchange="updateGridBlockField(${csIdx}, ${bi}, 'span', this.value)">
                ${[3, 4, 6, 8, 9, 12].map(v => `<option value="${v}" ${colSpan === v ? "selected" : ""}>${v}/12</option>`).join("")}
              </select>
            ` : `<span class="subcard-idx">#${bi + 1}</span>`}
          </div>
          <div style="display:flex; align-items:center; gap:2px; flex-shrink:0;">
            <button class="btn-ghost" style="padding:0 5px; font-size:11px;" onclick="addCustomBlockAttr(${csIdx}, ${bi})">+Atr</button>
            <button class="btn-remove" onclick="removeGridBlock(${csIdx}, ${bi})">x</button>
          </div>
        </div>
        <div class="field"><input data-editor-bind="customSections.${csIdx}.blocks.${bi}.label" placeholder="Judul / Label" value="${esc(b.label)}" oninput="updateGridBlockField(${csIdx}, ${bi}, 'label', this.value)" /></div>
        <div class="grid-sub-row">
          <input style="width:100%; border:1px solid var(--border); border-radius:6px; padding:5px 7px; font-size:12px;" data-editor-bind="customSections.${csIdx}.blocks.${bi}.sublabel" placeholder="Subjudul" value="${esc(b.sublabel)}" oninput="updateGridBlockField(${csIdx}, ${bi}, 'sublabel', this.value)" />
          <input style="width:100%; border:1px solid var(--border); border-radius:6px; padding:5px 7px; font-size:12px;" data-editor-bind="customSections.${csIdx}.blocks.${bi}.metaRight" placeholder="Tahun / Info" value="${esc(b.metaRight)}" oninput="updateGridBlockField(${csIdx}, ${bi}, 'metaRight', this.value)" />
        </div>
        ${attrsHtml ? `<div class="attr-list" style="margin:0 0 6px;">${attrsHtml}</div>` : ""}
        <div class="field">
          <textarea data-editor-bind="customSections.${csIdx}.blocks.${bi}.value" style="min-height:46px; font-size:12px;" placeholder="Isi / poin..." oninput="updateGridBlockField(${csIdx}, ${bi}, 'value', this.value)">${esc(b.value)}</textarea>
        </div>
      </div>
    `;
  }).join("");

  const body = `
    <div class="grid-builder-bar">
      <div class="seg">
        <button class="${!isHoriz ? "active" : ""}" onclick="setCustomDirection(${csIdx}, 'vertical')">Vertikal</button>
        <button class="${isHoriz ? "active" : ""}" onclick="setCustomDirection(${csIdx}, 'horizontal')">Horizontal</button>
      </div>
      ${isHoriz ? `<div class="grid-presets">${presetButtons}</div>` : ""}
    </div>
    <div class="custom-grid">${blocksHtml}</div>
  `;

  const titleInput = `<input class="card-title-input" data-editor-bind="customSections.${csIdx}.title" value="${esc(cs.title)}" placeholder="Judul Section..." oninput="updateCustomSectionTitle(${csIdx}, this.value)" />`;
  const actions = `
    <button class="btn-ghost" onclick="addGridBlock(${csIdx})">+ Blok</button>
    <button class="btn-remove" onclick="removeCustomSection(${csIdx})">Hapus</button>
  `;
  return secCardShell(cs.id, titleInput, actions, body);
}

function renderSections() {
  const parts = [];
  for (const key of state.sectionOrder) {
    if (SECTION_DEFS.some(d => d.key === key)) {
      const html = renderBuiltInSectionCard(key);
      if (html) parts.push(html);
    } else {
      const csIdx = (state.customSections || []).findIndex(c => c.id === key);
      if (csIdx >= 0) {
        const html = renderCustomSectionCard(csIdx);
        if (html) parts.push(html);
      }
    }
  }
  parts.push(`<button class="add-section-bottom" onclick="addCustomSection()">+ Add Section</button>`);
  document.getElementById("sections-container").innerHTML = parts.join("");
  bindEditorDragAndDrop();
}

/* Snappy HTML5 Drag-and-Drop strictly inside Left Editor (sections + grid blocks) */
function bindEditorDragAndDrop() {
  const container = document.getElementById("sections-container");
  if (!container) return;

  container.querySelectorAll("[data-sec-handle]").forEach(handle => {
    const card = handle.closest(".sec-card");
    handle.addEventListener("pointerdown", () => { card.setAttribute("draggable", "true"); });
    handle.addEventListener("pointerup", () => { card.removeAttribute("draggable"); });
  });

  container.querySelectorAll("[data-blk-handle]").forEach(handle => {
    const blk = handle.closest(".grid-block");
    handle.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      blk.setAttribute("draggable", "true");
    });
    handle.addEventListener("pointerup", () => { blk.removeAttribute("draggable"); });
  });

  // Section drag events
  container.querySelectorAll(".sec-card").forEach(card => {
    card.addEventListener("dragstart", (e) => {
      if (e.target !== card) return;
      dragCtx = { type: "section", key: card.dataset.secKey };
      card.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", card.dataset.secKey);
    });
    card.addEventListener("dragend", () => {
      card.removeAttribute("draggable");
      card.classList.remove("dragging");
      container.querySelectorAll(".drop-before, .drop-after").forEach(el => el.classList.remove("drop-before", "drop-after"));
      dragCtx = null;
    });
    card.addEventListener("dragover", (e) => {
      if (!dragCtx || dragCtx.type !== "section" || dragCtx.key === card.dataset.secKey) return;
      e.preventDefault();
      const rect = card.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      card.classList.toggle("drop-after", after);
      card.classList.toggle("drop-before", !after);
    });
    card.addEventListener("dragleave", () => {
      card.classList.remove("drop-before", "drop-after");
    });
    card.addEventListener("drop", (e) => {
      if (!dragCtx || dragCtx.type !== "section" || dragCtx.key === card.dataset.secKey) return;
      e.preventDefault();
      const rect = card.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      const fromKey = dragCtx.key;
      dragCtx = null;
      reorderSectionDrop(fromKey, card.dataset.secKey, after);
    });
  });

  // Grid block drag events
  container.querySelectorAll(".grid-block").forEach(blk => {
    blk.addEventListener("dragstart", (e) => {
      e.stopPropagation();
      dragCtx = { type: "block", csIdx: Number(blk.dataset.blockCs), blkIdx: Number(blk.dataset.blockIdx) };
      blk.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", `${dragCtx.csIdx}:${dragCtx.blkIdx}`);
    });
    blk.addEventListener("dragend", (e) => {
      e.stopPropagation();
      blk.removeAttribute("draggable");
      blk.classList.remove("dragging");
      container.querySelectorAll(".drop-target").forEach(el => el.classList.remove("drop-target"));
      dragCtx = null;
    });
    blk.addEventListener("dragover", (e) => {
      if (!dragCtx || dragCtx.type !== "block") return;
      const csIdx = Number(blk.dataset.blockCs);
      const blkIdx = Number(blk.dataset.blockIdx);
      if (csIdx !== dragCtx.csIdx || blkIdx === dragCtx.blkIdx) return;
      e.preventDefault();
      e.stopPropagation();
      blk.classList.add("drop-target");
    });
    blk.addEventListener("dragleave", () => blk.classList.remove("drop-target"));
    blk.addEventListener("drop", (e) => {
      if (!dragCtx || dragCtx.type !== "block") return;
      const csIdx = Number(blk.dataset.blockCs);
      const blkIdx = Number(blk.dataset.blockIdx);
      if (csIdx !== dragCtx.csIdx || blkIdx === dragCtx.blkIdx) return;
      e.preventDefault();
      e.stopPropagation();
      const fromIdx = dragCtx.blkIdx;
      dragCtx = null;
      reorderGridBlock(csIdx, fromIdx, blkIdx);
    });
  });
}

function edAttr(bindPath, singleLine = true) {
  if (!editCanvasMode) return "";
  return `data-bind="${bindPath}" data-single="${singleLine ? "1" : "0"}" contenteditable="true" spellcheck="false"`;
}

function nonEmptyIndexed(arr) {
  return (arr || []).map((text, idx) => ({ text: normDash(text).trim(), idx })).filter(x => x.text);
}

function renderExtraAttrsPreview(basePath, attrs) {
  const valid = (attrs || []).map((a, idx) => ({ a, idx })).filter(({ a }) => normDash(a.value || "").trim());
  if (!valid.length) return "";
  const chunks = valid.map(({ a, idx }) => {
    const lbl = normDash(a.label || "").trim();
    const val = esc(a.value);
    if (lbl) {
      return `<span><strong ${edAttr(`${basePath}.extraFields.${idx}.label`)}>${esc(lbl)}</strong>: <span ${edAttr(`${basePath}.extraFields.${idx}.value`)}>${val}</span></span>`;
    }
    return `<span ${edAttr(`${basePath}.extraFields.${idx}.value`)}>${val}</span>`;
  });
  return `<div class="cv-meta-line">${chunks.join(`<span contenteditable="false">  |  </span>`)}</div>`;
}

function buildContactSpans(sep) {
  const p = state.personal || {};
  const keys = ["location", "phone", "email", "linkedin", "github", "portfolio"];
  const parts = keys
    .filter(k => normDash(p[k] || "").trim())
    .map(k => `<span ${edAttr(`personal.${k}`)}>${esc(p[k])}</span>`);

  (p.customFields || []).forEach((cf, i) => {
    const val = normDash(cf.value || "").trim();
    if (!val) return;
    const lbl = normDash(cf.label || "").trim();
    if (lbl) {
      parts.push(`<span><span ${edAttr(`personal.customFields.${i}.label`)}>${esc(lbl)}</span>: <span ${edAttr(`personal.customFields.${i}.value`)}>${esc(val)}</span></span>`);
    } else {
      parts.push(`<span ${edAttr(`personal.customFields.${i}.value`)}>${esc(val)}</span>`);
    }
  });
  return parts.join(`<span contenteditable="false">${esc(sep)}</span>`);
}

function buildVisualHtml() {
  const l = state.layout || "classic";
  const sz = state.paperSize || "A4";
  const en = state.enabledSections || {};
  const p = state.personal || {};
  const centered = l === "harvard" || l === "jakes";
  const sep = l === "id_photo" ? " | " : (l === "classic" || l === "jakes" ? "  |  " : "  •  ");

  const fullName = esc((p.fullName || "YOUR NAME").trim());
  const headline = esc((p.headline || "").trim());
  const contactHtml = buildContactSpans(sep);

  let html = "";
  if (l === "id_photo") {
    const photoBlock = p.photo
      ? `<img class="id-photo-box" src="${p.photo}" alt="Foto Profil" />`
      : `<div class="id-photo-placeholder" onclick="document.getElementById('photo-upload-input').click()">Upload<br/>Foto 3x4</div>`;
    const summaryInside = en.summary && (state.summary || "").trim()
      ? `<p class="cv-p" style="margin-top:3pt;" ${edAttr("summary", false)}>${esc(state.summary)}</p>`
      : "";
    html = `<div class="id-photo-hdr">
      ${photoBlock}
      <div class="id-photo-right">
        <h2 class="cv-name"><span ${edAttr("personal.fullName")}>${fullName}</span></h2>
        ${contactHtml ? `<div class="cv-contact">${contactHtml}</div>` : ""}
        ${summaryInside}
      </div>
    </div>`;
  } else {
    html = `<div class="${centered ? "cv-hdr-center" : ""} ${l !== "jakes" ? "cv-hdr-rule" : ""}" style="${l === "jakes" ? "margin-bottom:6pt;" : ""}">
      <h2 class="cv-name"><span ${edAttr("personal.fullName")}>${fullName}</span></h2>
      ${headline && (l === "classic" || l === "hybrid") ? `<div class="cv-headline" style="${l === "hybrid" ? "font-weight:700;" : ""}"><span ${edAttr("personal.headline")}>${headline}</span></div>` : ""}
      ${contactHtml ? `<div class="cv-contact">${contactHtml}</div>` : ""}
    </div>`;
  }

  const builders = {
    summary: () => {
      if (l === "id_photo" || !en.summary || !(state.summary || "").trim()) return "";
      return `<div class="cv-sec-title">Summary</div><p class="cv-p" ${edAttr("summary", false)}>${esc(state.summary)}</p>`;
    },
    education: () => {
      if (!en.education) return "";
      const items = (state.education || []).map((e, i) => ({ e, i })).filter(({ e }) => (e.institution || e.degree || "").trim());
      if (!items.length) return "";
      return `<div class="cv-sec-title">Education</div>` + items.map(({ e, i }) => {
        const det = nonEmptyIndexed(e.details);
        const upperCls = l === "harvard" ? "cv-upper" : "";
        let head = "";
        if (l === "harvard" || l === "jakes") {
          head = `<div class="cv-row"><strong class="${upperCls}" ${edAttr(`education.${i}.institution`)}>${esc(e.institution)}</strong><span class="cv-right" ${edAttr(`education.${i}.location`)}>${esc(e.location)}</span></div>
                  <div class="cv-row-sub"><span ${edAttr(`education.${i}.degree`)}>${esc(e.degree)}</span><span ${edAttr(`education.${i}.period`)}>${esc(e.period)}</span></div>`;
        } else if (l === "id_photo") {
          head = `<div class="cv-row"><span><strong ${edAttr(`education.${i}.institution`)}>${esc(e.institution)}</strong>${e.location ? `<span class="cv-muted"> - <span ${edAttr(`education.${i}.location`)}>${esc(e.location)}</span></span>` : ""}</span><span class="cv-right" ${edAttr(`education.${i}.period`)}>${esc(e.period)}</span></div>
                  ${e.degree ? `<div class="cv-row-sub"><span ${edAttr(`education.${i}.degree`)}>${esc(e.degree)}</span></div>` : ""}`;
        } else {
          head = `<div class="cv-row"><span><strong ${edAttr(`education.${i}.institution`)}>${esc(e.institution)}</strong>${e.degree ? ` - <span ${edAttr(`education.${i}.degree`)}>${esc(e.degree)}</span>` : ""}</span><span class="cv-right" ${edAttr(`education.${i}.period`)}>${esc(e.period)}</span></div>
                  ${e.location ? `<div class="cv-row-sub"><span ${edAttr(`education.${i}.location`)}>${esc(e.location)}</span></div>` : ""}`;
        }
        const attrs = renderExtraAttrsPreview(`education.${i}`, e.extraFields);
        const body = det.length
          ? (l === "harvard" || l === "id_photo"
            ? `<ul class="cv-ul">${det.map(d => `<li ${edAttr(`education.${i}.details.${d.idx}`, false)}>${esc(d.text)}</li>`).join("")}</ul>`
            : det.map(d => `<p class="cv-p" ${edAttr(`education.${i}.details.${d.idx}`, false)}>${esc(d.text)}</p>`).join(""))
          : "";
        return head + attrs + body;
      }).join("");
    },
    experience: () => {
      if (!en.experience) return "";
      const items = (state.experience || []).map((e, i) => ({ e, i })).filter(({ e }) => (e.role || e.company || "").trim());
      if (!items.length) return "";
      const title = l === "harvard" || l === "jakes" ? "Experience" : "Work Experience";
      return `<div class="cv-sec-title">${title}</div>` + items.map(({ e, i }) => {
        const bullets = nonEmptyIndexed(e.bullets);
        let head = "";
        if (l === "harvard") {
          head = `<div class="cv-row"><strong class="cv-upper" ${edAttr(`experience.${i}.company`)}>${esc(e.company)}</strong><span class="cv-right" ${edAttr(`experience.${i}.location`)}>${esc(e.location)}</span></div>
                  <div class="cv-row-sub"><span ${edAttr(`experience.${i}.role`)}>${esc(e.role)}</span><span ${edAttr(`experience.${i}.period`)}>${esc(e.period)}</span></div>`;
        } else if (l === "jakes") {
          head = `<div class="cv-row"><strong ${edAttr(`experience.${i}.role`)}>${esc(e.role)}</strong><span class="cv-right" ${edAttr(`experience.${i}.period`)}>${esc(e.period)}</span></div>
                  <div class="cv-row-sub"><span ${edAttr(`experience.${i}.company`)}>${esc(e.company)}</span><span ${edAttr(`experience.${i}.location`)}>${esc(e.location)}</span></div>`;
        } else if (l === "id_photo") {
          head = `<div class="cv-row"><span><strong ${edAttr(`experience.${i}.company`)}>${esc(e.company || e.role)}</strong>${e.location ? `<span class="cv-muted"> - <span ${edAttr(`experience.${i}.location`)}>${esc(e.location)}</span></span>` : ""}</span><span class="cv-right" ${edAttr(`experience.${i}.period`)}>${esc(e.period)}</span></div>
                  ${e.company && e.role ? `<div class="cv-row-sub"><span ${edAttr(`experience.${i}.role`)}>${esc(e.role)}</span></div>` : ""}`;
        } else {
          head = `<div class="cv-row"><span><strong ${edAttr(`experience.${i}.role`)}>${esc(e.role)}</strong>${e.company ? ` - <span ${edAttr(`experience.${i}.company`)}>${esc(e.company)}</span>` : ""}</span><span class="cv-right" ${edAttr(`experience.${i}.period`)}>${esc(e.period)}</span></div>
                  ${e.location ? `<div class="cv-row-sub"><span ${edAttr(`experience.${i}.location`)}>${esc(e.location)}</span></div>` : ""}`;
        }
        return head + renderExtraAttrsPreview(`experience.${i}`, e.extraFields) + (bullets.length ? `<ul class="cv-ul">${bullets.map(b => `<li ${edAttr(`experience.${i}.bullets.${b.idx}`, false)}>${esc(b.text)}</li>`).join("")}</ul>` : "");
      }).join("");
    },
    projects: () => {
      if (!en.projects) return "";
      const items = (state.projects || []).map((x, i) => ({ x, i })).filter(({ x }) => (x.name || "").trim());
      if (!items.length) return "";
      return `<div class="cv-sec-title">Projects</div>` + items.map(({ x, i }) => {
        const bullets = nonEmptyIndexed(x.bullets);
        const stackPart = x.techStack
          ? (l === "id_photo" ? `<span class="cv-muted"> | <em ${edAttr(`projects.${i}.techStack`)}>${esc(x.techStack)}</em></span>` : ` | <em ${edAttr(`projects.${i}.techStack`)}>${esc(x.techStack)}</em>`)
          : "";
        return `<div class="cv-row"><span><strong ${edAttr(`projects.${i}.name`)}>${esc(x.name)}</strong>${stackPart}</span><span class="cv-right" ${edAttr(`projects.${i}.period`)}>${esc(x.period)}</span></div>` +
          renderExtraAttrsPreview(`projects.${i}`, x.extraFields) +
          (bullets.length ? `<ul class="cv-ul">${bullets.map(b => `<li ${edAttr(`projects.${i}.bullets.${b.idx}`, false)}>${esc(b.text)}</li>`).join("")}</ul>` : "");
      }).join("");
    },
    leadership: () => renderOrgPreview("leadership", "Leadership & Organizations"),
    volunteering: () => renderOrgPreview("volunteering", "Volunteering & Community Service"),
    awards: () => {
      if (!en.awards) return "";
      const items = (state.awards || []).map((a, i) => ({ a, i })).filter(({ a }) => (a.title || "").trim());
      if (!items.length) return "";
      return `<div class="cv-sec-title">Achievements &amp; Awards</div>` + items.map(({ a, i }) => {
        const iss = a.issuer ? (l === "id_photo" ? `<span class="cv-muted"> - <span ${edAttr(`awards.${i}.issuer`)}>${esc(a.issuer)}</span></span>` : ` - <span ${edAttr(`awards.${i}.issuer`)}>${esc(a.issuer)}</span>`) : "";
        return `<div class="cv-row"><span><strong ${edAttr(`awards.${i}.title`)}>${esc(a.title)}</strong>${iss}</span><span class="cv-right" ${edAttr(`awards.${i}.year`)}>${esc(a.year)}</span></div>` +
          renderExtraAttrsPreview(`awards.${i}`, a.extraFields);
      }).join("");
    },
    courses: () => {
      if (!en.courses) return "";
      const items = (state.courses || []).map((c, i) => ({ c, i })).filter(({ c }) => (c.name || "").trim());
      if (!items.length) return "";
      return `<div class="cv-sec-title">Certifications &amp; Training</div>` + items.map(({ c, i }) => {
        const prov = c.provider ? (l === "id_photo" ? `<span class="cv-muted"> - <span ${edAttr(`courses.${i}.provider`)}>${esc(c.provider)}</span></span>` : ` - <span ${edAttr(`courses.${i}.provider`)}>${esc(c.provider)}</span>`) : "";
        return `<div class="cv-row"><span><strong ${edAttr(`courses.${i}.name`)}>${esc(c.name)}</strong>${prov}</span><span class="cv-right" ${edAttr(`courses.${i}.year`)}>${esc(c.year)}</span></div>` +
          renderExtraAttrsPreview(`courses.${i}`, c.extraFields);
      }).join("");
    },
    skills: () => {
      if (!en.skills) return "";
      const items = (state.skills || []).map((s, i) => ({ s, i })).filter(({ s }) => (s.items || "").trim());
      const langs = normDash(state.languages || "").trim();
      if (!items.length && !langs) return "";
      const title = l === "jakes" ? "Technical Skills" : l === "hybrid" ? "Core Competencies" : "Skills & Languages";
      if (l === "id_photo") {
        return `<div class="cv-sec-title">${title}</div><ul class="cv-ul">` +
          items.map(({ s, i }) => `<li><strong ${edAttr(`skills.${i}.category`)}>${esc(s.category || "Skills")}</strong>: <span ${edAttr(`skills.${i}.items`)}>${esc(s.items)}</span></li>`).join("") +
          (langs ? `<li><strong>Languages:</strong> <span ${edAttr("languages")}>${esc(langs)}</span></li>` : "") +
          `</ul>`;
      }
      return `<div class="cv-sec-title">${title}</div>` +
        items.map(({ s, i }) => `<p class="cv-p"><strong ${edAttr(`skills.${i}.category`)}>${esc(s.category || "Skills")}</strong>: <span ${edAttr(`skills.${i}.items`)}>${esc(s.items)}</span></p>`).join("") +
        (langs ? `<p class="cv-p"><strong>Languages:</strong> <span ${edAttr("languages")}>${esc(langs)}</span></p>` : "");
    }
  };

  function renderOrgPreview(key, title) {
    if (!en[key]) return "";
    const items = (state[key] || []).map((x, i) => ({ x, i })).filter(({ x }) => (x.organization || x.role || "").trim());
    if (!items.length) return "";
    return `<div class="cv-sec-title">${title}</div>` + items.map(({ x, i }) => {
      const bullets = nonEmptyIndexed(x.bullets);
      let head = "";
      if (l === "harvard") {
        head = `<div class="cv-row"><strong class="cv-upper" ${edAttr(`${key}.${i}.organization`)}>${esc(x.organization)}</strong><span class="cv-right" ${edAttr(`${key}.${i}.location`)}>${esc(x.location)}</span></div>
                <div class="cv-row-sub"><span ${edAttr(`${key}.${i}.role`)}>${esc(x.role)}</span><span ${edAttr(`${key}.${i}.period`)}>${esc(x.period)}</span></div>`;
      } else if (l === "id_photo") {
        head = `<div class="cv-row"><span><strong ${edAttr(`${key}.${i}.organization`)}>${esc(x.organization || x.role)}</strong>${x.location ? `<span class="cv-muted"> - <span ${edAttr(`${key}.${i}.location`)}>${esc(x.location)}</span></span>` : ""}</span><span class="cv-right" ${edAttr(`${key}.${i}.period`)}>${esc(x.period)}</span></div>
                ${x.organization && x.role ? `<div class="cv-row-sub"><span ${edAttr(`${key}.${i}.role`)}>${esc(x.role)}</span></div>` : ""}`;
      } else {
        head = `<div class="cv-row"><span><strong ${edAttr(`${key}.${i}.role`)}>${esc(x.role)}</strong>${x.organization ? ` - <span ${edAttr(`${key}.${i}.organization`)}>${esc(x.organization)}</span>` : ""}</span><span class="cv-right" ${edAttr(`${key}.${i}.period`)}>${esc(x.period)}</span></div>`;
      }
      return head + renderExtraAttrsPreview(`${key}.${i}`, x.extraFields) + (bullets.length ? `<ul class="cv-ul">${bullets.map(b => `<li ${edAttr(`${key}.${i}.bullets.${b.idx}`, false)}>${esc(b.text)}</li>`).join("")}</ul>` : "");
    }).join("");
  }

  function renderCustomPreview(csIdx) {
    const cs = state.customSections[csIdx];
    if (!cs || !cs.enabled || !normDash(cs.title || "").trim()) return "";
    const valid = (cs.blocks || []).map((b, bi) => ({ b, bi })).filter(({ b }) =>
      normDash(b.label || "").trim() ||
      normDash(b.sublabel || "").trim() ||
      normDash(b.value || "").trim() ||
      (b.extraFields || []).some(a => normDash(a.value || "").trim())
    );
    if (!valid.length) return "";
    const isHoriz = cs.direction === "horizontal";

    const renderBlockInner = ({ b, bi }) => {
      const bp = `customSections.${csIdx}.blocks.${bi}`;
      const lines = normDash(b.value || "").split("\n").map(x => x.trim()).filter(Boolean);
      let out = "";
      if (!isHoriz && (b.label || b.metaRight)) {
        if (l === "harvard" && b.sublabel) {
          out += `<div class="cv-row"><strong class="cv-upper" ${edAttr(`${bp}.label`)}>${esc(b.label)}</strong><span class="cv-right" ${edAttr(`${bp}.metaRight`)}>${esc(b.metaRight)}</span></div>
                  <div class="cv-row-sub"><span ${edAttr(`${bp}.sublabel`)}>${esc(b.sublabel)}</span></div>`;
        } else if (l === "id_photo") {
          const sub = b.sublabel ? `<span class="cv-muted"> - <span ${edAttr(`${bp}.sublabel`)}>${esc(b.sublabel)}</span></span>` : "";
          out += `<div class="cv-row"><span><strong ${edAttr(`${bp}.label`)}>${esc(b.label)}</strong>${sub}</span><span class="cv-right" ${edAttr(`${bp}.metaRight`)}>${esc(b.metaRight)}</span></div>`;
        } else {
          const sub = b.sublabel ? ` - <span ${edAttr(`${bp}.sublabel`)}>${esc(b.sublabel)}</span>` : "";
          out += `<div class="cv-row"><span><strong ${edAttr(`${bp}.label`)}>${esc(b.label)}</strong>${sub}</span><span class="cv-right" ${edAttr(`${bp}.metaRight`)}>${esc(b.metaRight)}</span></div>`;
        }
      } else {
        if (b.label) {
          const meta = b.metaRight ? ` <span class="cv-muted">(<span ${edAttr(`${bp}.metaRight`)}>${esc(b.metaRight)}</span>)</span>` : "";
          out += `<p class="cv-p"><strong ${edAttr(`${bp}.label`)}>${esc(b.label)}</strong>${meta}</p>`;
        }
        if (b.sublabel) {
          out += `<div class="cv-row-sub"><span ${edAttr(`${bp}.sublabel`)}>${esc(b.sublabel)}</span></div>`;
        }
      }
      out += renderExtraAttrsPreview(bp, b.extraFields);
      if (lines.length === 1 && !lines[0].startsWith("- ")) {
        out += `<p class="cv-p" ${edAttr(`${bp}.value`, false)}>${esc(lines[0])}</p>`;
      } else if (lines.length > 0) {
        out += `<ul class="cv-ul">${lines.map(ln => `<li>${esc(ln.startsWith("- ") ? ln.slice(2).trim() : ln)}</li>`).join("")}</ul>`;
      }
      return out;
    };

    const bodyHtml = isHoriz
      ? `<div class="cv-custom-grid">${valid.map(item => `<div class="cv-custom-cell" style="grid-column: span ${Math.max(1, Math.min(12, Number(item.b.span) || 12))};">${renderBlockInner(item)}</div>`).join("")}</div>`
      : valid.map(renderBlockInner).join("");

    return `<div class="cv-sec-title"><span ${edAttr(`customSections.${csIdx}.title`)}>${esc(cs.title)}</span></div>${bodyHtml}`;
  }

  for (const key of state.sectionOrder) {
    if (builders[key]) {
      html += builders[key]();
    } else {
      const csIdx = (state.customSections || []).findIndex(c => c.id === key);
      if (csIdx >= 0) html += renderCustomPreview(csIdx);
    }
  }

  return `<div class="paper-stage">
    <div id="cv-paper" class="paper size-${sz} layout-${l} ${editCanvasMode ? "edit-mode" : ""}">${html}</div>
    <div id="page-breaks-layer" class="page-breaks-layer"></div>
  </div>`;
}

function formatExtraAttrsPlain(attrs) {
  const valid = (attrs || []).filter(a => normDash(a.value || "").trim());
  if (!valid.length) return "";
  return valid.map(a => {
    const lbl = normDash(a.label || "").trim();
    const val = normDash(a.value || "").trim();
    return lbl ? `${lbl}: ${val}` : val;
  }).join(" | ");
}

function buildAtsPlainText() {
  const en = state.enabledSections || {};
  const lines = [];
  const p = state.personal || {};
  const contactParts = ["location", "phone", "email", "linkedin", "github", "portfolio"]
    .map(k => normDash(p[k] || "").trim())
    .filter(Boolean);
  (p.customFields || []).forEach(cf => {
    const v = normDash(cf.value || "").trim();
    const l = normDash(cf.label || "").trim();
    if (v) contactParts.push(l ? `${l}: ${v}` : v);
  });

  lines.push(normDash(p.fullName || "YOUR NAME").toUpperCase());
  if (p.headline) lines.push(normDash(p.headline));
  if (contactParts.length) lines.push(contactParts.join(" | "));

  for (const key of state.sectionOrder) {
    if (key === "summary" && en.summary && (state.summary || "").trim()) {
      lines.push("", "SUMMARY", normDash(state.summary).trim());
    } else if (key === "education" && en.education) {
      const valid = (state.education || []).filter(e => (e.institution || e.degree || "").trim());
      if (valid.length) {
        lines.push("", "EDUCATION");
        valid.forEach(e => {
          lines.push(`${normDash(e.institution)} - ${normDash(e.degree)} (${normDash(e.period)})`);
          const ex = formatExtraAttrsPlain(e.extraFields);
          if (ex) lines.push(ex);
          (e.details || []).map(d => normDash(d).trim()).filter(Boolean).forEach(d => lines.push(`- ${d}`));
        });
      }
    } else if (key === "experience" && en.experience) {
      const valid = (state.experience || []).filter(e => (e.role || e.company || "").trim());
      if (valid.length) {
        lines.push("", "WORK EXPERIENCE");
        valid.forEach(e => {
          lines.push(`${normDash(e.role)} - ${normDash(e.company)} (${normDash(e.period)})`);
          const ex = formatExtraAttrsPlain(e.extraFields);
          if (ex) lines.push(ex);
          (e.bullets || []).map(b => normDash(b).trim()).filter(Boolean).forEach(b => lines.push(`- ${b}`));
        });
      }
    } else if ((key === "volunteering" || key === "leadership") && en[key]) {
      const valid = (state[key] || []).filter(x => (x.role || x.organization || "").trim());
      if (valid.length) {
        lines.push("", key === "volunteering" ? "VOLUNTEERING & COMMUNITY SERVICE" : "LEADERSHIP & ORGANIZATIONS");
        valid.forEach(x => {
          lines.push(`${normDash(x.role)} - ${normDash(x.organization)} (${normDash(x.period)})`);
          const ex = formatExtraAttrsPlain(x.extraFields);
          if (ex) lines.push(ex);
          (x.bullets || []).map(b => normDash(b).trim()).filter(Boolean).forEach(b => lines.push(`- ${b}`));
        });
      }
    } else if (key === "projects" && en.projects) {
      const valid = (state.projects || []).filter(x => (x.name || "").trim());
      if (valid.length) {
        lines.push("", "PROJECTS");
        valid.forEach(x => {
          lines.push(`${normDash(x.name)}${x.techStack ? " | " + normDash(x.techStack) : ""} (${normDash(x.period)})`);
          const ex = formatExtraAttrsPlain(x.extraFields);
          if (ex) lines.push(ex);
          (x.bullets || []).map(b => normDash(b).trim()).filter(Boolean).forEach(b => lines.push(`- ${b}`));
        });
      }
    } else if (key === "awards" && en.awards) {
      const valid = (state.awards || []).filter(a => (a.title || "").trim());
      if (valid.length) {
        lines.push("", "ACHIEVEMENTS & AWARDS");
        valid.forEach(a => lines.push(`${normDash(a.title)}${a.issuer ? " - " + normDash(a.issuer) : ""} (${normDash(a.year)})`));
      }
    } else if (key === "courses" && en.courses) {
      const valid = (state.courses || []).filter(c => (c.name || "").trim());
      if (valid.length) {
        lines.push("", "CERTIFICATIONS & TRAINING");
        valid.forEach(c => lines.push(`${normDash(c.name)}${c.provider ? " - " + normDash(c.provider) : ""} (${normDash(c.year)})`));
      }
    } else if (key === "skills" && en.skills) {
      const skills = (state.skills || []).filter(s => (s.items || "").trim());
      if (skills.length || (state.languages || "").trim()) {
        lines.push("", "SKILLS & LANGUAGES");
        skills.forEach(s => lines.push(`${normDash(s.category)}: ${normDash(s.items)}`));
        if ((state.languages || "").trim()) lines.push(`Languages: ${normDash(state.languages).trim()}`);
      }
    } else {
      const cs = (state.customSections || []).find(c => c.id === key);
      if (cs && cs.enabled && normDash(cs.title || "").trim()) {
        lines.push("", normDash(cs.title).toUpperCase());
        (cs.blocks || []).forEach(b => {
          if (b.label || b.sublabel) lines.push(`${normDash(b.label)}${b.sublabel ? " - " + normDash(b.sublabel) : ""}${b.metaRight ? " (" + normDash(b.metaRight) + ")" : ""}`);
          const ex = formatExtraAttrsPlain(b.extraFields);
          if (ex) lines.push(ex);
          normDash(b.value || "").split("\n").map(x => x.trim()).filter(Boolean).forEach(ln => lines.push(`- ${ln.replace(/^- /, "")}`));
        });
      }
    }
  }
  return normDash(lines.join("\n"));
}

function updatePageMetrics() {
  const badge = document.getElementById("page-badge");
  const sz = state.paperSize || "A4";
  const dims = PAGE_DIMS[sz] || PAGE_DIMS.A4;

  if (previewMode !== "visual") {
    badge.className = "page-badge ok";
    badge.textContent = `ATS Plain Text - ${dims.label}`;
    return;
  }

  const paper = document.getElementById("cv-paper");
  const layer = document.getElementById("page-breaks-layer");
  if (!paper || !layer) return;

  const totalH = paper.scrollHeight;
  const pageCount = Math.max(1, Math.ceil((totalH - 4) / dims.height));

  let guides = "";
  for (let p = 1; p < pageCount; p++) {
    const topPx = p * dims.height;
    guides += `<div class="page-break-line" style="top:${topPx}px;">
      <span class="page-break-tag">Batas Halaman ${p} / Halaman ${p + 1}</span>
    </div>`;
  }
  layer.innerHTML = guides;

  if (pageCount === 1) {
    badge.className = "page-badge ok";
    badge.textContent = `1 Halaman - ${dims.label}`;
  } else {
    badge.className = "page-badge warn";
    badge.textContent = `${pageCount} Halaman (Lintas Halaman) - ${dims.label}`;
  }
}

function setDeepPath(obj, segs, val) {
  let cur = obj;
  for (let i = 0; i < segs.length - 1; i++) {
    const k = /^\d+$/.test(segs[i]) ? Number(segs[i]) : segs[i];
    if (cur[k] === undefined) return;
    cur = cur[k];
  }
  const last = /^\d+$/.test(segs[segs.length - 1]) ? Number(segs[segs.length - 1]) : segs[segs.length - 1];
  cur[last] = val;
}

function getDeepPath(obj, segs) {
  let cur = obj;
  for (const s of segs) {
    const k = /^\d+$/.test(s) ? Number(s) : s;
    if (cur == null) return undefined;
    cur = cur[k];
  }
  return cur;
}

function resolveEditorBind(bindPath) {
  const segs = bindPath.split(".");
  if (segs.length >= 2 && (segs[segs.length - 2] === "bullets" || segs[segs.length - 2] === "details")) {
    return { editorBind: segs.slice(0, -1).join("."), isArrayText: true, arrSegs: segs.slice(0, -1) };
  }
  return { editorBind: bindPath, isArrayText: false, arrSegs: null };
}

function applyCanvasEdit(bindPath, newText) {
  const clean = normDash(newText);
  const segs = bindPath.split(".");
  setDeepPath(state, segs, clean);
  saveState();

  const { editorBind, isArrayText, arrSegs } = resolveEditorBind(bindPath);
  const inputEl = document.querySelector(`[data-editor-bind="${editorBind}"]`);
  if (inputEl) {
    if (isArrayText) {
      const arr = getDeepPath(state, arrSegs) || [];
      inputEl.value = arr.join("\n");
    } else {
      inputEl.value = clean;
    }
  }
  if (segs[0] === "customSections" && segs[2] === "title") renderToggles();
  updatePageMetrics();
}

function highlightLeftInput(bindPath) {
  document.querySelectorAll(".field-highlight").forEach(el => el.classList.remove("field-highlight"));
  const { editorBind } = resolveEditorBind(bindPath);
  const inputEl = document.querySelector(`[data-editor-bind="${editorBind}"]`);
  if (inputEl) {
    inputEl.classList.add("field-highlight");
    inputEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function attachCanvasListeners() {
  const paper = document.getElementById("cv-paper");
  if (!paper || !editCanvasMode) return;

  paper.addEventListener("focusin", (e) => {
    const target = e.target.closest("[data-bind]");
    if (target) highlightLeftInput(target.dataset.bind);
  });
  paper.addEventListener("focusout", () => {
    document.querySelectorAll(".field-highlight").forEach(el => el.classList.remove("field-highlight"));
  });
  paper.addEventListener("keydown", (e) => {
    const target = e.target.closest("[data-bind]");
    if (!target) return;
    if (e.key === "Enter" && target.dataset.single === "1") {
      e.preventDefault();
      target.blur();
    }
  });
  paper.addEventListener("paste", (e) => {
    const target = e.target.closest("[data-bind]");
    if (!target) return;
    e.preventDefault();
    const pasted = normDash((e.clipboardData || window.clipboardData).getData("text/plain")).replace(/\r?\n/g, " ");
    document.execCommand("insertText", false, pasted);
  });
  paper.addEventListener("input", (e) => {
    const target = e.target.closest("[data-bind]");
    if (!target) return;
    applyCanvasEdit(target.dataset.bind, target.innerText);
  });
}

function renderPreview() {
  const el = document.getElementById("preview-container");
  if (previewMode === "ats") {
    el.innerHTML = `<div class="ats-box">${esc(buildAtsPlainText())}</div>`;
  } else {
    el.innerHTML = buildVisualHtml();
    attachCanvasListeners();
  }
  requestAnimationFrame(updatePageMetrics);
}

function renderAll() {
  syncTopbar();
  renderToggles();
  renderPersonalInputs();
  renderSections();
  renderPreview();
}

async function exportFile(type) {
  try {
    const payload = deepNormDashes({
      ...state,
      fileName: (state.fileName || deriveFileName(state.personal.fullName)).trim()
    });
    const res = await fetch(`/api/export/${type}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const disp = res.headers.get("Content-Disposition") || "";
    const match = disp.match(/filename="([^"]+)"/);
    const filename = match ? match[1] : `${payload.fileName}.${type}`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`);
  } catch (err) {
    showToast("Export gagal: " + err.message);
  }
}

function exportJson() {
  const cleanState = deepNormDashes(state);
  const rawName = (cleanState.fileName || deriveFileName(cleanState.personal.fullName)).replace(/\.json$/i, "");
  const safeName = rawName.replace(/[^A-Za-z0-9._ -]+/g, "-").trim() || "cv-data";
  const blob = new Blob([JSON.stringify(cleanState, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${safeName}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Saved ${safeName}.json`);
}

function importJson(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = deepNormDashes(JSON.parse(reader.result));
      if (!parsed.personal) throw new Error();
      const loadedName = file.name.replace(/\.json$/i, "");
      state = normalizeStateShape({
        ...parsed,
        fileName: parsed.fileName || loadedName || deriveFileName(parsed.personal.fullName)
      });
      saveState();
      renderAll();
      showToast(`Loaded ${file.name}`);
    } catch {
      showToast("File JSON tidak valid");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
}

document.addEventListener("copy", (e) => {
  const sel = window.getSelection();
  if (!sel || !sel.toString()) return;
  const text = sel.toString();
  if (/[\u2014\u2013]/.test(text)) {
    e.preventDefault();
    e.clipboardData.setData("text/plain", normDash(text));
  }
});

/* Searchable 10-Industry Career Field Presets */
let selectedIndustryId = null;

function openIndustryDropdown() {
  filterIndustryDropdown(document.getElementById("industry-search").value || "");
  document.getElementById("industry-dropdown").classList.add("open");
}

function closeIndustryDropdown() {
  const dd = document.getElementById("industry-dropdown");
  if (dd) dd.classList.remove("open");
}

function filterIndustryDropdown(query) {
  const dd = document.getElementById("industry-dropdown");
  if (!dd || !Array.isArray(window.INDUSTRY_PRESETS)) return;
  const q = normDash(query).trim().toLowerCase();
  const matches = window.INDUSTRY_PRESETS.filter(p =>
    !q || p.name.toLowerCase().includes(q) || p.keywords.toLowerCase().includes(q) || p.summaryTag.toLowerCase().includes(q)
  );
  if (!matches.length) {
    dd.innerHTML = `<div style="padding:8px 10px; font-size:12px; color:#64748b;">Bidang tidak ditemukan</div>`;
    return;
  }
  dd.innerHTML = matches.map(p => `
    <button class="industry-opt" onclick="selectIndustryPreset('${p.id}')">
      <strong>${esc(p.name)}</strong>
      <span>${esc(p.summaryTag)}</span>
    </button>
  `).join("");
}

function selectIndustryPreset(id) {
  const preset = (window.INDUSTRY_PRESETS || []).find(p => p.id === id);
  if (!preset) return;
  selectedIndustryId = id;
  const inp = document.getElementById("industry-search");
  if (inp) inp.value = preset.name;
  const act = document.getElementById("industry-actions");
  if (act) act.classList.add("visible");
  closeIndustryDropdown();
}

function applySelectedIndustry(withMockup) {
  const preset = (window.INDUSTRY_PRESETS || []).find(p => p.id === selectedIndustryId);
  if (!preset) return;

  if (withMockup) {
    const m = deepNormDashes(structuredClone(preset.mockup));
    const extras = deepNormDashes(structuredClone(preset.extraCustomSections || []));
    state = normalizeStateShape({
      layout: preset.layout,
      paperSize: state.paperSize || "A4",
      fileName: m.fileName || "CV-ATS",
      customOrder: true,
      sectionOrder: [...preset.sectionOrder],
      enabledSections: { ...preset.enabledSections },
      personal: m.personal,
      summary: m.summary || "",
      education: m.education || [],
      experience: m.experience || [],
      projects: m.projects || [],
      leadership: m.leadership || [],
      volunteering: m.volunteering || [],
      awards: m.awards || [],
      courses: m.courses || [],
      customSections: extras,
      skills: m.skills || [],
      languages: m.languages || ""
    });
    saveState();
    renderAll();
    showToast(`Mockup ${preset.name} dimuat`);
  } else {
    state.layout = preset.layout;
    state.enabledSections = { ...state.enabledSections, ...preset.enabledSections };
    const existingIds = new Set((state.customSections || []).map(c => c.id));
    for (const cs of (preset.extraCustomSections || [])) {
      if (!existingIds.has(cs.id)) {
        state.customSections.push(normalizeCustomSection(structuredClone(cs), state.customSections.length));
      } else {
        const found = state.customSections.find(c => c.id === cs.id);
        if (found) found.enabled = true;
      }
    }
    // Ensure at least one empty starter row for newly enabled empty sections
    for (const key of ["education", "experience", "projects", "leadership", "volunteering", "awards", "courses", "skills"]) {
      if (state.enabledSections[key] && (!Array.isArray(state[key]) || state[key].length === 0)) {
        addItem(key, true);
      }
    }
    state.sectionOrder = [...preset.sectionOrder];
    state.customOrder = true;
    syncSectionOrder(state);
    saveState();
    renderAll();
    showToast(`Struktur ${preset.name} diterapkan`);
  }
}

document.addEventListener("click", (e) => {
  const box = document.getElementById("industry-box");
  if (box && !box.contains(e.target)) closeIndustryDropdown();
});

renderAll();
