/* ============================================================================
   MARK DEVICE — Interactive Catalog, Modals, Comparison & Workflow Logic
   ============================================================================ */

(function () {
  "use strict";

  const data = window.MD_DATA;
  if (!data) return;

  const state = {
    category: "all",
    search: "",
    power: "all",
    feature: "all",
    sort: "featured",
    view: "grid",
    compare: [],
    activeStep: 1
  };

  // DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const els = {
    header: $("#siteHeader"),
    menuToggle: $("#menuToggle"),
    mobileNav: $("#mobileNav"),
    categoryGrid: $("#categoryGrid"),
    categoryTabs: $("#categoryTabs"),
    machineContainer: $("#machineContainer"),
    resultsCount: $("#resultsCount"),
    resetFiltersBtn: $("#resetFiltersBtn"),
    searchInput: $("#searchInput"),
    searchClear: $("#searchClear"),
    powerFilter: $("#powerFilter"),
    featureFilter: $("#featureFilter"),
    sortSelect: $("#sortSelect"),
    viewGridBtn: $("#viewGridBtn"),
    viewTableBtn: $("#viewTableBtn"),
    workflowSteps: $("#workflowSteps"),
    workflowDetail: $("#workflowDetail"),
    solutionsGrid: $("#solutionsGrid"),
    optionalGrid: $("#optionalGrid"),
    footerCategories: $("#footerCategories"),
    headerCompareBtn: $("#headerCompareBtn"),
    headerCompareCount: $("#headerCompareCount"),
    compareBar: $("#compareBar"),
    compareBarItems: $("#compareBarItems"),
    clearCompareBtn: $("#clearCompareBtn"),
    openCompareModalBtn: $("#openCompareModalBtn"),
    detailModal: $("#detailModal"),
    detailModalCode: $("#detailModalCode"),
    detailModalTitle: $("#detailModalTitle"),
    detailModalBody: $("#detailModalBody"),
    detailModalFooter: $("#detailModalFooter"),
    compareModal: $("#compareModal"),
    compareModalBody: $("#compareModalBody"),
    quoteForm: $("#quoteForm"),
    qMachine: $("#qMachine"),
    quoteSuccess: $("#quoteSuccess"),
    quoteSummaryText: $("#quoteSummaryText"),
    copyQuoteBtn: $("#copyQuoteBtn"),
    clearQuoteBtn: $("#clearQuoteBtn"),
    statMachineCount: $("#statMachineCount"),
    toast: $("#toast")
  };

  // Utilities
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2600);
  }

  function getCategory(id) {
    return data.categories.find((c) => c.id === id);
  }

  function countInCategory(catId) {
    if (catId === "all") return data.machines.length;
    return data.machines.filter((m) => m.category === catId).length;
  }

  function totalModelsRepresented() {
    return data.machines.reduce((sum, m) => sum + (m.variants || 1), 0);
  }

  function getFilteredMachines() {
    const q = state.search.trim().toLowerCase();

    let list = data.machines.filter((m) => {
      if (state.category !== "all" && m.category !== state.category) return false;
      if (state.power !== "all" && !m.powerSupply.includes(state.power)) return false;

      if (state.feature !== "all") {
        const hay = [m.name, m.summary, m.tags.join(" "), m.features.join(" "), m.pouchType].join(" ").toLowerCase();
        if (state.feature === "robot") {
          if (!hay.includes("robot") && !hay.includes("cobot") && m.category !== "robotics") return false;
        } else if (!hay.includes(state.feature.toLowerCase())) {
          return false;
        }
      }

      if (q) {
        const cat = getCategory(m.category);
        const hay = [
          m.model,
          m.name,
          m.summary,
          m.pouchType,
          m.powerSupply,
          cat ? cat.name : "",
          m.tags.join(" "),
          m.features.join(" "),
          m.specHeaders.join(" "),
          m.specs.map((r) => r.join(" ")).join(" ")
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    switch (state.sort) {
      case "name-asc":
        list.sort((a, b) => a.model.localeCompare(b.model));
        break;
      case "speed-desc":
        list.sort((a, b) => (b.speedNum || 0) - (a.speedNum || 0));
        break;
      case "power-asc":
        list.sort((a, b) => (a.powerNum || 99) - (b.powerNum || 99));
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }

  // Render Category Visual Cards
  function renderCategories() {
    els.categoryGrid.innerHTML = data.categories
      .map((cat) => {
        const cnt = countInCategory(cat.id);
        const active = state.category === cat.id ? " active" : "";
        return `
          <button type="button" class="cat-card${active}" data-cat="${esc(cat.id)}">
            <div class="cat-card-media">
              <img src="${esc(cat.image)}" alt="${esc(cat.name)}" loading="lazy" />
              <span class="cat-card-count">${cnt} ${cnt === 1 ? "series" : "entries"}</span>
            </div>
            <div class="cat-card-body">
              <div>
                <h3>${esc(cat.shortName)}</h3>
                <p>${esc(cat.tagline)}</p>
              </div>
              <span class="cat-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </span>
            </div>
          </button>
        `;
      })
      .join("");

    // Category filter tabs
    const allTab = `<button type="button" class="filter-tab${state.category === "all" ? " active" : ""}" data-tab="all">All Machines <span class="tab-num">${countInCategory("all")}</span></button>`;
    const tabs = data.categories
      .map(
        (cat) => `
        <button type="button" class="filter-tab${state.category === cat.id ? " active" : ""}" data-tab="${esc(cat.id)}">
          ${esc(cat.shortName)} <span class="tab-num">${countInCategory(cat.id)}</span>
        </button>`
      )
      .join("");
    els.categoryTabs.innerHTML = allTab + tabs;

    // Footer links
    els.footerCategories.innerHTML = data.categories
      .map(
        (cat) => `<li><button type="button" data-footer-cat="${esc(cat.id)}">${esc(cat.name)}</button></li>`
      )
      .join("");
  }

  // Render Catalog Grid or Table
  function renderCatalog() {
    const list = getFilteredMachines();
    const total = data.machines.length;
    const isFiltered = state.category !== "all" || state.search.trim() !== "" || state.power !== "all" || state.feature !== "all";

    els.resultsCount.innerHTML = `Showing <strong>${list.length}</strong> of <strong>${total}</strong> catalog entries${
      state.category !== "all" ? ` in <strong>${esc(getCategory(state.category).name)}</strong>` : ""
    }`;
    els.resetFiltersBtn.style.display = isFiltered ? "inline-block" : "none";

    // Keep category tabs & cards synced
    $$(".filter-tab", els.categoryTabs).forEach((el) => el.classList.toggle("active", el.dataset.tab === state.category));
    $$(".cat-card", els.categoryGrid).forEach((el) => el.classList.toggle("active", el.dataset.cat === state.category));

    if (list.length === 0) {
      els.machineContainer.innerHTML = `
        <div class="empty-state">
          <h3>No machines match your filters</h3>
          <p>Try clearing your search term or switching back to all machine categories.</p>
          <button type="button" class="btn btn-primary btn-sm" id="emptyResetBtn">Reset All Filters</button>
        </div>
      `;
      const btn = $("#emptyResetBtn");
      if (btn) btn.addEventListener("click", resetFilters);
      return;
    }

    if (state.view === "table") {
      els.machineContainer.innerHTML = `
        <div class="table-wrap">
          <table class="catalog-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Machine</th>
                <th>Category</th>
                <th>Speed</th>
                <th>Power</th>
                <th>Supply</th>
                <th>Weight</th>
                <th style="text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list
                .map((m) => {
                  const cat = getCategory(m.category);
                  const selected = state.compare.includes(m.id);
                  return `
                    <tr>
                      <td class="table-model">${esc(m.model)}</td>
                      <td>
                        <div class="table-name" data-view="${esc(m.id)}">${esc(m.name)}</div>
                        <div class="table-sub">${esc(m.variants ? `${m.variants} variants` : m.tags[0] || "")}</div>
                      </td>
                      <td>${esc(cat ? cat.shortName : m.category)}</td>
                      <td class="mono">${esc(m.speedLabel)}</td>
                      <td class="mono">${esc(m.powerLabel)}</td>
                      <td class="mono" style="font-size:12px;">${esc(m.powerSupply)}</td>
                      <td class="mono">${esc(m.weightLabel)}</td>
                      <td style="text-align:right; white-space:nowrap;">
                        <button type="button" class="compare-toggle${selected ? " selected" : ""}" data-compare="${esc(m.id)}" title="Add to compare">
                          ${selected ? "✓ Added" : "+ Compare"}
                        </button>
                        <button type="button" class="btn btn-primary btn-sm" style="margin-left:6px;" data-view="${esc(m.id)}">Specs</button>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;
      return;
    }

    // Grid View
    els.machineContainer.innerHTML = `
      <div class="machine-grid">
        ${list
          .map((m) => {
            const cat = getCategory(m.category);
            const selected = state.compare.includes(m.id);
            return `
              <article class="machine-card">
                <div class="machine-card-img" data-view="${esc(m.id)}">
                  <img src="${esc(m.image)}" alt="${esc(m.model)} ${esc(m.name)}" loading="lazy" />
                  <span class="machine-code-badge">${esc(m.model)}</span>
                  ${m.variants ? `<span class="machine-variant-badge">${m.variants} Models</span>` : ""}
                  <span class="machine-cat-badge">${esc(cat ? cat.shortName : m.category)}</span>
                </div>
                <div class="machine-card-body">
                  <h3 class="machine-card-title" data-view="${esc(m.id)}">${esc(m.name)}</h3>
                  <p class="machine-card-desc">${esc(m.summary)}</p>

                  <div class="machine-metrics">
                    <div class="metric-item">
                      <span class="metric-label">Speed</span>
                      <span class="metric-value" title="${esc(m.speedLabel)}">${esc(m.speedLabel)}</span>
                    </div>
                    <div class="metric-item">
                      <span class="metric-label">Power</span>
                      <span class="metric-value" title="${esc(m.powerLabel)}">${esc(m.powerLabel)}</span>
                    </div>
                    <div class="metric-item">
                      <span class="metric-label">Weight</span>
                      <span class="metric-value" title="${esc(m.weightLabel)}">${esc(m.weightLabel)}</span>
                    </div>
                  </div>

                  <div class="machine-tags">
                    ${m.tags
                      .slice(0, 3)
                      .map((t, i) => `<span class="tag${i === 0 && m.featured ? " orange" : ""}">${esc(t)}</span>`)
                      .join("")}
                  </div>

                  <div class="machine-card-footer">
                    <button type="button" class="btn btn-dark btn-sm btn-view" data-view="${esc(m.id)}">View Specifications</button>
                    <button type="button" class="compare-toggle${selected ? " selected" : ""}" data-compare="${esc(m.id)}" aria-label="Compare ${esc(m.model)}">
                      ${selected ? "✓ Added" : "+ Compare"}
                    </button>
                    <button type="button" class="icon-btn" data-quote="${esc(m.id)}" title="Request quote for ${esc(m.model)}" aria-label="Request quote for ${esc(m.model)}">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  }

  // Open Machine Detail Modal
  function openDetailModal(id) {
    const m = data.machines.find((x) => x.id === id);
    if (!m) return;
    const cat = getCategory(m.category);
    const selected = state.compare.includes(m.id);

    els.detailModalCode.textContent = m.model;
    els.detailModalTitle.textContent = m.name;

    const headerCells = ["Specifications", ...m.specHeaders].map((h) => `<th>${esc(h)}</th>`).join("");
    const bodyRows = m.specs
      .map((row) => {
        const [label, ...vals] = row;
        return `<tr><th>${esc(label)}</th>${vals.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`;
      })
      .join("");

    els.detailModalBody.innerHTML = `
      <div class="detail-top">
        <div class="detail-image">
          <img src="${esc(m.image)}" alt="${esc(m.model)} ${esc(m.name)}" />
        </div>
        <div class="detail-overview">
          <h4>${esc(cat ? cat.name : "Mark Device Machinery")}</h4>
          <p>${esc(m.summary)}</p>
          <ul class="feature-checklist">
            ${m.features
              .map((f) => `<li><span class="feature-check-icon">✓</span><span>${esc(f)}</span></li>`)
              .join("")}
          </ul>
          <div class="pouch-types-box">
            <span class="pouch-types-label">Compatible Format / Application</span>
            <div style="font-size:13.5px; color:var(--ink-primary); font-weight:500;">${esc(m.pouchType)}</div>
          </div>
        </div>
      </div>

      <h4 style="font-size:14px; text-transform:uppercase; letter-spacing:0.06em; color:var(--ink-secondary); margin-bottom:10px;">Technical Specifications</h4>
      <div class="spec-table-wrap">
        <table class="spec-table">
          <thead><tr>${headerCells}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `;

    els.detailModalFooter.innerHTML = `
      <button type="button" class="compare-toggle${selected ? " selected" : ""}" id="modalCompareToggle">
        ${selected ? "✓ Added to Comparison" : "+ Add to Comparison"}
      </button>
      <div style="display:flex; gap:10px;">
        <button type="button" class="btn btn-secondary btn-sm" data-close-modal="detailModal">Close</button>
        <button type="button" class="btn btn-primary btn-sm" id="modalQuoteBtn">Request Quote for ${esc(m.model)}</button>
      </div>
    `;

    $("#modalCompareToggle").addEventListener("click", () => {
      toggleCompare(m.id);
      const nowSel = state.compare.includes(m.id);
      const btn = $("#modalCompareToggle");
      btn.classList.toggle("selected", nowSel);
      btn.textContent = nowSel ? "✓ Added to Comparison" : "+ Add to Comparison";
    });

    $("#modalQuoteBtn").addEventListener("click", () => {
      closeModal("detailModal");
      prefillQuote(m.id);
    });

    openModal("detailModal");
  }

  // Compare logic
  function toggleCompare(id) {
    const idx = state.compare.indexOf(id);
    if (idx >= 0) {
      state.compare.splice(idx, 1);
      showToast("Removed from comparison");
    } else {
      if (state.compare.length >= 4) {
        showToast("You can compare up to 4 machines at once");
        return;
      }
      state.compare.push(id);
      showToast("Added to side-by-side comparison");
    }
    updateCompareUI();
    renderCatalog();
  }

  function updateCompareUI() {
    const count = state.compare.length;
    els.headerCompareCount.textContent = count;
    els.headerCompareBtn.classList.toggle("has-items", count > 0);
    els.compareBar.classList.toggle("visible", count > 0);

    els.compareBarItems.innerHTML = state.compare
      .map((id) => {
        const m = data.machines.find((x) => x.id === id);
        if (!m) return "";
        return `<span class="compare-chip">${esc(m.model)} <button type="button" data-remove-compare="${esc(id)}" aria-label="Remove ${esc(m.model)}">&times;</button></span>`;
      })
      .join("");
  }

  function openCompareModal() {
    if (state.compare.length === 0) {
      showToast("Select at least 1 machine to compare");
      return;
    }

    const machines = state.compare.map((id) => data.machines.find((m) => m.id === id)).filter(Boolean);
    const rows = [
      ["Category", (m) => (getCategory(m.category) || {}).shortName || m.category],
      ["Speed Range", (m) => m.speedLabel],
      ["Power Rating", (m) => m.powerLabel],
      ["Power Supply", (m) => m.powerSupply],
      ["Machine Weight", (m) => m.weightLabel],
      ["Variants / Models", (m) => (m.variants ? `${m.variants} configurations` : "Single model")],
      ["Format / Application", (m) => m.pouchType],
      ["Key Features", (m) => m.features.join(" · ")]
    ];

    els.compareModalBody.innerHTML = `
      <div class="spec-table-wrap">
        <table class="spec-table">
          <thead>
            <tr>
              <th>Specification</th>
              ${machines.map((m) => `<th>${esc(m.model)}<div style="font-weight:500; font-size:11px; opacity:0.9; margin-top:2px;">${esc(m.name)}</div></th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                ([label, fn]) => `
                <tr>
                  <th>${esc(label)}</th>
                  ${machines.map((m) => `<td style="font-family:var(--font-body); font-size:13px;">${esc(fn(m))}</td>`).join("")}
                </tr>`
              )
              .join("")}
            <tr>
              <th>Action</th>
              ${machines
                .map(
                  (m) => `<td><button type="button" class="btn btn-primary btn-sm" data-compare-quote="${esc(m.id)}">Quote ${esc(m.model)}</button></td>`
                )
                .join("")}
            </tr>
          </tbody>
        </table>
      </div>
    `;

    $$("[data-compare-quote]", els.compareModalBody).forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal("compareModal");
        prefillQuote(btn.dataset.compareQuote);
      });
    });

    openModal("compareModal");
  }

  // Modal helpers
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("open");
    if (!$$(".modal-backdrop.open").length) {
      document.body.style.overflow = "";
    }
  }

  // 7-Step Workflow
  function renderWorkflow() {
    els.workflowSteps.innerHTML = data.workflow
      .map(
        (s) => `
        <button type="button" class="wf-step${s.step === state.activeStep ? " active" : ""}" data-step="${s.step}">
          <span class="wf-step-num">${s.step}</span>
          <span class="wf-step-code">${esc(s.code)}</span>
          <span class="wf-step-title">${esc(s.title)}</span>
        </button>`
      )
      .join("");

    const active = data.workflow.find((s) => s.step === state.activeStep) || data.workflow[0];
    els.workflowDetail.innerHTML = `
      <div class="wf-detail-media">
        <img src="${esc(active.image)}" alt="Step ${active.step}: ${esc(active.title)}" />
      </div>
      <div class="wf-detail-body">
        <span class="eyebrow">Stage ${active.step} of 7 · ${esc(active.code)}</span>
        <h3>${esc(active.title)}</h3>
        <p>${esc(active.desc)}</p>
        <div class="wf-detail-specs">
          ${active.specs.map((sp) => `<span class="wf-spec-pill">${esc(sp)}</span>`).join("")}
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="wfBrowseBtn">Browse Matching Machines</button>
      </div>
    `;

    $("#wfBrowseBtn").addEventListener("click", () => {
      state.category = active.category;
      renderCatalog();
      $("#catalog").scrollIntoView({ behavior: "smooth" });
    });
  }

  // Solutions & Optional Equipment
  function renderSolutions() {
    els.solutionsGrid.innerHTML = data.solutions
      .map(
        (sol) => `
        <div class="sol-card">
          ${sol.image ? `<div class="sol-media"><img src="${esc(sol.image)}" alt="${esc(sol.title)}" loading="lazy" /></div>` : ""}
          <div class="sol-body">
            <h4>${esc(sol.title)}</h4>
            <p>${esc(sol.desc)}</p>
            <span class="sol-tag">${esc(sol.tag)}</span>
          </div>
        </div>`
      )
      .join("");

    els.optionalGrid.innerHTML = data.optionalConfigs
      .map(
        (item) => `
        <div class="opt-item">
          <div class="opt-thumb"><img src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy" /></div>
          <span>${esc(item.name)}</span>
        </div>`
      )
      .join("");
  }

  // Quote Form
  function populateQuoteSelect() {
    const general = `<option value="General Inquiry / Complete Packaging Line">General Inquiry / Complete Packaging Line</option>`;
    const options = data.machines
      .map((m) => `<option value="${esc(m.model)} — ${esc(m.name)}">${esc(m.model)} — ${esc(m.name)}</option>`)
      .join("");
    els.qMachine.innerHTML = general + options;
  }

  function prefillQuote(id) {
    const m = data.machines.find((x) => x.id === id);
    if (m) {
      els.qMachine.value = `${m.model} — ${m.name}`;
    }
    $("#contact").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => $("#qName").focus({ preventScroll: true }), 450);
  }

  function resetFilters() {
    state.category = "all";
    state.search = "";
    state.power = "all";
    state.feature = "all";
    state.sort = "featured";
    els.searchInput.value = "";
    els.searchClear.classList.remove("visible");
    els.powerFilter.value = "all";
    els.featureFilter.value = "all";
    els.sortSelect.value = "featured";
    renderCatalog();
  }

  // Events
  function bindEvents() {
    window.addEventListener("scroll", () => {
      els.header.classList.toggle("scrolled", window.scrollY > 12);
    });

    // Mobile drawer
    els.menuToggle.addEventListener("click", () => {
      const open = els.mobileNav.classList.toggle("open");
      els.menuToggle.setAttribute("aria-expanded", String(open));
      els.mobileNav.setAttribute("aria-hidden", String(!open));
    });
    $$("a", els.mobileNav).forEach((a) =>
      a.addEventListener("click", () => {
        els.mobileNav.classList.remove("open");
        els.menuToggle.setAttribute("aria-expanded", "false");
      })
    );

    // Category cards
    els.categoryGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-cat]");
      if (!card) return;
      state.category = card.dataset.cat;
      renderCatalog();
      $("#catalog").scrollIntoView({ behavior: "smooth" });
    });

    // Category tabs
    els.categoryTabs.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-tab]");
      if (!tab) return;
      state.category = tab.dataset.tab;
      renderCatalog();
    });

    // Footer categories
    els.footerCategories.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-footer-cat]");
      if (!btn) return;
      state.category = btn.dataset.footerCat;
      renderCatalog();
      $("#catalog").scrollIntoView({ behavior: "smooth" });
    });

    // Search
    els.searchInput.addEventListener("input", () => {
      state.search = els.searchInput.value;
      els.searchClear.classList.toggle("visible", state.search.length > 0);
      renderCatalog();
    });
    els.searchClear.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.classList.remove("visible");
      renderCatalog();
      els.searchInput.focus();
    });

    // Filters & sort
    els.powerFilter.addEventListener("change", () => {
      state.power = els.powerFilter.value;
      renderCatalog();
    });
    els.featureFilter.addEventListener("change", () => {
      state.feature = els.featureFilter.value;
      renderCatalog();
    });
    els.sortSelect.addEventListener("change", () => {
      state.sort = els.sortSelect.value;
      renderCatalog();
    });
    els.resetFiltersBtn.addEventListener("click", resetFilters);

    // View toggle
    els.viewGridBtn.addEventListener("click", () => {
      state.view = "grid";
      els.viewGridBtn.classList.add("active");
      els.viewTableBtn.classList.remove("active");
      renderCatalog();
    });
    els.viewTableBtn.addEventListener("click", () => {
      state.view = "table";
      els.viewTableBtn.classList.add("active");
      els.viewGridBtn.classList.remove("active");
      renderCatalog();
    });

    // Machine container delegation
    els.machineContainer.addEventListener("click", (e) => {
      const viewBtn = e.target.closest("[data-view]");
      if (viewBtn) {
        openDetailModal(viewBtn.dataset.view);
        return;
      }
      const cmpBtn = e.target.closest("[data-compare]");
      if (cmpBtn) {
        toggleCompare(cmpBtn.dataset.compare);
        return;
      }
      const quoteBtn = e.target.closest("[data-quote]");
      if (quoteBtn) {
        prefillQuote(quoteBtn.dataset.quote);
      }
    });

    // Compare controls
    els.headerCompareBtn.addEventListener("click", openCompareModal);
    els.openCompareModalBtn.addEventListener("click", openCompareModal);
    els.clearCompareBtn.addEventListener("click", () => {
      state.compare = [];
      updateCompareUI();
      renderCatalog();
      showToast("Comparison list cleared");
    });
    els.compareBarItems.addEventListener("click", (e) => {
      const rem = e.target.closest("[data-remove-compare]");
      if (rem) toggleCompare(rem.dataset.removeCompare);
    });

    // Workflow steps
    els.workflowSteps.addEventListener("click", (e) => {
      const step = e.target.closest("[data-step]");
      if (!step) return;
      state.activeStep = Number(step.dataset.step);
      renderWorkflow();
    });

    // Modal close buttons & backdrop click
    document.addEventListener("click", (e) => {
      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.dataset.closeModal);
        return;
      }
      if (e.target.classList.contains("modal-backdrop")) {
        closeModal(e.target.id);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $$(".modal-backdrop.open").forEach((m) => closeModal(m.id));
      }
    });

    // Quote Form
    els.quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#qName").value.trim();
      const phone = $("#qPhone").value.trim();
      if (!name || !phone) {
        showToast("Please enter your name and phone / WhatsApp number");
        return;
      }
      const company = $("#qCompany").value.trim() || "—";
      const email = $("#qEmail").value.trim() || "—";
      const machine = els.qMachine.value;
      const notes = $("#qNotes").value.trim() || "Please share pricing, lead time, and installation details.";

      const summary = [
        "MARK DEVICE — Quote Request (Catalog E202405)",
        `Name: ${name}`,
        `Company: ${company}`,
        `Phone/WhatsApp: ${phone}`,
        `Email: ${email}`,
        `Machine: ${machine}`,
        `Requirements: ${notes}`
      ].join("\n");

      els.quoteSummaryText.textContent = summary;
      els.quoteSuccess.classList.add("visible");
      showToast("Quote inquiry summary ready!");
    });

    els.copyQuoteBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(els.quoteSummaryText.textContent);
        showToast("Quote summary copied to clipboard");
      } catch {
        const range = document.createRange();
        range.selectNodeContents(els.quoteSummaryText);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        showToast("Selected summary — press Ctrl+C to copy");
      }
    });

    els.clearQuoteBtn.addEventListener("click", () => {
      els.quoteForm.reset();
      els.quoteSuccess.classList.remove("visible");
    });
  }

  // Initialize
  function init() {
    els.statMachineCount.textContent = `${totalModelsRepresented()}`;
    const yr = $("#footerYear");
    if (yr) yr.textContent = new Date().getFullYear();
    renderCategories();
    renderCatalog();
    renderWorkflow();
    renderSolutions();
    populateQuoteSelect();
    updateCompareUI();
    bindEvents();
  }

  init();
})();
