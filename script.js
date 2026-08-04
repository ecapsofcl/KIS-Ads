/* =========================================================================
   CONFIG — the only two blocks you need to edit
   ========================================================================= */

// 1) Google Form wiring — wired to your "KSOS Ads Form".
const GOOGLE_FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLSee-yU_CnBiwTZB4u2QMSMrxLb8GLVnfV0lzBIAghZs0Xt2MQ/formResponse";
const FORM_ENTRIES = {
  name:    "entry.900055850",
  email:   "entry.1167267922",
  phone:   "entry.364600811",
  product: "entry.832665642",
  pack:    "entry.43338151"
};

// 2) Products — prices/URLs match store.caps.in as of Aug 2026.
//    If eCAPS changes pricing, update the "price" and "url" fields here only.
const PRODUCTS = {
  standard: [
    {
      label: "1 Device — 1 Year (Pack of 5 Keys)",
      price: 1250,
      url: "https://store.caps.in/product/kaspersky-standard-south-asia-edition-1-device-1-year-base-retail-pack-of-5keys/"
    }
  ],
  plus: [
    {
      label: "1 Device — 1 Year (Pack of 5 Keys)",
      price: 1717,
      url: "https://store.caps.in/product/kaspersky-plus-south-asia-edition-1-device-1-year-base-retail-pack-of-5keys/"
    },
    {
      label: "1 Device — 3 Year (Pack of 3 Keys)",
      price: 2712,
      url: "https://store.caps.in/product/kaspersky-plus-south-asia-edition-1-device-3-year-base-retail-pack-3keys/"
    }
  ],
  premium: [
    {
      label: "1 Device — 1 Year (Pack of 5 Keys)",
      price: 2109,
      url: "https://store.caps.in/product/kaspersky-premium-south-asia-edition-1-device-1-year-base-retail-pack-of-5keys/"
    },
    {
      label: "1 Device — 3 Year (Pack of 3 Keys)",
      price: 3331,
      url: "https://store.caps.in/product/kaspersky-premium-1-device-3-year-base-retail-pack-pack-of-3/"
    }
  ]
};

const TIER_LABELS = {
  standard: "Kaspersky Standard",
  plus: "Kaspersky Plus",
  premium: "Kaspersky Premium"
};

/* =========================================================================
   PAGE LOGIC — no need to edit below this line
   ========================================================================= */

document.getElementById("year").textContent = new Date().getFullYear();

const tierSelect = document.getElementById("tier");
const skuSelect = document.getElementById("sku");
const pricePreview = document.getElementById("price-preview");
const pricePreviewValue = document.getElementById("price-preview-value");
const form = document.getElementById("plan-form");
const submitBtn = document.getElementById("submit-btn");
const errorBox = document.getElementById("form-error");

function formatRupees(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

// Populate the SKU dropdown whenever a tier is chosen.
tierSelect.addEventListener("change", () => {
  const tier = tierSelect.value;
  const options = PRODUCTS[tier] || [];

  skuSelect.innerHTML = "";
  skuSelect.disabled = options.length === 0;

  if (options.length === 0) {
    skuSelect.appendChild(new Option("Select a plan first", ""));
    pricePreview.hidden = true;
    return;
  }

  skuSelect.appendChild(new Option("Select pack / duration", "", true, true));
  options.forEach((opt, index) => {
    skuSelect.appendChild(
      new Option(`${opt.label} — ${formatRupees(opt.price)}`, String(index))
    );
  });

  pricePreview.hidden = true;
});

skuSelect.addEventListener("change", () => {
  const tier = tierSelect.value;
  const index = skuSelect.value;
  if (tier && index !== "") {
    const product = PRODUCTS[tier][Number(index)];
    pricePreviewValue.textContent = formatRupees(product.price);
    pricePreview.hidden = false;
  } else {
    pricePreview.hidden = true;
  }
});

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = "";
}

// Fire-and-forget submission to Google Forms. Uses no-cors mode, which means
// we can never read a real success/failure status back from Google — so we
// always proceed to redirect the user to checkout regardless of outcome.
// This keeps the buying flow from ever getting stuck on a lead-capture error.
function submitToGoogleForm(data) {
  if (!GOOGLE_FORM_ACTION) return Promise.resolve();

  const body = new URLSearchParams();
  body.append(FORM_ENTRIES.name, data.name);
  body.append(FORM_ENTRIES.email, data.email);
  body.append(FORM_ENTRIES.phone, data.phone);
  body.append(FORM_ENTRIES.product, data.product);
  body.append(FORM_ENTRIES.pack, data.pack);

  return fetch(GOOGLE_FORM_ACTION, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  }).catch(() => {
    // Network/blocked-by-adblock errors are ignored on purpose — see comment above.
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearError();

  const name = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const tier = tierSelect.value;
  const skuIndex = skuSelect.value;

  if (!name || !email || !phone || !tier || skuIndex === "") {
    showError("Please fill in every field and pick a plan before continuing.");
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showError("Please enter a valid email address.");
    return;
  }

  const product = PRODUCTS[tier][Number(skuIndex)];
  if (!product) {
    showError("Please re-select your plan.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Redirecting...";

  await submitToGoogleForm({
    name,
    email,
    phone,
    product: TIER_LABELS[tier],
    pack: `${product.label} — ${formatRupees(product.price)}`
  });

  window.location.href = product.url;
});
