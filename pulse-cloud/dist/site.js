const header = document.querySelector(".header");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const compactNavigation = window.matchMedia("(max-width: 56rem)");
const enquiry = document.querySelector("#enquiry");
const interest = document.querySelector("#interest");
const tabs = [...document.querySelectorAll("[data-tab]")];

header.classList.add("menu-enhanced");
enquiry.hidden = false;
const requestedInterest = new URLSearchParams(window.location.search).get("interest");
if ([...interest.options].some(option => option.value === requestedInterest)) interest.value = requestedInterest;

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") === "false");
});

navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !compactNavigation.matches) return;
  setMenu(false);
  if (event.detail === 0 && link.hash) {
    const section = document.getElementById(link.hash.slice(1));
    const target = section?.querySelector("h2") ?? section;
    if (target) {
      target.tabIndex = -1;
      requestAnimationFrame(() => target.focus({preventScroll: true}));
    }
  }
});

document.addEventListener("click", (event) => {
  if (!header.contains(event.target) && menuButton.getAttribute("aria-expanded") === "true") setMenu(false);
});
compactNavigation.addEventListener("change", () => setMenu(false));

header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

function selectTab(tab) {
  for (const candidate of tabs) {
    const selected = candidate === tab;
    candidate.setAttribute("aria-selected", String(selected));
    candidate.tabIndex = selected ? 0 : -1;
    document.getElementById(candidate.getAttribute("aria-controls")).hidden = !selected;
  }
}

function selectLinkedTab() {
  const linkedTab = tabs.find((tab) => "#" + tab.id === window.location.hash);
  if (linkedTab) selectTab(linkedTab);
}

selectLinkedTab();
window.addEventListener("hashchange", selectLinkedTab);

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const nextIndex = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectTab(tabs[nextIndex]);
    tabs[nextIndex].focus();
  });
}

for (const link of document.querySelectorAll("[data-service]")) {
  link.addEventListener("click", () => {
    const tab = tabs.find((item) => item.dataset.tab === link.dataset.service);
    if (tab) selectTab(tab);
  });
}

for (const link of document.querySelectorAll("[data-interest]")) {
  link.addEventListener("click", () => {
    interest.value = link.dataset.interest;
  });
}

const nameInput = document.querySelector("#name");
nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));
const submitButton = enquiry.querySelector('button[type="submit"]');
const resultMessage = document.querySelector("#enquiry-result");
const followUp = document.querySelector("#enquiry-follow-up");
let lastSubmission;

enquiry.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(enquiry);
  const fullName = data.get("name").trim();
  if (!fullName) {
    nameInput.setCustomValidity("Enter your name.");
    nameInput.reportValidity();
    return;
  }

  const fields = Object.fromEntries(data);
  const key = JSON.stringify(fields);
  submitButton.disabled = true;
  followUp.hidden = true;
  delete resultMessage.dataset.error;
  resultMessage.textContent = "Saving your enquiry…";
  try {
    if (lastSubmission?.key !== key) lastSubmission = {key, id: crypto.randomUUID()};
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({...fields, requestId: lastSubmission.id}),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const problem = await response.json().catch(() => ({}));
      resultMessage.dataset.error = "";
      resultMessage.textContent = problem.error || "We couldn’t save your enquiry. Try again or contact Pulse Cloud directly.";
      return;
    }
    const saved = await response.json();
    if (!saved.saved) throw new Error("No submission confirmation");
  } catch {
    resultMessage.dataset.error = "";
    resultMessage.textContent = "We couldn’t confirm your enquiry. Try again or use the direct contact links.";
    return;
  } finally {
    submitButton.disabled = false;
  }

  const service = data.get("interest");
  const company = data.get("company").trim();
  const details = data.get("message").trim();
  const message = [
    "Hello Pulse Cloud, I’d like to discuss " + service + ".",
    "Name: " + fullName,
    company && "Company: " + company,
    details && "Requirements: " + details,
  ].filter(Boolean).join("\n");

  const url = new URL("https://wa.me/254790213018");
  url.searchParams.set("text", message);
  document.querySelector("#enquiry-whatsapp").href = url.href;
  document.querySelector("#enquiry-email").href = "mailto:info@pulsecloud.co.ke?subject="
    + encodeURIComponent("Pulse Cloud enquiry: " + service) + "&body=" + encodeURIComponent(message);
  resultMessage.textContent = "Your enquiry has been recorded. You can also follow up by WhatsApp or email.";
  followUp.hidden = false;
  enquiry.reset();
  lastSubmission = undefined;
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const target = entry.target;
      if (target.hasAttribute("data-wave")) {
        if (entry.isIntersecting) {
          target.classList.add("is-moving");
          observer.unobserve(target);
        }
        continue;
      }

      if (entry.isIntersecting) {
        target.classList.replace("is-reveal-pending", "is-revealed");
      } else if (entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? window.innerHeight)
        && !target.contains(document.activeElement)) {
        // Once the content is below the viewport again, prepare its next entrance.
        target.classList.remove("is-revealed");
        target.classList.add("is-reveal-pending");
      }
    }
  });

  for (const target of document.querySelectorAll("[data-reveal], [data-wave]")) {
    if (target.hasAttribute("data-reveal") && target.getBoundingClientRect().top >= window.innerHeight) {
      target.classList.add("is-reveal-pending");
    }
    observer.observe(target);
  }

  function showAnchorContent() {
    const anchor = document.getElementById(window.location.hash.slice(1));
    const enclosing = anchor?.closest("[data-reveal]");
    enclosing?.classList.remove("is-reveal-pending");
    for (const target of anchor?.querySelectorAll(".is-reveal-pending") ?? []) {
      target.classList.remove("is-reveal-pending");
    }
  }

  showAnchorContent();
  window.addEventListener("hashchange", showAnchorContent);
  document.addEventListener("focusin", (event) => {
    const reveal = event.target.closest("[data-reveal]");
    if (!reveal) return;
    reveal.classList.remove("is-reveal-pending", "is-revealed");
  });
  document.addEventListener("animationend", (event) => {
    if (event.animationName === "content-reveal") event.target.classList.remove("is-revealed");
  });
}
