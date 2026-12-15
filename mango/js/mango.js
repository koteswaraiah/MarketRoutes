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
const ripenessOptions = document.querySelectorAll('input[name="ripeness"]');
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
  ripenessOptions.length !== 4 ||
  Array.from(ripenessOptions).some((option) => !(option instanceof HTMLInputElement))
) {
  throw new Error("The mango page is missing its product or order summary elements.");
}

const updateProductsForRipeness = () => {
  const selectedRipeness = document.querySelector('input[name="ripeness"]:checked');

  if (!(selectedRipeness instanceof HTMLInputElement)) {
    throw new Error("Choose a mango ripeness option.");
  }

  const showFamilyAndPremium =
    selectedRipeness.value === "Semi-Ripened" ||
    selectedRipeness.value === "Half Semi-Ripened, Half Fully Ripened";

  productCards.forEach((card) => {
    card.hidden = showFamilyAndPremium && card.dataset.name === "Value Box";
  });
  productGrid.classList.toggle("product-grid--two", showFamilyAndPremium);
};

ripenessOptions.forEach((option) => {
  option.addEventListener("change", updateProductsForRipeness);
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
    const selectedRipeness = document.querySelector('input[name="ripeness"]:checked');

    if (!(selectedRipeness instanceof HTMLInputElement)) {
      throw new Error("Choose a mango ripeness option before ordering.");
    }

    summaryProduct.textContent = name;
    summaryDetails.textContent = `${weight} · ₹${price} · ${selectedRipeness.value} · ${city}`;
    summaryCall.href = `tel:${contactNumber}`;
    orderSummary.hidden = false;
    orderSummary.scrollIntoView({ behavior: "smooth", block: "center" });
    summaryCall.focus({ preventScroll: true });
  });
});
