(function () {
  "use strict";

  /* Find Jobs page ko initialize karta hai. */
  function initFindJobsPage() {
    const page = document.querySelector(".find-jobs-page");

    if (!page || page.dataset.initialized === "true") {
      return;
    }

    page.dataset.initialized = "true";

    setupScrollReveal(page);
    setupSmoothScroll(page);
    setupJourneyCards(page);
    setupExternalLinks(page);
  }

  /* Scroll par sections ko smoothly reveal karta hai. */
  function setupScrollReveal(container) {
    const revealElements = container.querySelectorAll(
      [
        ".find-jobs-hero-content",
        ".find-jobs-section-heading",
        ".find-jobs-opportunity-panel",
        ".find-jobs-journey-intro",
        ".find-jobs-journey-step",
        ".find-jobs-journey-note",
        ".find-jobs-final-content",
      ].join(", "),
    );

    if (!revealElements.length) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    /* Animation support na ho toh content hidden nahi rahega. */
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });

      return;
    }

    /* Reveal class aur journey cards ke stagger delays set karta hai. */
    revealElements.forEach(function (element, index) {
      element.classList.add("find-jobs-reveal");

      if (element.classList.contains("find-jobs-journey-step")) {
        const journeyIndex = Array.from(
          container.querySelectorAll(".find-jobs-journey-step"),
        ).indexOf(element);

        element.style.setProperty(
          "--journey-delay",
          Math.min(journeyIndex * 100, 300) + "ms",
        );
      }
    });

    const observer = new IntersectionObserver(
      function (entries, currentObserver) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      },
    );

    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* Page ke internal links par smooth scrolling enable karta hai. */
  function setupSmoothScroll(container) {
    const anchorLinks = container.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") {
          return;
        }

        let target;

        try {
          target = document.querySelector(targetId);
        } catch (error) {
          return;
        }

        if (!target) {
          return;
        }

        event.preventDefault();

        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });

        /* URL ko target section ke saath update karta hai. */
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", targetId);
        }
      });
    });
  }

  /* Journey cards par hover aur keyboard focus state handle karta hai. */
  function setupJourneyCards(container) {
    const cards = container.querySelectorAll(".find-jobs-journey-card");

    cards.forEach(function (card) {
      card.addEventListener("mouseenter", function () {
        card.classList.add("is-active");
      });

      card.addEventListener("mouseleave", function () {
        card.classList.remove("is-active");
      });

      card.addEventListener("focusin", function () {
        card.classList.add("is-active");
      });

      card.addEventListener("focusout", function (event) {
        if (!card.contains(event.relatedTarget)) {
          card.classList.remove("is-active");
        }
      });
    });
  }

  /* Careers portal links ko secure external links banata hai. */
  function setupExternalLinks(container) {
    const externalLinks = container.querySelectorAll(
      'a[href^="https://careers.adityabirla.com/chemicals"]',
    );

    externalLinks.forEach(function (link) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });
  }

  /* Script DOM ready hone ke baad run hota hai. */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFindJobsPage, {
      once: true,
    });
  } else {
    initFindJobsPage();
  }
})();
