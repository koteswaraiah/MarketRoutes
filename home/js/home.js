"use strict";

const villagePicker = document.querySelector("#village-select");
const locationStatus = document.querySelector("#location-status");
const categoryLinks = document.querySelectorAll(".petal");
const nativeMobileLinks = document.querySelectorAll(".native-mobile-link");

if (!(villagePicker instanceof HTMLSelectElement)) {
  throw new Error("The village selector is missing from the home page.");
}

if (!(locationStatus instanceof HTMLElement) || categoryLinks.length === 0) {
  throw new Error("The home page location status or category links are missing.");
}

const updateCategoryLocations = () => {
  const village = villagePicker.value;
  const villageName = villagePicker.selectedOptions[0].textContent.trim();

  categoryLinks.forEach((link) => {
    const destination = new URL(link.getAttribute("href"), window.location.href);
    destination.searchParams.set("city", village);
    link.href = destination.href;
  });

  locationStatus.textContent = `${villageName} selected. Your category links will include this city.`;
};

villagePicker.addEventListener("change", updateCategoryLocations);
updateCategoryLocations();

const isMobileDevice = () => {
  const userAgentData = navigator.userAgentData;

  if (userAgentData && typeof userAgentData.mobile === "boolean") {
    return userAgentData.mobile;
  }

  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
};

nativeMobileLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    if (isMobileDevice()) {
      event.preventDefault();
      window.location.href = link.href;
    }
  });
});