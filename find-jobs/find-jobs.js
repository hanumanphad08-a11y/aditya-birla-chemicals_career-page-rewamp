(function () {
  "use strict";

  /* Find Jobs page initialize karta hai. */
  function initFindJobsPage() {
    const page = document.querySelector(".find-jobs-page");

    if (!page || page.dataset.initialized === "true") {
      return;
    }

    page.dataset.initialized = "true";

    setupScrollReveal(page);
    setupSmoothScroll(page);
    setupJourneySlider(page);
    setupExternalLinks(page);
  }

  /* Scroll par content reveal karta hai. */
  function setupScrollReveal(container) {
    const revealElements = container.querySelectorAll(
      [
        ".find-jobs-hero-content",
        ".find-jobs-section-heading",
        ".find-jobs-opportunity-panel",
        ".find-jobs-journey-intro",
        ".find-jobs-journey-slide",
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

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });

      return;
    }

    revealElements.forEach(function (element) {
      element.classList.add("find-jobs-reveal");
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

  /* Internal page links par smooth scrolling. */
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

        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", targetId);
        }
      });
    });
  }

  /* Candidate journey slider. */
  function setupJourneySlider(container) {
    const slider = container.querySelector("[data-journey-slider]");

    if (!slider) {
      return;
    }

    const track = slider.querySelector(".find-jobs-journey-track");

    const slides = Array.from(
      slider.querySelectorAll(".find-jobs-journey-slide"),
    );

    const dots = Array.from(slider.querySelectorAll("[data-journey-dot]"));

    const previousButton = slider.querySelector("[data-journey-prev]");
    const nextButton = slider.querySelector("[data-journey-next]");
    const counter = slider.querySelector(".find-jobs-journey-counter");
    const viewport = slider.querySelector(".find-jobs-journey-viewport");

    if (!track || !slides.length) {
      return;
    }

    let currentIndex = 0;
    let touchStartX = 0;
    let touchStartY = 0;

    const totalSlides = slides.length;
    const minimumSwipeDistance = 45;

    /* Active slide aur navigation update karta hai. */
    function showSlide(index) {
      currentIndex = (index + totalSlides) % totalSlides;

      track.style.transform = "translate3d(-" + currentIndex * 100 + "%, 0, 0)";

      slides.forEach(function (slide, slideIndex) {
        const isActive = slideIndex === currentIndex;

        slide.classList.toggle("is-active", isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
      });

      dots.forEach(function (dot, dotIndex) {
        const isActive = dotIndex === currentIndex;

        dot.classList.toggle("is-active", isActive);

        if (isActive) {
          dot.setAttribute("aria-current", "step");
        } else {
          dot.removeAttribute("aria-current");
        }
      });

      if (counter) {
        counter.textContent =
          String(currentIndex + 1).padStart(2, "0") +
          " / " +
          String(totalSlides).padStart(2, "0");
      }
    }

    /* Previous aur next slide controls. */
    function showPreviousSlide() {
      showSlide(currentIndex - 1);
    }

    function showNextSlide() {
      showSlide(currentIndex + 1);
    }

    if (previousButton) {
      previousButton.addEventListener("click", showPreviousSlide);
    }

    if (nextButton) {
      nextButton.addEventListener("click", showNextSlide);
    }

    /* Navigation dots. */
    dots.forEach(function (dot, index) {
      dot.addEventListener("click", function () {
        showSlide(index);
      });
    });

    /* Touch swipe navigation. */
    if (viewport) {
      viewport.addEventListener(
        "touchstart",
        function (event) {
          if (!event.changedTouches.length) {
            return;
          }

          touchStartX = event.changedTouches[0].screenX;
          touchStartY = event.changedTouches[0].screenY;
        },
        { passive: true },
      );

      viewport.addEventListener(
        "touchend",
        function (event) {
          if (!event.changedTouches.length) {
            return;
          }

          const touchEndX = event.changedTouches[0].screenX;
          const touchEndY = event.changedTouches[0].screenY;

          const swipeDistanceX = touchEndX - touchStartX;
          const swipeDistanceY = touchEndY - touchStartY;

          /* Vertical page scrolling ko disturb nahi karta. */
          if (
            Math.abs(swipeDistanceX) < minimumSwipeDistance ||
            Math.abs(swipeDistanceX) < Math.abs(swipeDistanceY)
          ) {
            return;
          }

          if (swipeDistanceX < 0) {
            showNextSlide();
          } else {
            showPreviousSlide();
          }
        },
        { passive: true },
      );
    }

    /* Keyboard arrow navigation. */
    slider.addEventListener("keydown", function (event) {
      const target = event.target;

      if (
        target &&
        target.matches("button, a, input, textarea, select") &&
        target !== previousButton &&
        target !== nextButton
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPreviousSlide();
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        showNextSlide();
      }
    });

    /* Initial state. */
    showSlide(0);
  }

  /* Careers portal links ko secure new tab mein open karta hai. */
  function setupExternalLinks(container) {
    const externalLinks = container.querySelectorAll(
      'a[href^="https://careers.adityabirla.com/chemicals"]',
    );

    externalLinks.forEach(function (link) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });
  }

  /* DOM ready hone ke baad page initialize hota hai. */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFindJobsPage, {
      once: true,
    });
  } else {
    initFindJobsPage();
  }
})();
