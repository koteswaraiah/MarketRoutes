"use strict";

const productCards = document.querySelectorAll(".product-card");
const productGrid = document.querySelector(".product-grid");
const orderSummary = document.querySelector("#order-summary");
const summaryProduct = document.querySelector(".summary-product");
const summaryDetails = document.querySelector(".summary-details");
const summaryCall = document.querySelector(".summary-call");
const callNotice = document.querySelector("#call-notice");
const callNoticeClose = document.querySelector(".call-notice-close");
const callLinks = document.querySelectorAll(".call-button, .summary-call");
const ripenessTabs = document.querySelectorAll('.ripeness-tab[role="tab"]');
const city = new URLSearchParams(window.location.search).get("city") || "Atmakur";
const contactNumber = "+919398013755";

if (
  productCards.length !== 3 ||
  !(productGrid instanceof HTMLElement) ||
  !(orderSummary instanceof HTMLElement) ||
  !(summaryProduct instanceof HTMLElement) ||
  !(summaryDetails instanceof HTMLElement) ||
  !(summaryCall instanceof HTMLAnchorElement) ||
  !(callNotice instanceof HTMLDialogElement) ||
  !(callNoticeClose instanceof HTMLButtonElement) ||
  callLinks.length !== 4 ||
  ripenessTabs.length !== 4 ||
  Array.from(ripenessTabs).some((tab) => !(tab instanceof HTMLButtonElement))
) {
  throw new Error("The mango page is missing its product or order summary elements.");
}

const updateProductsForRipeness = (tabToSelect) => {
  const selectedTab = tabToSelect || document.querySelector('.ripeness-tab[aria-selected="true"]');

  if (!(selectedTab instanceof HTMLButtonElement) || !selectedTab.dataset.ripeness) {
    throw new Error("Choose a mango ripeness option.");
  }

  const showFamilyAndPremium =
    selectedTab.dataset.ripeness === "Semi-Ripened" ||
    selectedTab.dataset.ripeness === "Half Semi-Ripened, Half Fully Ripened";

  ripenessTabs.forEach((tab) => {
    if (!(tab instanceof HTMLButtonElement)) {
      throw new Error("A mango ripeness tab is invalid.");
    }

    const isSelected = tab === selectedTab;
    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
  });
  productGrid.setAttribute("aria-labelledby", selectedTab.id);
  productGrid.dataset.ripeness = selectedTab.dataset.ripeness;
  productCards.forEach((card) => {
    card.hidden = showFamilyAndPremium && card.dataset.name === "Value Box";
  });
  productGrid.classList.toggle("product-grid--two", showFamilyAndPremium);
};

ripenessTabs.forEach((tab, index) => {
  if (!(tab instanceof HTMLButtonElement)) {
    throw new Error("A mango ripeness tab is invalid.");
  }

  tab.addEventListener("click", () => {
    updateProductsForRipeness(tab);
  });
  tab.addEventListener("keydown", (event) => {
    let nextIndex = index;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % ripenessTabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + ripenessTabs.length) % ripenessTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = ripenessTabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = ripenessTabs[nextIndex];

    if (!(nextTab instanceof HTMLButtonElement)) {
      throw new Error("A mango ripeness tab is invalid.");
    }

    updateProductsForRipeness(nextTab);
    nextTab.focus();
  });
});
updateProductsForRipeness();

const isMobileDevice = () => {
  const userAgentData = navigator.userAgentData;

  if (userAgentData && typeof userAgentData.mobile === "boolean") {
    return userAgentData.mobile;
  }

  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
};

callLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!isMobileDevice()) {
      event.preventDefault();
      callNotice.showModal();
    }
  });
});

callNoticeClose.addEventListener("click", () => {
  callNotice.close();
});

productCards.forEach((card) => {
  const { name, weight, price } = card.dataset;
  const orderButton = card.querySelector(".order-button");
  const callButton = card.querySelector(".call-button");

  if (
    !name ||
    !weight ||
    !price ||
    !(orderButton instanceof HTMLButtonElement) ||
    !(callButton instanceof HTMLAnchorElement)
  ) {
    throw new Error("A mango product card is missing its order details.");
  }

  callButton.href = `tel:${contactNumber}`;
  callButton.setAttribute("aria-label", `Call ${contactNumber} to order the ${name}`);

  orderButton.addEventListener("click", () => {
    const selectedTab = document.querySelector('.ripeness-tab[aria-selected="true"]');

    if (!(selectedTab instanceof HTMLButtonElement) || !selectedTab.dataset.ripeness) {
      throw new Error("Choose a mango ripeness option before ordering.");
    }

    summaryProduct.textContent = name;
    summaryDetails.textContent = `${weight} · ₹${price} · ${selectedTab.dataset.ripeness} · ${city}`;
    summaryCall.href = `tel:${contactNumber}`;
    orderSummary.hidden = false;
    orderSummary.scrollIntoView({ behavior: "smooth", block: "center" });
    summaryCall.focus({ preventScroll: true });
  });
});
