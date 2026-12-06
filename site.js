(function () {
  "use strict";

  function setupNavigation() {
    const header = document.querySelector(".site-header");
    const toggle = header.querySelector(".menu-toggle");
    const nav = header.querySelector(".main-nav");
    const mobile = window.matchMedia("(max-width: 66rem)");

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    }

    header.classList.add("menu-ready");
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    header.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (!header.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    header.addEventListener("focusout", function (event) {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
    });
    mobile.addEventListener("change", function () {
      const focusedLinkWillHide = mobile.matches && nav.contains(document.activeElement);
      setOpen(false);
      if (focusedLinkWillHide) toggle.focus();
    });
  }

  function applyLaunchSettings() {
    const settings = window.UNITED_HANDS_SETTINGS || {};
    const email = String(settings.contactEmail || "").trim();
    const hasEmail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email);
    if (hasEmail) {
      document.querySelectorAll("[data-contact-link]").forEach(function (link) {
        link.href = "mailto:" + encodeURIComponent(email).replace("%40", "@");
        link.textContent = email;
      });
    }
    document.querySelectorAll("[data-provider]").forEach(function (card) {
      const key = card.dataset.provider;
      const domains = key === "goFundMeUrl"
        ? ["gofundme.com", "gofund.me"]
        : ["venmo.com", "venmo.app.link"];
      const link = card.querySelector("[data-give]");
      const value = settings[key] ?? settings.donationUrl ?? link.getAttribute("href");
      let destination = "";
      if (value) {
        try {
          const url = new URL(String(value).trim());
          const validHost = domains.some(function (host) {
            return url.hostname === host || url.hostname.endsWith("." + host);
          });
          if (validHost && url.protocol === "https:" && !url.username && !url.password) {
            destination = url.href;
          }
        } catch {
          // An incomplete address keeps this provider's placeholder visible.
        }
      }
      if (destination) link.href = destination;
      else link.removeAttribute("href");
      link.hidden = !destination;
      card.querySelector("[data-pending]").hidden = Boolean(destination);
    });
    const givingNote = document.querySelector("[data-giving-note]");
    if (givingNote) givingNote.hidden = Boolean(document.querySelector("[data-give][href]"));
  }

  function revealLinkedQuestion() {
    const item = document.getElementById(window.location.hash.slice(1));
    if (item && item.matches("details.faq-item")) item.open = true;
  }

  setupNavigation();
  applyLaunchSettings();
  revealLinkedQuestion();
  window.addEventListener("hashchange", revealLinkedQuestion);
  document.querySelectorAll("[data-year]").forEach(function (year) {
    year.textContent = String(new Date().getFullYear());
  });
}());
