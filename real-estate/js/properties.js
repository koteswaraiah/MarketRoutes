"use strict";

(function (root) {
  const STORAGE_KEY = "marketRoutesRealEstateDemo";
  const ENQUIRY_KEY = "marketRoutesRealEstateEnquiries";
  const CENTS_TO_SQUARE_FEET = 435.6;

  const demoData = {
    villages: [
      { id: "atmakur", name: "Atmakur" },
      { id: "kothapalli", name: "Kothapalli" }
    ],
    projects: [
      {
        id: "kothapalli-green-valley",
        name: "Kothapalli Green Valley",
        villageId: "kothapalli",
        propertyType: "residential",
        totalLandCents: 100,
        tagline: "A Greener Tomorrow, A Better Living.",
        location: {
          label: "Kothapalli, Kurnool, Andhra Pradesh",
          mapQuery: "Kothapalli Green Valley, Kothapalli, Kurnool, Andhra Pradesh"
        },
        description: "A demonstration one-acre residential layout with configurable plot records.",
        allocations: {
          roads: 25,
          commonAreas: 10,
          amenities: 5,
          setbacks: 10,
          other: 10
        },
        progress: {
          landAcquisition: 100,
          landSurvey: 100,
          layoutPlanning: 80,
          governmentApprovals: 60,
          roadDevelopment: 40,
          infrastructureDevelopment: 20,
          salesStarted: 10,
          projectCompletion: 0
        },
        units: [
          { id: "green-plot-1", number: "Plot 1", areaCents: 5, pricePerCent: 120000, status: "available", image: "" },
          { id: "green-plot-2", number: "Plot 2", areaCents: 5, pricePerCent: 120000, status: "sold", image: "" },
          { id: "green-plot-3", number: "Plot 3", areaCents: 5, pricePerCent: 120000, status: "available", image: "" },
          { id: "green-plot-4", number: "Plot 4", areaCents: 5, pricePerCent: 120000, status: "reserved", image: "" }
        ]
      },
      {
        id: "kothapalli-palm-gardens",
        name: "Kothapalli Palm Gardens",
        villageId: "kothapalli",
        propertyType: "residential",
        totalLandCents: 100,
        tagline: "Green Spaces for a Modern Community.",
        location: {
          label: "Kothapalli, Kurnool, Andhra Pradesh",
          mapQuery: "Kothapalli Palm Gardens, Kothapalli, Kurnool, Andhra Pradesh"
        },
        description: "A demonstration residential community with configurable plot records.",
        allocations: {
          roads: 20,
          commonAreas: 10,
          amenities: 5,
          setbacks: 10,
          other: 5
        },
        progress: {
          landAcquisition: 100,
          landSurvey: 100,
          layoutPlanning: 70,
          governmentApprovals: 45,
          roadDevelopment: 20,
          infrastructureDevelopment: 10,
          salesStarted: 0,
          projectCompletion: 0
        },
        units: [
          { id: "palm-plot-1", number: "Plot 1", areaCents: 5, pricePerCent: 115000, status: "available", image: "" },
          { id: "palm-plot-2", number: "Plot 2", areaCents: 5, pricePerCent: 115000, status: "sold", image: "" },
          { id: "palm-plot-3", number: "Plot 3", areaCents: 5, pricePerCent: 115000, status: "available", image: "" },
          { id: "palm-plot-4", number: "Plot 4", areaCents: 5, pricePerCent: 115000, status: "reserved", image: "" }
        ]
      },
      {
        id: "kothapalli-sunrise-residency",
        name: "Kothapalli Sunrise Residency",
        villageId: "kothapalli",
        propertyType: "residential",
        totalLandCents: 100,
        tagline: "A Bright Beginning for Every Family.",
        location: {
          label: "Kothapalli, Kurnool, Andhra Pradesh",
          mapQuery: "Kothapalli Sunrise Residency, Kothapalli, Kurnool, Andhra Pradesh"
        },
        description: "A demonstration residential project with configurable plot records.",
        allocations: {
          roads: 22,
          commonAreas: 8,
          amenities: 5,
          setbacks: 10,
          other: 5
        },
        progress: {
          landAcquisition: 100,
          landSurvey: 90,
          layoutPlanning: 65,
          governmentApprovals: 40,
          roadDevelopment: 15,
          infrastructureDevelopment: 5,
          salesStarted: 0,
          projectCompletion: 0
        },
        units: [
          { id: "sunrise-plot-1", number: "Plot 1", areaCents: 5, pricePerCent: 110000, status: "available", image: "" },
          { id: "sunrise-plot-2", number: "Plot 2", areaCents: 5, pricePerCent: 110000, status: "available", image: "" },
          { id: "sunrise-plot-3", number: "Plot 3", areaCents: 5, pricePerCent: 110000, status: "sold", image: "" },
          { id: "sunrise-plot-4", number: "Plot 4", areaCents: 5, pricePerCent: 110000, status: "reserved", image: "" }
        ]
      },
      {
        id: "kothapalli-sky-residences",
        name: "Kothapalli Sky Residences",
        villageId: "kothapalli",
        propertyType: "apartment",
        totalLandCents: 100,
        description: "A demonstration apartment project with built-up area and land-share records.",
        allocations: {
          roads: 20,
          commonAreas: 15,
          amenities: 8,
          setbacks: 12,
          other: 0
        },
        progress: {
          landAcquisition: 100,
          landSurvey: 100,
          layoutPlanning: 100,
          governmentApprovals: 70,
          roadDevelopment: 50,
          infrastructureDevelopment: 20,
          salesStarted: 0,
          projectCompletion: 0
        },
        units: [
          { id: "sky-flat-101", number: "Flat 101", areaCents: 0.5, builtUpSqFt: 900, pricePerCent: 150000, status: "available", image: "" },
          { id: "sky-flat-102", number: "Flat 102", areaCents: 0.5, builtUpSqFt: 900, pricePerCent: 150000, status: "sold", image: "" },
          { id: "sky-flat-201", number: "Flat 201", areaCents: 0.75, builtUpSqFt: 1200, pricePerCent: 150000, status: "available", image: "" },
          { id: "sky-flat-202", number: "Flat 202", areaCents: 0.75, builtUpSqFt: 1200, pricePerCent: 150000, status: "reserved", image: "" }
        ]
      }
    ]
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));

  const loadData = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.villages) && Array.isArray(parsed.projects)) {
          const missingProjects = demoData.projects.filter(
            (demoProject) =>
              !parsed.projects.some((savedProject) => savedProject.id === demoProject.id)
          );
          const missingVillages = demoData.villages.filter(
            (demoVillage) =>
              !parsed.villages.some((savedVillage) => savedVillage.id === demoVillage.id)
          );
          const mergedProjects = parsed.projects.map((savedProject) => {
            const demoProject = demoData.projects.find(
              (candidate) => candidate.id === savedProject.id
            );
            if (!demoProject) {
              return savedProject;
            }

            const savedLocation = savedProject.location;
            const shouldUseDemoLocation =
              !savedLocation ||
              savedLocation.label?.includes("Vizianagaram") ||
              savedLocation.mapQuery?.includes("Vizianagaram");

            return {
              ...demoProject,
              ...savedProject,
              tagline: savedProject.tagline || demoProject.tagline,
              location: shouldUseDemoLocation ? demoProject.location : savedLocation
            };
          });
          const merged = {
            ...parsed,
            villages: [...parsed.villages, ...missingVillages],
            projects: [...mergedProjects, ...missingProjects]
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          return merged;
        }
      }
    } catch (error) {
      console.error("Unable to read saved demonstration data.", error);
    }

    const initial = clone(demoData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  };

  const saveData = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const loadEnquiries = () => {
    try {
      const saved = localStorage.getItem(ENQUIRY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Unable to read saved enquiries.", error);
      return [];
    }
  };

  const saveEnquiry = (enquiry) => {
    const enquiries = loadEnquiries();
    enquiries.unshift({ ...enquiry, id: `enquiry-${Date.now()}`, createdAt: new Date().toISOString() });
    localStorage.setItem(ENQUIRY_KEY, JSON.stringify(enquiries));
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);

  const formatNumber = (amount) =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Number(amount) || 0);

  const unitTotalPrice = (unit) => (Number(unit.areaCents) || 0) * (Number(unit.pricePerCent) || 0);

  const unitMetrics = (project) => {
    const units = Array.isArray(project.units) ? project.units : [];
    const counts = { total: units.length, sold: 0, available: 0, reserved: 0 };
    const land = { sold: 0, available: 0, reserved: 0 };

    units.forEach((unit) => {
      const area = Number(unit.areaCents) || 0;
      if (unit.status === "sold") {
        counts.sold += 1;
        land.sold += area;
      } else if (unit.status === "reserved") {
        counts.reserved += 1;
        land.reserved += area;
      } else {
        counts.available += 1;
        land.available += area;
      }
    });

    counts.total = counts.sold + counts.available + counts.reserved;
    return { counts, land, unitLandCents: land.sold + land.available + land.reserved };
  };

  const landMetrics = (project) => {
    const units = unitMetrics(project);
    const allocations = project.allocations || {};
    const otherAllocatedCents =
      (Number(allocations.roads) || 0) +
      (Number(allocations.commonAreas) || 0) +
      (Number(allocations.amenities) || 0) +
      (Number(allocations.setbacks) || 0) +
      (Number(allocations.other) || 0);
    const totalAllocatedCents = units.unitLandCents + otherAllocatedCents;
    const totalLandCents = Number(project.totalLandCents) || 100;

    return {
      totalLandCents,
      unitLandCents: units.unitLandCents,
      otherAllocatedCents,
      totalAllocatedCents,
      remainingCents: Math.max(0, totalLandCents - totalAllocatedCents),
      overAllocated: totalAllocatedCents > totalLandCents,
      availableLandCents: units.land.available,
      soldLandCents: units.land.sold,
      reservedLandCents: units.land.reserved
    };
  };

  const projectProgress = (project) => {
    const values = Object.values(project.progress || {}).map(Number).filter(Number.isFinite);
    if (values.length === 0) {
      return 0;
    }
    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  };

  const stageLabels = {
    landAcquisition: "Land Acquisition",
    landSurvey: "Land Survey",
    layoutPlanning: "Layout Planning",
    governmentApprovals: "Government Approvals",
    roadDevelopment: "Road Development",
    infrastructureDevelopment: "Infrastructure Development",
    salesStarted: "Sales Started",
    projectCompletion: "Project Completion"
  };

  root.RealEstateData = {
    STORAGE_KEY,
    ENQUIRY_KEY,
    CENTS_TO_SQUARE_FEET,
    demoData,
    clone,
    loadData,
    saveData,
    loadEnquiries,
    saveEnquiry,
    formatCurrency,
    formatNumber,
    unitTotalPrice,
    unitMetrics,
    landMetrics,
    projectProgress,
    stageLabels
  };
})(window);
