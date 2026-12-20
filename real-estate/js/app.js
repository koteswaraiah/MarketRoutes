"use strict";

const dataApi = window.RealEstateData;

if (!dataApi) {
  throw new Error("Real estate data helpers are missing.");
}

let data = dataApi.loadData();
let selectedProjectId = "";
let selectedUnitId = "";

const villageSelect = document.querySelector("#village-select");
const villageName = document.querySelector("#selected-village-name");
const projectList = document.querySelector("#project-list");
const dashboardSection = document.querySelector("#dashboard-section");
const layoutSection = document.querySelector("#layout-section");
const detailsSection = document.querySelector("#details-section");
const landSection = document.querySelector("#land-section");
const progressSection = document.querySelector("#progress-section");
const layoutGrid = document.querySelector("#layout-grid");
const propertyDetails = document.querySelector("#property-details");
const propertyImage = document.querySelector("#property-image");
const detailsSubtitle = document.querySelector("#details-subtitle");
const enquireButton = document.querySelector("#enquire-button");
const enquiryDialog = document.querySelector("#enquiry-dialog");
const enquiryForm = document.querySelector("#enquiry-form");
const dialogClose = document.querySelector("#dialog-close");
const enquiryStatus = document.querySelector("#enquiry-message-status");

if (
  !(villageSelect instanceof HTMLSelectElement) ||
  !(villageName instanceof HTMLElement) ||
  !(projectList instanceof HTMLElement) ||
  !(dashboardSection instanceof HTMLElement) ||
  !(layoutSection instanceof HTMLElement) ||
  !(detailsSection instanceof HTMLElement) ||
  !(landSection instanceof HTMLElement) ||
  !(progressSection instanceof HTMLElement) ||
  !(layoutGrid instanceof HTMLElement) ||
  !(propertyDetails instanceof HTMLElement) ||
  !(propertyImage instanceof HTMLImageElement) ||
  !(detailsSubtitle instanceof HTMLElement) ||
  !(enquireButton instanceof HTMLButtonElement) ||
  !(enquiryDialog instanceof HTMLDialogElement) ||
  !(enquiryForm instanceof HTMLFormElement) ||
  !(dialogClose instanceof HTMLButtonElement) ||
  !(enquiryStatus instanceof HTMLElement)
) {
  throw new Error("The Real Estate customer page is missing required elements.");
}

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const getVillage = (villageId) => data.villages.find((village) => village.id === villageId);
const getProject = (projectId) => data.projects.find((project) => project.id === projectId);
const getUnit = (project, unitId) => project.units.find((unit) => unit.id === unitId);

const setHidden = (element, hidden) => {
  element.hidden = hidden;
};

const populateVillageSelect = () => {
  villageSelect.replaceChildren();
  data.villages.forEach((village) => {
    const option = document.createElement("option");
    option.value = village.id;
    option.textContent = village.name;
    villageSelect.append(option);
  });

  const queryVillage = new URLSearchParams(window.location.search).get("city");
  if (queryVillage && data.villages.some((village) => village.id === queryVillage)) {
    villageSelect.value = queryVillage;
  } else if (!villageSelect.value) {
    villageSelect.value = data.villages[0]?.id || "";
  }
};

const renderProjectCards = () => {
  const selectedVillage = getVillage(villageSelect.value);
  villageName.textContent = selectedVillage?.name || "";
  const projects = data.projects.filter((project) => project.villageId === villageSelect.value);
  projectList.replaceChildren();

  if (projects.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No real estate projects available in this village.";
    projectList.append(empty);
    selectedProjectId = "";
    selectedUnitId = "";
    [dashboardSection, layoutSection, detailsSection, landSection, progressSection].forEach((section) =>
      setHidden(section, true)
    );
    return;
  }

  projects.forEach((project) => {
    const metrics = dataApi.unitMetrics(project);
    const card = document.createElement("article");
    card.className = "project-card";
    card.innerHTML = `
      <h3>${escapeHtml(project.name)}</h3>
      <p>${escapeHtml(project.description || "")}</p>
      <div class="project-meta">
        <span class="pill">${project.propertyType === "apartment" ? "Apartment Flats" : "Residential Plots"}</span>
        <span class="pill">${metrics.counts.total} Units</span>
        <span class="pill">${dataApi.formatNumber(project.totalLandCents)} Cents</span>
      </div>
      <button class="primary-button" type="button" data-project-id="${escapeHtml(project.id)}">View Project</button>
    `;
    projectList.append(card);
  });

  projectList.querySelectorAll("[data-project-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedProjectId = button.dataset.projectId;
      selectedUnitId = "";
      renderSelectedProject();
    });
  });

  if (!projects.some((project) => project.id === selectedProjectId)) {
    selectedProjectId = projects[0].id;
  }
  renderSelectedProject();
};

const renderDashboard = (project) => {
  const metrics = dataApi.unitMetrics(project);
  document.querySelector("#total-units").textContent = metrics.counts.total;
  document.querySelector("#sold-units").textContent = metrics.counts.sold;
  document.querySelector("#available-units").textContent = metrics.counts.available;
  document.querySelector("#reserved-units").textContent = metrics.counts.reserved;
  document.querySelector("#dashboard-project-name").textContent = project.name;
  document.querySelector("#summary-village").textContent = getVillage(project.villageId)?.name || "";
  document.querySelector("#summary-type").textContent =
    project.propertyType === "apartment" ? "Apartment Flats" : "Residential Plots";
  document.querySelector("#summary-land").textContent =
    `${dataApi.formatNumber(project.totalLandCents)} Cents / 1 Acre`;
};

const renderLayout = (project) => {
  layoutGrid.replaceChildren();
  project.units.forEach((unit) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `property-unit ${unit.status}`;
    button.dataset.unitId = unit.id;
    button.setAttribute("aria-label", `${unit.number}, ${unit.status}`);
    button.innerHTML = `
      <span>${escapeHtml(unit.number)}</span>
      <span>${dataApi.formatNumber(unit.areaCents)} Cents · ${unit.status}</span>
    `;
    button.addEventListener("click", () => {
      selectedUnitId = unit.id;
      renderPropertyDetails(project, unit);
    });
    layoutGrid.append(button);
  });
};

const renderPropertyDetails = (project, unit) => {
  const village = getVillage(project.villageId);
  const areaSqFt = (Number(unit.areaCents) || 0) * dataApi.CENTS_TO_SQUARE_FEET;
  const statusLabel = unit.status.charAt(0).toUpperCase() + unit.status.slice(1);
  const progress = dataApi.projectProgress(project);
  const isApartment = project.propertyType === "apartment";

  detailsSubtitle.textContent = `${unit.number} · ${statusLabel}`;
  propertyImage.src = unit.image || "images/property-placeholder.svg";
  propertyImage.alt = `${unit.number} at ${project.name}`;

  propertyDetails.innerHTML = `
    <div><dt>Plot / Flat Number</dt><dd>${escapeHtml(unit.number)}</dd></div>
    <div><dt>Village Name</dt><dd>${escapeHtml(village?.name || "")}</dd></div>
    <div><dt>Project Name</dt><dd>${escapeHtml(project.name)}</dd></div>
    <div><dt>Land Share</dt><dd>${dataApi.formatNumber(unit.areaCents)} Cents</dd></div>
    ${isApartment ? `<div><dt>Built-up Area</dt><dd>${dataApi.formatNumber(unit.builtUpSqFt)} Sq Ft</dd></div>` : ""}
    <div><dt>Area in Square Feet</dt><dd>${dataApi.formatNumber(areaSqFt)} Sq Ft</dd></div>
    <div><dt>Price per Cent</dt><dd>${dataApi.formatCurrency(unit.pricePerCent)}</dd></div>
    <div><dt>Total Price</dt><dd>${dataApi.formatCurrency(dataApi.unitTotalPrice(unit))}</dd></div>
    <div><dt>Availability Status</dt><dd>${escapeHtml(statusLabel)}</dd></div>
    <div><dt>Project Development Status</dt><dd>${progress}% saved progress</dd></div>
  `;

  setHidden(detailsSection, false);
};

const renderLandMetrics = (project) => {
  const metrics = dataApi.landMetrics(project);
  const cards = [
    ["Total Land", `${dataApi.formatNumber(metrics.totalLandCents)} Cents`],
    ["Unit Land Allocated", `${dataApi.formatNumber(metrics.unitLandCents)} Cents`],
    ["Other Project Allocations", `${dataApi.formatNumber(metrics.otherAllocatedCents)} Cents`],
    ["Total Allocated Land", `${dataApi.formatNumber(metrics.totalAllocatedCents)} Cents`],
    ["Available Land", `${dataApi.formatNumber(metrics.availableLandCents)} Cents`],
    ["Sold Land", `${dataApi.formatNumber(metrics.soldLandCents)} Cents`],
    ["Reserved Land", `${dataApi.formatNumber(metrics.reservedLandCents)} Cents`],
    ["Remaining Unallocated", `${dataApi.formatNumber(metrics.remainingCents)} Cents`]
  ];
  const container = document.querySelector("#land-metrics");
  container.replaceChildren();
  cards.forEach(([label, value]) => {
    const card = document.createElement("div");
    card.className = "land-card";
    card.innerHTML = `<span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>`;
    container.append(card);
  });

  const warning = document.querySelector("#land-warning");
  warning.textContent = metrics.overAllocated
    ? "Warning: the configured unit and project allocations exceed 100 cents."
    : "Configured unit and project allocations do not exceed 100 cents.";
};

const renderProgress = (project) => {
  const container = document.querySelector("#progress-list");
  container.replaceChildren();
  Object.entries(dataApi.stageLabels).forEach(([key, label]) => {
    const value = Math.max(0, Math.min(100, Number(project.progress[key]) || 0));
    const row = document.createElement("div");
    row.className = "progress-row";
    row.innerHTML = `
      <label>${escapeHtml(label)}</label>
      <div class="progress-track" aria-label="${escapeHtml(label)} ${value}% complete">
        <span style="width:${value}%"></span>
      </div>
      <span class="progress-value">${value}%</span>
    `;
    container.append(row);
  });
};

const renderSelectedProject = () => {
  const project = getProject(selectedProjectId);
  if (!project) {
    return;
  }

  [dashboardSection, layoutSection, landSection, progressSection].forEach((section) =>
    setHidden(section, false)
  );
  setHidden(detailsSection, true);
  renderDashboard(project);
  renderLayout(project);
  renderLandMetrics(project);
  renderProgress(project);

  if (selectedUnitId) {
    const unit = getUnit(project, selectedUnitId);
    if (unit) {
      renderPropertyDetails(project, unit);
    }
  }
};

villageSelect.addEventListener("change", () => {
  const query = new URL(window.location.href);
  query.searchParams.set("city", villageSelect.value);
  window.history.replaceState({}, "", query);
  selectedProjectId = "";
  selectedUnitId = "";
  renderProjectCards();
});

enquireButton.addEventListener("click", () => {
  const project = getProject(selectedProjectId);
  const unit = project && getUnit(project, selectedUnitId);
  if (!project || !unit) {
    return;
  }

  document.querySelector("#selected-village").value = getVillage(project.villageId)?.name || "";
  document.querySelector("#selected-project").value = project.name;
  document.querySelector("#selected-unit").value = unit.number;
  enquiryStatus.textContent = "";
  enquiryDialog.showModal();
});

dialogClose.addEventListener("click", () => enquiryDialog.close());

enquiryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(enquiryForm);
  dataApi.saveEnquiry({
    customerName: formData.get("customerName"),
    mobileNumber: formData.get("mobileNumber"),
    village: formData.get("village"),
    project: formData.get("project"),
    unit: formData.get("unit"),
    message: formData.get("message")
  });
  enquiryStatus.textContent = "Enquiry saved to this browser's demonstration data.";
  enquiryForm.reset();
});

window.addEventListener("storage", (event) => {
  if (event.key === dataApi.STORAGE_KEY) {
    data = dataApi.loadData();
    populateVillageSelect();
    renderProjectCards();
  }
});

populateVillageSelect();
renderProjectCards();
