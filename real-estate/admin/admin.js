"use strict";

const dataApi = window.RealEstateData;

if (!dataApi) {
  throw new Error("Real estate data helpers are missing.");
}

let data = dataApi.loadData();

const addVillageForm = document.querySelector("#add-village-form");
const addProjectForm = document.querySelector("#add-project-form");
const addUnitForm = document.querySelector("#add-unit-form");
const projectVillageSelect = document.querySelector("#project-village");
const unitProjectSelect = document.querySelector("#unit-project");
const manageProjectSelect = document.querySelector("#manage-project");
const unitEditor = document.querySelector("#unit-editor");
const progressForm = document.querySelector("#progress-form");
const progressFields = document.querySelector("#progress-fields");
const enquiryList = document.querySelector("#enquiry-list");

if (
  !(addVillageForm instanceof HTMLFormElement) ||
  !(addProjectForm instanceof HTMLFormElement) ||
  !(addUnitForm instanceof HTMLFormElement) ||
  !(projectVillageSelect instanceof HTMLSelectElement) ||
  !(unitProjectSelect instanceof HTMLSelectElement) ||
  !(manageProjectSelect instanceof HTMLSelectElement) ||
  !(unitEditor instanceof HTMLElement) ||
  !(progressForm instanceof HTMLFormElement) ||
  !(progressFields instanceof HTMLElement) ||
  !(enquiryList instanceof HTMLElement)
) {
  throw new Error("The Real Estate admin page is missing required elements.");
}

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const save = () => {
  dataApi.saveData(data);
};

const makeId = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getProject = (projectId) => data.projects.find((project) => project.id === projectId);
const getVillage = (villageId) => data.villages.find((village) => village.id === villageId);

const populateSelect = (select, items, selectedId) => {
  select.replaceChildren();
  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    select.append(option);
  });
  if (selectedId && items.some((item) => item.id === selectedId)) {
    select.value = selectedId;
  }
};

const populateProjectSelects = () => {
  const villageId = projectVillageSelect.value;
  const unitProjectId = unitProjectSelect.value;
  const manageProjectId = manageProjectSelect.value;
  populateSelect(projectVillageSelect, data.villages, villageId);
  populateSelect(unitProjectSelect, data.projects, unitProjectId);
  populateSelect(manageProjectSelect, data.projects, manageProjectId);
};

const readImageFile = (file) =>
  new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read the selected image."));
    reader.readAsDataURL(file);
  });

const renderUnitEditor = () => {
  const project = getProject(manageProjectSelect.value);
  unitEditor.replaceChildren();

  if (!project) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Add a project before managing units.";
    unitEditor.append(empty);
    return;
  }

  project.units.forEach((unit) => {
    const form = document.createElement("form");
    form.className = "project-card";
    form.dataset.unitId = unit.id;
    form.innerHTML = `
      <h3>${escapeHtml(unit.number)}</h3>
      <div class="form-grid">
        <div class="form-field">
          <label>Plot / Flat Number</label>
          <input name="unitNumber" value="${escapeHtml(unit.number)}" required>
        </div>
        <div class="form-field">
          <label>Land Share (Cents)</label>
          <input name="areaCents" type="number" min="0.01" step="0.01" value="${escapeHtml(unit.areaCents)}" required>
        </div>
        <div class="form-field">
          <label>Built-up Area (Sq Ft)</label>
          <input name="builtUpSqFt" type="number" min="1" value="${escapeHtml(unit.builtUpSqFt || "")}">
        </div>
        <div class="form-field">
          <label>Price per Cent (₹)</label>
          <input name="pricePerCent" type="number" min="1" value="${escapeHtml(unit.pricePerCent)}" required>
        </div>
        <div class="form-field">
          <label>Status</label>
          <select name="status">
            <option value="available" ${unit.status === "available" ? "selected" : ""}>Available</option>
            <option value="sold" ${unit.status === "sold" ? "selected" : ""}>Sold</option>
            <option value="reserved" ${unit.status === "reserved" ? "selected" : ""}>Reserved</option>
          </select>
        </div>
        <div class="form-field">
          <label>Replace Property Image</label>
          <input name="image" type="file" accept="image/*">
        </div>
      </div>
      <div class="form-actions">
        <button class="primary-button" type="submit">Save Unit</button>
      </div>
    `;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const nextArea = Number(formData.get("areaCents"));
      const oldArea = Number(unit.areaCents) || 0;
      const metrics = dataApi.landMetrics(project);
      const nextAllocated = metrics.totalAllocatedCents - oldArea + nextArea;

      if (nextAllocated > project.totalLandCents) {
        document.querySelector("#manage-message").textContent =
          "The configured unit and project allocations would exceed the total land.";
        return;
      }

      unit.number = String(formData.get("unitNumber")).trim();
      unit.areaCents = nextArea;
      unit.builtUpSqFt = formData.get("builtUpSqFt") ? Number(formData.get("builtUpSqFt")) : 0;
      unit.pricePerCent = Number(formData.get("pricePerCent"));
      unit.status = String(formData.get("status"));

      try {
        const image = await readImageFile(formData.get("image"));
        if (image) {
          unit.image = image;
        }
      } catch (error) {
        document.querySelector("#manage-message").textContent = error.message;
        return;
      }

      save();
      renderUnitEditor();
      document.querySelector("#manage-message").textContent =
        `${unit.number} saved. Dashboard counts will update automatically.`;
    });
    unitEditor.append(form);
  });
};

const renderProgressFields = () => {
  const project = getProject(manageProjectSelect.value);
  progressFields.replaceChildren();

  if (!project) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Add a project before updating progress.";
    progressFields.append(empty);
    return;
  }

  Object.entries(dataApi.stageLabels).forEach(([key, label]) => {
    const field = document.createElement("div");
    field.className = "form-field";
    field.innerHTML = `
      <label for="progress-${key}">${escapeHtml(label)} (%)</label>
      <input id="progress-${key}" name="${key}" type="number" min="0" max="100" value="${escapeHtml(project.progress[key] || 0)}" required>
    `;
    progressFields.append(field);
  });
};

const renderEnquiries = () => {
  const enquiries = dataApi.loadEnquiries();
  enquiryList.replaceChildren();

  if (enquiries.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No customer enquiries have been saved.";
    enquiryList.append(empty);
    return;
  }

  enquiries.forEach((enquiry) => {
    const card = document.createElement("article");
    card.className = "project-card";
    card.innerHTML = `
      <h3>${escapeHtml(enquiry.customerName)}</h3>
      <p><strong>Mobile:</strong> ${escapeHtml(enquiry.mobileNumber)}</p>
      <p><strong>Village:</strong> ${escapeHtml(enquiry.village)}</p>
      <p><strong>Project:</strong> ${escapeHtml(enquiry.project)}</p>
      <p><strong>Plot / Flat:</strong> ${escapeHtml(enquiry.unit)}</p>
      <p><strong>Message:</strong> ${escapeHtml(enquiry.message || "No message")}</p>
      <span class="pill">${escapeHtml(new Date(enquiry.createdAt).toLocaleString("en-IN"))}</span>
    `;
    enquiryList.append(card);
  });
};

addVillageForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(addVillageForm);
  const id = String(formData.get("villageId")).trim().toLowerCase();
  const name = String(formData.get("villageName")).trim();

  if (data.villages.some((village) => village.id === id)) {
    document.querySelector("#village-message").textContent = "A village with this identifier already exists.";
    return;
  }

  data.villages.push({ id, name });
  save();
  populateProjectSelects();
  addVillageForm.reset();
  document.querySelector("#village-message").textContent = `${name} added.`;
});

addProjectForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(addProjectForm);
  const name = String(formData.get("projectName")).trim();
  const baseId = makeId(name);
  let id = baseId;
  let suffix = 2;

  while (data.projects.some((project) => project.id === id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  data.projects.push({
    id,
    name,
    villageId: String(formData.get("villageId")),
    propertyType: String(formData.get("propertyType")),
    totalLandCents: Number(formData.get("totalLandCents")),
    description: String(formData.get("description")).trim(),
    allocations: { roads: 0, commonAreas: 0, amenities: 0, setbacks: 0, other: 0 },
    progress: {
      landAcquisition: 0,
      landSurvey: 0,
      layoutPlanning: 0,
      governmentApprovals: 0,
      roadDevelopment: 0,
      infrastructureDevelopment: 0,
      salesStarted: 0,
      projectCompletion: 0
    },
    units: []
  });

  save();
  populateProjectSelects();
  addProjectForm.reset();
  document.querySelector("#project-message").textContent = `${name} added.`;
  renderUnitEditor();
  renderProgressFields();
});

addUnitForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(addUnitForm);
  const project = getProject(String(formData.get("projectId")));
  const areaCents = Number(formData.get("areaCents"));

  if (!project) {
    document.querySelector("#unit-message").textContent = "Select a valid project.";
    return;
  }

  const metrics = dataApi.landMetrics(project);
  if (metrics.totalAllocatedCents + areaCents > project.totalLandCents) {
    document.querySelector("#unit-message").textContent =
      "This unit would exceed the project's total land. Update the configured layout or area.";
    return;
  }

  let image = "";
  try {
    image = await readImageFile(formData.get("image"));
  } catch (error) {
    document.querySelector("#unit-message").textContent = error.message;
    return;
  }

  project.units.push({
    id: `${project.id}-${makeId(String(formData.get("unitNumber")))}-${Date.now()}`,
    number: String(formData.get("unitNumber")).trim(),
    areaCents,
    builtUpSqFt: formData.get("builtUpSqFt") ? Number(formData.get("builtUpSqFt")) : 0,
    pricePerCent: Number(formData.get("pricePerCent")),
    status: String(formData.get("status")),
    image
  });

  save();
  addUnitForm.reset();
  document.querySelector("#unit-message").textContent = "Plot or flat added.";
  renderUnitEditor();
});

manageProjectSelect.addEventListener("change", () => {
  renderUnitEditor();
  renderProgressFields();
});

progressForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const project = getProject(manageProjectSelect.value);
  if (!project) {
    return;
  }

  const formData = new FormData(progressForm);
  Object.keys(dataApi.stageLabels).forEach((key) => {
    project.progress[key] = Math.max(0, Math.min(100, Number(formData.get(key)) || 0));
  });

  save();
  document.querySelector("#progress-message").textContent =
    `Saved progress for ${project.name}.`;
});

window.addEventListener("storage", (event) => {
  if (event.key === dataApi.STORAGE_KEY) {
    data = dataApi.loadData();
    populateProjectSelects();
    renderUnitEditor();
    renderProgressFields();
  }
  if (event.key === dataApi.ENQUIRY_KEY) {
    renderEnquiries();
  }
});

populateProjectSelects();
renderUnitEditor();
renderProgressFields();
renderEnquiries();
