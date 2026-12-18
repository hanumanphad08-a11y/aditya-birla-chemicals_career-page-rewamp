(function () {
  "use strict";

  function initLifeAtABCPage() {
    const lifePage = document.querySelector(".life-page");

    if (!lifePage || lifePage.dataset.lifeInitialized === "true") {
      return;
    }

    lifePage.dataset.lifeInitialized = "true";

    setupSmoothScroll(lifePage);
  }

  function setupSmoothScroll(container) {
    const anchorLinks = container.querySelectorAll('a[href^="#"]');

    const reducedMotion = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

    anchorLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") {
          return;
        }

        let targetElement;

        try {
          targetElement = document.querySelector(targetId);
        } catch (error) {
          return;
        }

        if (!targetElement) {
          return;
        }

        event.preventDefault();

        const header = document.querySelector(".site-header");
        const headerHeight = header ? header.getBoundingClientRect().height : 0;

        const targetPosition =
          targetElement.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          20;

        window.scrollTo({
          top: Math.max(0, targetPosition),
          behavior: reducedMotion ? "auto" : "smooth",
        });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLifeAtABCPage, {
      once: true,
    });
  } else {
    initLifeAtABCPage();
  }
})();
