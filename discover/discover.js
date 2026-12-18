(function () {
  "use strict";

  function initDiscoverPage() {
    const discoverPage = document.querySelector(".discover-page");

    if (!discoverPage || discoverPage.dataset.discoverInitialized === "true") {
      return;
    }

    discoverPage.dataset.discoverInitialized = "true";

    setupScrollReveal(discoverPage);
    setupSmoothScroll(discoverPage);
    setupImageFallbacks(discoverPage);
    setupMyVoiceSlider(discoverPage);
  }

  /* Scroll reveal */
  function setupScrollReveal(container) {
    const revealElements = container.querySelectorAll(
      ".discover-drives-heading, " +
        ".discover-drives-content, " +
        ".discover-value-card, " +
        ".evp-opportunities-content, " +
        ".evp-opportunities-visual, " +
        ".my-voice-heading, " +
        ".employee-story-card, " +
        ".discover-social-section .discover-eyebrow, " +
        ".discover-social-section h2, " +
        ".social-proof-card",
    );

    if (!revealElements.length) {
      return;
    }

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });

      return;
    }

    revealElements.forEach(function (element, index) {
      element.classList.add("discover-reveal");

      const delay = Math.min((index % 4) * 80, 240);

      element.style.setProperty("--discover-reveal-delay", delay + "ms");
    });

    const observer = new IntersectionObserver(
      function (entries, observerInstance) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observerInstance.unobserve(entry.target);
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

  /* Smooth section links */

  function setupSmoothScroll(container) {
    const anchorLinks = container.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#" || targetId === "#find-jobs") {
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

        const prefersReducedMotion =
          window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        window.scrollTo({
          top: Math.max(0, targetPosition),
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
    });
  }

  /* Image fallback */

  function setupImageFallbacks(container) {
    const images = container.querySelectorAll("img");

    images.forEach(function (image) {
      function handleImageError() {
        image.classList.add("image-load-error");

        if (image.parentElement) {
          image.parentElement.classList.add("image-fallback-active");
        }
      }

      if (image.complete && image.naturalWidth === 0) {
        handleImageError();
        return;
      }

      image.addEventListener("error", handleImageError, {
        once: true,
      });
    });
  }

  /* My Voice slider */

  function setupMyVoiceSlider(container) {
    const slider = container.querySelector(".my-voice-slider");
    const track = container.querySelector(".my-voice-grid");
    const prevButton = container.querySelector(".my-voice-prev");
    const nextButton = container.querySelector(".my-voice-next");
    const pagination = container.querySelector(".my-voice-pagination");

    if (!slider || !track || !prevButton || !nextButton || !pagination) {
      return;
    }

    const cards = Array.from(track.querySelectorAll(".employee-story-card"));

    if (!cards.length) {
      prevButton.disabled = true;
      nextButton.disabled = true;
      pagination.innerHTML = "";
      return;
    }

    let currentIndex = 0;
    let visibleCards = 1;
    let cardStep = 0;
    let maxIndex = 0;
    let resizeTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function getVisibleCards() {
      const screenWidth = window.innerWidth;

      if (screenWidth <= 700) {
        return 1;
      }

      if (screenWidth <= 1100) {
        return 2;
      }

      return 3;
    }

    function calculateSlider() {
      visibleCards = Math.min(getVisibleCards(), cards.length);

      const trackStyle = window.getComputedStyle(track);

      const gap =
        parseFloat(trackStyle.columnGap) || parseFloat(trackStyle.gap) || 0;

      const cardWidth = cards[0].getBoundingClientRect().width;

      if (!cardWidth) {
        return;
      }

      cardStep = cardWidth + gap;
      maxIndex = Math.max(0, cards.length - visibleCards);

      currentIndex = Math.min(currentIndex, maxIndex);

      createPagination();
      updateSlider();
    }

    function updateSlider() {
      track.style.transform =
        "translate3d(-" + currentIndex * cardStep + "px, 0, 0)";

      prevButton.disabled = currentIndex <= 0;
      nextButton.disabled = currentIndex >= maxIndex;

      prevButton.setAttribute("aria-label", "View previous employee stories");

      nextButton.setAttribute("aria-label", "View next employee stories");

      updatePagination();
    }

    function createPagination() {
      pagination.innerHTML = "";

      for (let i = 0; i <= maxIndex; i++) {
        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "my-voice-dot";

        dot.setAttribute(
          "aria-label",
          "Go to employee stories slide " + (i + 1),
        );

        dot.setAttribute("aria-pressed", "false");

        dot.addEventListener("click", function () {
          goToIndex(i);
        });

        pagination.appendChild(dot);
      }
    }

    function updatePagination() {
      const dots = pagination.querySelectorAll(".my-voice-dot");

      dots.forEach(function (dot, index) {
        const isActive = index === currentIndex;

        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-pressed", String(isActive));
      });
    }

    function goToNext() {
      if (currentIndex < maxIndex) {
        currentIndex++;
        updateSlider();
      }
    }

    function goToPrevious() {
      if (currentIndex > 0) {
        currentIndex--;
        updateSlider();
      }
    }

    function goToIndex(index) {
      currentIndex = Math.max(0, Math.min(index, maxIndex));
      updateSlider();
    }

    /* Arrow controls */

    nextButton.addEventListener("click", goToNext);
    prevButton.addEventListener("click", goToPrevious);

    /* Touch swipe */

    slider.addEventListener(
      "touchstart",
      function (event) {
        if (!event.changedTouches.length) {
          return;
        }

        touchStartX = event.changedTouches[0].screenX;
        touchStartY = event.changedTouches[0].screenY;
      },
      {
        passive: true,
      },
    );

    slider.addEventListener(
      "touchend",
      function (event) {
        if (!event.changedTouches.length) {
          return;
        }

        const touchEndX = event.changedTouches[0].screenX;
        const touchEndY = event.changedTouches[0].screenY;

        const swipeDistanceX = touchStartX - touchEndX;
        const swipeDistanceY = touchStartY - touchEndY;

        if (
          Math.abs(swipeDistanceX) < 50 ||
          Math.abs(swipeDistanceX) < Math.abs(swipeDistanceY)
        ) {
          return;
        }

        if (swipeDistanceX > 0) {
          goToNext();
        } else {
          goToPrevious();
        }
      },
      {
        passive: true,
      },
    );

    /* Keyboard controls */

    slider.setAttribute("tabindex", "0");
    slider.setAttribute("role", "region");
    slider.setAttribute("aria-label", "Employee stories slider");

    slider.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrevious();
      }

      if (event.key === "Home") {
        event.preventDefault();
        goToIndex(0);
      }

      if (event.key === "End") {
        event.preventDefault();
        goToIndex(maxIndex);
      }
    });

    /* Recalculate on resize */

    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(function () {
        calculateSlider();
      }, 150);
    });

    /* Recalculate when story images load */

    cards.forEach(function (card) {
      const images = card.querySelectorAll("img");

      images.forEach(function (image) {
        if (!image.complete) {
          image.addEventListener("load", calculateSlider, {
            once: true,
          });
        }
      });
    });

    if (prefersReducedMotion) {
      track.style.transition = "none";
    }

    calculateSlider();
  }

  /* Start the page */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDiscoverPage, {
      once: true,
    });
  } else {
    initDiscoverPage();
  }
})();

// RECOGNITION BANNERS SLIDER

function setupRecognitionSlider() {
  const slider = document.querySelector("[data-recognition-slider]");

  if (!slider || slider.dataset.initialized === "true") return;

  const track = slider.querySelector("[data-recognition-track]");

  if (!track) return;

  const slides = Array.from(track.querySelectorAll(".recognition-slide"));

  const dots = Array.from(slider.querySelectorAll(".recognition-dot"));

  if (slides.length === 0) return;

  slider.dataset.initialized = "true";

  let currentSlide = 0;
  let autoplayInterval = null;
  let startX = 0;
  let currentX = 0;
  let isDragging = false;
  let suppressNextClick = false;

  const autoplayDelay = 3000;
  const swipeThreshold = 50;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  /* Update slide */

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;

    track.style.transform = `translateX(-${currentSlide * 100}%)`;

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === currentSlide;

      dot.classList.toggle("is-active", isActive);

      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  /* Autoplay */

  function stopAutoplay() {
    if (autoplayInterval !== null) {
      clearInterval(autoplayInterval);
      autoplayInterval = null;
    }
  }

  function startAutoplay() {
    stopAutoplay();

    if (prefersReducedMotion.matches || document.hidden || slides.length < 2) {
      return;
    }

    autoplayInterval = setInterval(() => {
      showSlide(currentSlide + 1);
    }, autoplayDelay);
  }

  /* Pagination */

  dots.forEach((dot, index) => {
    dot.addEventListener("click", (event) => {
      event.preventDefault();

      showSlide(index);
      stopAutoplay();
    });
  });

  /* Pause autoplay on interaction */

  slider.addEventListener("click", (event) => {
    if (suppressNextClick) {
      event.preventDefault();
      event.stopPropagation();
      suppressNextClick = false;
      return;
    }

    if (event.target.closest(".recognition-dot")) return;

    stopAutoplay();
  });

  /* Swipe / Drag */

  slider.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (event.target.closest("a, button, input, select, textarea")) return;

    isDragging = true;
    startX = event.clientX;
    currentX = event.clientX;
  });

  slider.addEventListener("pointermove", (event) => {
    if (!isDragging) return;

    currentX = event.clientX;
  });

  function finishSwipe() {
    if (!isDragging) return;

    isDragging = false;

    const difference = currentX - startX;

    if (Math.abs(difference) < swipeThreshold) return;

    showSlide(difference < 0 ? currentSlide + 1 : currentSlide - 1);

    suppressNextClick = true;
    startAutoplay();
  }

  slider.addEventListener("pointerup", finishSwipe);
  slider.addEventListener("pointercancel", finishSwipe);

  /* Page visibility */

  function handleVisibilityChange() {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  }

  document.addEventListener("visibilitychange", handleVisibilityChange);

  /* Reduced motion preference */

  function handleMotionChange() {
    if (prefersReducedMotion.matches) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  }

  if (prefersReducedMotion.addEventListener) {
    prefersReducedMotion.addEventListener("change", handleMotionChange);
  }

  /* Initial setup */

  showSlide(0);
  startAutoplay();
}

/* Initialize */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupRecognitionSlider);
} else {
  setupRecognitionSlider();
}
