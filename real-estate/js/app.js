"use strict";

const dataApi = window.RealEstateData;

if (!dataApi) {
  throw new Error("Real estate data helpers are missing.");
}

let data = dataApi.loadData();
let selectedProjectId = "";
let selectedUnitId = "";
const LAST_PAGE_KEY = "marketRoutesRealEstateLastPage";

const villageName = document.querySelector("#selected-village-name");
const projectList = document.querySelector("#project-list");
const projectTitle = document.querySelector("#project-title");
const projectSubtitle = document.querySelector("#project-subtitle");
const backToProjects = document.querySelector("#back-to-projects");
const dashboardSection = document.querySelector("#dashboard-section");
const layoutSection = document.querySelector("#layout-section");
const detailsSection = document.querySelector("#details-section");
const landSection = document.querySelector("#land-section");
const progressSection = document.querySelector("#progress-section");
const layoutGrid = document.querySelector("#layout-grid");
const layoutViewport = document.querySelector("#layout-viewport");
const zoomOutButton = document.querySelector("#zoom-out");
const zoomResetButton = document.querySelector("#zoom-reset");
const zoomInButton = document.querySelector("#zoom-in");
const zoomLevel = document.querySelector("#zoom-level");
const propertyDetails = document.querySelector("#property-details");
const propertyImage = document.querySelector("#property-image");
const detailsSubtitle = document.querySelector("#details-subtitle");
const enquireButton = document.querySelector("#enquire-button");
const enquiryDialog = document.querySelector("#enquiry-dialog");
const enquiryForm = document.querySelector("#enquiry-form");
const dialogClose = document.querySelector("#dialog-close");
const enquiryStatus = document.querySelector("#enquiry-message-status");
const nativeMobileLinks = document.querySelectorAll(".native-mobile-link");
const navigationDialog = document.querySelector("#navigation-dialog");
const navigationDialogClose = document.querySelector("#navigation-dialog-close");
const callDialog = document.querySelector("#call-dialog");
const callDialogClose = document.querySelector("#call-dialog-close");
const isProjectPage = projectList === null;

if (isProjectPage) {
  if (
    !(projectTitle instanceof HTMLElement) ||
    !(projectSubtitle instanceof HTMLElement) ||
    !(backToProjects instanceof HTMLAnchorElement) ||
    !(dashboardSection instanceof HTMLElement) ||
    !(layoutSection instanceof HTMLElement) ||
    !(detailsSection instanceof HTMLElement) ||
    !(landSection instanceof HTMLElement) ||
    !(progressSection instanceof HTMLElement) ||
    !(layoutGrid instanceof HTMLElement) ||
    !(layoutViewport instanceof HTMLElement) ||
    !(zoomOutButton instanceof HTMLButtonElement) ||
    !(zoomResetButton instanceof HTMLButtonElement) ||
    !(zoomInButton instanceof HTMLButtonElement) ||
    !(zoomLevel instanceof HTMLElement) ||
    !(propertyDetails instanceof HTMLElement) ||
    !(propertyImage instanceof HTMLImageElement) ||
    !(detailsSubtitle instanceof HTMLElement) ||
    !(enquireButton instanceof HTMLButtonElement) ||
    !(enquiryDialog instanceof HTMLDialogElement) ||
    !(enquiryForm instanceof HTMLFormElement) ||
    !(dialogClose instanceof HTMLButtonElement) ||
    !(enquiryStatus instanceof HTMLElement) ||
    !(callDialog instanceof HTMLDialogElement) ||
    !(callDialogClose instanceof HTMLButtonElement)
  ) {
    throw new Error("The Real Estate project page is missing required elements.");
  }
} else if (
  !(villageName instanceof HTMLElement) ||
  !(projectList instanceof HTMLElement) ||
  !(enquiryDialog instanceof HTMLDialogElement) ||
  !(enquiryForm instanceof HTMLFormElement) ||
  !(dialogClose instanceof HTMLButtonElement) ||
  !(enquiryStatus instanceof HTMLElement) ||
  !(navigationDialog instanceof HTMLDialogElement) ||
  !(navigationDialogClose instanceof HTMLButtonElement) ||
  !(callDialog instanceof HTMLDialogElement) ||
  !(callDialogClose instanceof HTMLButtonElement)
) {
  throw new Error("The Real Estate project listing page is missing required elements.");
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

const masterPlanConfig = {
  totalLandCents: 100,
  roadAreaCents: 15,
  roadWidthPercent: 15,
  commonAreaCents: 5,
  unitCount: 12,
  unitsPerSide: 6,
  baseBuiltUpSqFt: 900,
  basePricePerCent: 120000
};

const getMasterPlanMetrics = () => {
  const { totalLandCents, roadAreaCents, commonAreaCents } = masterPlanConfig;
  if (roadAreaCents + commonAreaCents > totalLandCents) {
    throw new Error("The configured road and common area exceed the project land.");
  }

  const residentialAreaCents = totalLandCents - roadAreaCents - commonAreaCents;
  const leftResidentialAreaCents = residentialAreaCents / 2;
  const rightResidentialAreaCents = residentialAreaCents / 2;
  const unitAreaCents = residentialAreaCents / masterPlanConfig.unitCount;

  return {
    totalLandCents,
    roadAreaCents,
    commonAreaCents,
    residentialAreaCents,
    leftResidentialAreaCents,
    rightResidentialAreaCents,
    unitAreaCents,
    totalAllocatedCents: roadAreaCents + commonAreaCents + residentialAreaCents,
    unallocatedCents: totalLandCents - roadAreaCents - commonAreaCents - residentialAreaCents
  };
};

const getLayoutUnits = (project) => {
  if (project.id !== "kothapalli-green-valley") {
    return project.units;
  }

  const fallbackStatuses = [
    "available",
    "sold",
    "available",
    "reserved",
    "available",
    "available",
    "available",
    "sold",
    "available",
    "reserved",
    "available",
    "available"
  ];
  const metrics = getMasterPlanMetrics();

  return Array.from({ length: masterPlanConfig.unitCount }, (_, index) => {
    const sourceUnit = project.units[index];
    const number = index + 1;
    return {
      id: `green-valley-flat-${number}`,
      sourceUnitId: sourceUnit?.id || "",
      number: `Flat ${number}`,
      areaCents: metrics.unitAreaCents,
      builtUpSqFt: sourceUnit?.builtUpSqFt || masterPlanConfig.baseBuiltUpSqFt + (index % 3) * 100,
      pricePerCent: sourceUnit?.pricePerCent || masterPlanConfig.basePricePerCent,
      status: sourceUnit?.status || fallbackStatuses[index],
      image: sourceUnit?.image || ""
    };
  });
};

const getUnit = (project, unitId) =>
  getLayoutUnits(project).find((unit) => unit.id === unitId);

const setHidden = (element, hidden) => {
  element.hidden = hidden;
};

const selectedVillageId = () => {
  const queryVillage = new URLSearchParams(window.location.search).get("city");
  if (queryVillage && data.villages.some((village) => village.id === queryVillage)) {
    return queryVillage;
  }
  return data.villages[0]?.id || "";
};

const saveLastPage = () => {
  if (isProjectPage) {
    localStorage.setItem(LAST_PAGE_KEY, window.location.href);
  } else {
    const query = new URLSearchParams(window.location.search);
    if (query.has("city")) {
      localStorage.setItem(LAST_PAGE_KEY, window.location.href);
    }
  }
};

const restoreLastPage = () => {
  const query = new URLSearchParams(window.location.search);
  if (query.has("city") || query.has("project")) {
    return;
  }

  const lastPage = localStorage.getItem(LAST_PAGE_KEY);
  if (!lastPage) {
    return;
  }

  try {
    const destination = new URL(lastPage);
    if (
      destination.origin === window.location.origin &&
      destination.pathname.includes("/real-estate/")
    ) {
      window.location.replace(destination.href);
    }
  } catch (error) {
    console.error("Unable to restore the last Real Estate page.", error);
  }
};

const isMobileDevice = () => {
  const userAgentData = navigator.userAgentData;

  if (userAgentData && typeof userAgentData.mobile === "boolean") {
    return userAgentData.mobile;
  }

  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
};

nativeMobileLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    if (link.href.startsWith("tel:") && !isMobileDevice()) {
      event.preventDefault();
      callDialog.showModal();
      return;
    }

    if (isMobileDevice()) {
      event.preventDefault();
      window.location.href = link.href;
    }
  });
});

callDialogClose.addEventListener("click", () => {
  callDialog.close();
});

const renderProjectCards = () => {
  const selectedVillage = getVillage(selectedVillageId());
  villageName.textContent = selectedVillage?.name || "";
  const projects = data.projects.filter(
    (project) =>
      project.villageId === selectedVillageId() &&
      project.id !== "kothapalli-sky-residences"
  );
  projectList.replaceChildren();

  if (projects.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No real estate projects available in this village.";
    projectList.append(empty);
    return;
  }

  projects.forEach((project) => {
    const metrics = dataApi.unitMetrics({ units: getLayoutUnits(project) });
    const locationLabel =
      project.location?.label || `${selectedVillage?.name || ""}, Andhra Pradesh`;
    const mapQuery =
      project.location?.mapQuery || `${project.name}, ${locationLabel}`;
    const mapUrl = new URL("https://www.google.com/maps/dir/");
    mapUrl.searchParams.set("api", "1");
    mapUrl.searchParams.set("origin", "My Location");
    mapUrl.searchParams.set("destination", mapQuery);
    mapUrl.searchParams.set("travelmode", "driving");
    const card = document.createElement("article");
    card.className = "project-card";
    card.innerHTML = `
      <div class="project-card-title">
        <span class="project-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3 10.8 12 3l9 7.8v8.7a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5Z"/>
            <path d="M9 21v-6h6v6"/>
          </svg>
        </span>
        <div>
          <h3>${escapeHtml(project.name)}</h3>
          <p class="project-tagline">${escapeHtml(project.tagline || "")}</p>
        </div>
      </div>
      <a class="project-location" href="${escapeHtml(mapUrl.href)}" target="_blank" rel="noopener noreferrer" aria-label="Get directions to ${escapeHtml(project.name)} in Google Maps">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 10c0 5.2-8 12-8 12S4 15.2 4 10a8 8 0 1 1 16 0Z"/>
          <circle cx="12" cy="10" r="2.5"/>
        </svg>
        <span>${escapeHtml(locationLabel)}</span>
      </a>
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
      const destination = new URL("project.html", window.location.href);
      destination.searchParams.set("city", selectedVillageId());
      destination.searchParams.set("project", button.dataset.projectId);
      window.location.href = destination.href;
    });
  });

  projectList.querySelectorAll(".project-location").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!isMobileDevice()) {
        event.preventDefault();
        navigationDialog.showModal();
      }
    });
  });
};

const renderDashboard = (project) => {
  const metrics = dataApi.unitMetrics({ units: getLayoutUnits(project) });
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

  if (isProjectPage) {
    projectTitle.textContent = project.name;
    projectSubtitle.textContent =
      `${getVillage(project.villageId)?.name || ""} · ${project.propertyType === "apartment" ? "Apartment Flats" : "Residential Plots"}`;
    backToProjects.href = `index.html?city=${encodeURIComponent(project.villageId)}`;
  }

};

const createLayoutUnit = (project, unit) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `property-block ${unit.status}`;
  button.dataset.unitId = unit.id;
  button.setAttribute("aria-label", `${unit.number}, ${unit.status}`);
  button.innerHTML = `
    <strong>${escapeHtml(unit.number)}</strong>
    <span>${dataApi.formatNumber(unit.areaCents)} Cents</span>
    <span>${escapeHtml(unit.status)}</span>
  `;
  button.addEventListener("click", () => {
    selectedUnitId = unit.id;
    renderPropertyDetails(project, unit);
  });
  return button;
};

const renderMasterPlan = (project, units) => {
  const metrics = getMasterPlanMetrics();
  layoutGrid.className = "layout-grid master-plan";
  layoutGrid.style.setProperty("--road-width", `${masterPlanConfig.roadWidthPercent}%`);
  layoutGrid.replaceChildren();

  const leftSide = document.createElement("div");
  leftSide.className = "residential-section residential-section-left";
  const rightSide = document.createElement("div");
  rightSide.className = "residential-section residential-section-right";

  const leftUnits = units.slice(0, masterPlanConfig.unitsPerSide);
  const rightUnits = units.slice(masterPlanConfig.unitsPerSide);

  leftUnits.forEach((unit) => leftSide.append(createLayoutUnit(project, unit)));
  rightUnits.forEach((unit) => rightSide.append(createLayoutUnit(project, unit)));

  const road = document.createElement("div");
  road.className = "central-road";
  road.innerHTML = `
    <span class="road-name">Main Road</span>
    <span class="road-area">${dataApi.formatNumber(metrics.roadAreaCents)} Cents</span>
    <span class="road-entrance">Entrance</span>
  `;

  const leftLandscape = document.createElement("span");
  leftLandscape.className = "landscape-area landscape-left";
  leftLandscape.setAttribute("aria-hidden", "true");
  const rightLandscape = document.createElement("span");
  rightLandscape.className = "landscape-area landscape-right";
  rightLandscape.setAttribute("aria-hidden", "true");

  layoutGrid.append(leftSide, road, rightSide, leftLandscape, rightLandscape);
};

const renderLegacyLayout = (project, units) => {
  layoutGrid.className = "layout-grid";
  layoutGrid.style.width = "";
  layoutGrid.style.height = "";
  layoutGrid.replaceChildren();
  units.forEach((unit) => {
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

const applyLayoutZoom = () => {
  const zoomLevels = [0.75, 1, 1.25, 1.5];
  const currentZoom = Number(layoutGrid.dataset.zoom || "1");
  const zoomIndex = zoomLevels.indexOf(currentZoom);
  const safeIndex = zoomIndex === -1 ? 1 : zoomIndex;
  const zoom = zoomLevels[safeIndex];
  layoutGrid.dataset.zoom = String(zoom);
  layoutGrid.style.width = `${900 * zoom}px`;
  layoutGrid.style.height = `${650 * zoom}px`;
  zoomLevel.textContent = `${Math.round(zoom * 100)}%`;
  zoomOutButton.disabled = safeIndex === 0;
  zoomInButton.disabled = safeIndex === zoomLevels.length - 1;
};

const renderLayout = (project) => {
  const units = getLayoutUnits(project);

  if (project.id === "kothapalli-green-valley") {
    layoutViewport.hidden = false;
    zoomOutButton.closest(".layout-toolbar").hidden = false;
    renderMasterPlan(project, units);
    layoutGrid.dataset.zoom = "1";
    applyLayoutZoom();
  } else {
    zoomOutButton.closest(".layout-toolbar").hidden = true;
    renderLegacyLayout(project, units);
  }
};

if (isProjectPage) {
  zoomOutButton.addEventListener("click", () => {
    const zoom = Number(layoutGrid.dataset.zoom || "1");
    layoutGrid.dataset.zoom = String(Math.max(0.75, zoom - 0.25));
    applyLayoutZoom();
  });

  zoomResetButton.addEventListener("click", () => {
    layoutGrid.dataset.zoom = "1";
    applyLayoutZoom();
  });

  zoomInButton.addEventListener("click", () => {
    const zoom = Number(layoutGrid.dataset.zoom || "1");
    layoutGrid.dataset.zoom = String(Math.min(1.5, zoom + 0.25));
    applyLayoutZoom();
  });
}

if (!isProjectPage) {
  navigationDialogClose.addEventListener("click", () => {
    navigationDialog.close();
  });
}

const renderPropertyDetails = (project, unit) => {
  const village = getVillage(project.villageId);
  const areaSqFt = (Number(unit.areaCents) || 0) * dataApi.CENTS_TO_SQUARE_FEET;
  const statusLabel = unit.status.charAt(0).toUpperCase() + unit.status.slice(1);
  const progress = dataApi.projectProgress(project);
  const isApartment =
    project.propertyType === "apartment" || project.id === "kothapalli-green-valley";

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

if (isProjectPage) {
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
}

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
    if (isProjectPage) {
      renderSelectedProject();
    } else {
      renderProjectCards();
    }
  }
});

if (isProjectPage) {
  const requestedProjectId = new URLSearchParams(window.location.search).get("project");
  const requestedProject = getProject(requestedProjectId);
  const villageProject = data.projects.find((project) => project.villageId === selectedVillageId());
  selectedProjectId = requestedProject?.id || villageProject?.id || "";
  renderSelectedProject();
} else {
  restoreLastPage();
  renderProjectCards();
}

saveLastPage();
