(function () {
  "use strict";

  // INITIALIZE INCLUSION PAGE

  function initInclusionPage() {
    const inclusionPage = document.querySelector(".inclusion-page");

    if (
      !inclusionPage ||
      inclusionPage.dataset.inclusionInitialized === "true"
    ) {
      return;
    }

    inclusionPage.dataset.inclusionInitialized = "true";

    setupSmoothScroll(inclusionPage);
    setupImageFallbacks(inclusionPage);

    // Initialize Women at ABC slider.
    setupTestimonialSlider(inclusionPage, {
      sliderSelector: ".inclusion-women-slider",
      viewportSelector: ".inclusion-women-slider-viewport",
      trackSelector: ".inclusion-women-slider-track",
      cardSelector: ".inclusion-testimonial-card",
      sliderName: "Women at ABC",
    });

    // Initialize Journeys of Pride slider.
    setupTestimonialSlider(inclusionPage, {
      sliderSelector: ".inclusion-pride-slider",
      viewportSelector: ".inclusion-pride-slider-viewport",
      trackSelector: ".inclusion-pride-slider-track",
      cardSelector: ".inclusion-pride-card",
      sliderName: "Journeys of Pride",
    });

    // Initialize Women at ABC full story popup.
    setupWomenStoryModal(inclusionPage);

    // Initialize Journeys of Pride full story popup.
    setupPrideStoryModal(inclusionPage);
  }

  // REDUCED MOTION

  function prefersReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  // HERO - INTERNAL PAGE SMOOTH SCROLL

  function setupSmoothScroll(container) {
    const anchorLinks = container.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const href = link.getAttribute("href");
        const dataTarget = link.getAttribute("data-scroll-target");

        // Ignore empty anchors and links handled by main navigation.
        if (!href || href === "#" || href === "#find-jobs") {
          return;
        }

        let targetElement = null;

        // Prefer the explicitly provided data-scroll-target.
        if (dataTarget) {
          targetElement = document.getElementById(dataTarget);
        }

        // Otherwise, resolve the element from the href.
        if (!targetElement) {
          const targetId = href.substring(1);

          if (targetId) {
            targetElement = document.getElementById(targetId);
          }
        }

        // Keep normal browser behaviour if no target exists.
        if (!targetElement) {
          return;
        }

        event.preventDefault();

        // Account for the site's fixed or sticky header.
        const header = document.querySelector(".site-header");
        const headerHeight = header ? header.offsetHeight : 0;

        const targetPosition =
          targetElement.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          20;

        window.scrollTo({
          top: Math.max(0, targetPosition),
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
      });
    });
  }

  // IMAGE LOAD FALLBACKS

  function setupImageFallbacks(container) {
    const images = container.querySelectorAll("img");

    images.forEach(function (image) {
      function handleImageError() {
        image.classList.add("image-load-error");

        const parent = image.parentElement;

        if (parent) {
          parent.classList.add("image-fallback-active");
        }
      }

      image.addEventListener("error", handleImageError, {
        once: true,
      });

      // Handle images that failed before this script was initialized.
      if (image.complete && image.naturalWidth === 0) {
        handleImageError();
      }
    });
  }

  // Women at ABC and Journeys of Pride Slider Control.

  function setupTestimonialSlider(container, settings) {
    const slider = container.querySelector(settings.sliderSelector);

    if (!slider) {
      return;
    }

    const viewport = slider.querySelector(settings.viewportSelector);
    const track = slider.querySelector(settings.trackSelector);

    if (!viewport || !track) {
      return;
    }

    const cards = Array.from(track.querySelectorAll(settings.cardSelector));

    // Find controls inside this slider only.
    const previousButton = slider.querySelector("[data-slider-prev]");
    const nextButton = slider.querySelector("[data-slider-next]");

    const pagination = slider.querySelector(".inclusion-slider-pagination");

    const dots = pagination
      ? Array.from(pagination.querySelectorAll("[data-slide-to]"))
      : [];

    if (!cards.length) {
      if (previousButton) previousButton.disabled = true;
      if (nextButton) nextButton.disabled = true;
      return;
    }

    let currentIndex = 0;
    let visibleCards = getVisibleCardCount();
    let resizeTimer = null;

    /*RESPONSIVE CARD COUNT
    Desktop: 3 cards
    Tablet:  2 cards
    Mobile:  1 card*/

    function getVisibleCardCount() {
      if (window.innerWidth <= 600) {
        return 1;
      }

      if (window.innerWidth <= 1100) {
        return 2;
      }

      return 3;
    }

    function getMaximumIndex() {
      return Math.max(0, cards.length - visibleCards);
    }

    function getTrackGap() {
      const styles = window.getComputedStyle(track);

      return parseFloat(styles.columnGap) || parseFloat(styles.gap) || 0;
    }

    function updateSlider() {
      const viewportWidth = viewport.clientWidth;

      if (!viewportWidth) {
        return;
      }

      const maximumIndex = getMaximumIndex();

      // Keep the current index within valid limits.
      currentIndex = Math.max(0, Math.min(currentIndex, maximumIndex));

      const gap = getTrackGap();

      const cardWidth =
        (viewportWidth - gap * (visibleCards - 1)) / visibleCards;

      // Use a horizontal flex track for consistent sliding.
      track.style.display = "flex";
      track.style.flexWrap = "nowrap";
      track.style.gap = gap + "px";

      cards.forEach(function (card, index) {
        card.style.flex = "0 0 " + cardWidth + "px";
        card.style.minWidth = "0";

        const isVisible =
          index >= currentIndex && index < currentIndex + visibleCards;

        card.setAttribute("aria-hidden", isVisible ? "false" : "true");

        // Prevent keyboard focus on cards outside the viewport.
        card.inert = !isVisible;
      });

      // Move the track by one card position at a time.
      const moveDistance = currentIndex * (cardWidth + gap);

      track.style.transform = "translate3d(-" + moveDistance + "px, 0, 0)";

      /* Update previous and next arrow states. */

      if (previousButton) {
        previousButton.disabled = currentIndex === 0;

        previousButton.setAttribute(
          "aria-disabled",
          String(previousButton.disabled),
        );
      }

      if (nextButton) {
        nextButton.disabled = currentIndex >= maximumIndex;

        nextButton.setAttribute("aria-disabled", String(nextButton.disabled));
      }

      /* Update pagination dots. */

      dots.forEach(function (dot, index) {
        const isActive = index === currentIndex;
        const isValid = index <= maximumIndex;

        // Hide dots that would point beyond the final valid position.
        dot.hidden = !isValid;

        dot.classList.toggle("is-active", isActive);

        if (isActive) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }

        dot.setAttribute("aria-disabled", String(!isValid));
      });
    }

    // MOVE SLIDER

    function moveSlider(direction) {
      const nextIndex = currentIndex + direction;
      const maximumIndex = getMaximumIndex();

      if (nextIndex < 0 || nextIndex > maximumIndex) {
        return;
      }

      currentIndex = nextIndex;
      updateSlider();
    }

    function goToSlide(index) {
      const maximumIndex = getMaximumIndex();

      if (!Number.isInteger(index) || index < 0 || index > maximumIndex) {
        return;
      }

      currentIndex = index;
      updateSlider();
    }

    if (previousButton) {
      previousButton.addEventListener("click", function () {
        moveSlider(-1);
      });
    }

    if (nextButton) {
      nextButton.addEventListener("click", function () {
        moveSlider(1);
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        const slideIndex = Number(dot.getAttribute("data-slide-to"));

        goToSlide(slideIndex);
      });
    });

    function handleResize() {
      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(function () {
        const newVisibleCards = getVisibleCardCount();

        if (newVisibleCards !== visibleCards) {
          visibleCards = newVisibleCards;
        }

        updateSlider();
      }, 120);
    }

    window.addEventListener("resize", handleResize);

    let resizeObserver = null;

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(function () {
        updateSlider();
      });

      resizeObserver.observe(viewport);
    }

    updateSlider();

    if (resizeObserver) {
      slider._inclusionResizeObserver = resizeObserver;
    }
  }

  //  WOMEN AT ABC - FULL STORY MODAL

  function setupWomenStoryModal(container) {
    const womenSlider = container.querySelector(".inclusion-women-slider");

    const modal = container.querySelector("#inclusion-women-story-modal");

    const modalImage = container.querySelector("#inclusion-women-modal-image");

    const modalName = container.querySelector("#inclusion-women-modal-name");

    const modalQuote = container.querySelector("#inclusion-women-modal-quote");

    if (!womenSlider || !modal || !modalImage || !modalName || !modalQuote) {
      return;
    }

    const closeButtons = modal.querySelectorAll("[data-close-story]");

    const closeButton = modal.querySelector(".inclusion-story-modal-close");

    let activeTrigger = null;
    let previousBodyOverflow = "";

    // GET FOCUSABLE ELEMENTS

    function getFocusableElements() {
      return Array.from(
        modal.querySelectorAll(
          "a[href], button:not([disabled]), input:not([disabled]), " +
            "select:not([disabled]), textarea:not([disabled]), " +
            '[tabindex]:not([tabindex="-1"])',
        ),
      ).filter(function (element) {
        return (
          !element.hidden && element.getAttribute("aria-hidden") !== "true"
        );
      });
    }

    // OPEN STORY MODAL

    function openStoryModal(trigger) {
      const card = trigger.closest(".inclusion-testimonial-card");

      if (!card) {
        return;
      }

      const employeeImage = card.querySelector(
        ".inclusion-testimonial-image img",
      );

      const employeeName = card.querySelector(
        ".inclusion-testimonial-author h3",
      );

      const employeeQuote = card.querySelector(".inclusion-testimonial-quote");

      if (!employeeImage || !employeeName || !employeeQuote) {
        return;
      }

      const imageSource =
        employeeImage.currentSrc || employeeImage.getAttribute("src");

      if (!imageSource) {
        return;
      }

      // Store the button that opened the modal.
      activeTrigger = trigger;

      // Populate the modal with the selected employee's details.
      modalImage.src = imageSource;
      modalImage.alt = employeeImage.alt || employeeName.textContent.trim();

      modalName.textContent = employeeName.textContent.trim();

      // Preserve the original testimonial content.
      modalQuote.replaceChildren(
        ...Array.from(employeeQuote.childNodes).map(function (node) {
          return node.cloneNode(true);
        }),
      );

      // Prevent background page scrolling.
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      // Show the modal.
      modal.hidden = false;
      modal.setAttribute("aria-hidden", "false");

      // Move keyboard focus to the close button.
      if (closeButton) {
        closeButton.focus();
      }
    }

    //  CLOSE STORY MODAL

    function closeStoryModal() {
      if (modal.hidden) {
        return;
      }

      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");

      // Restore the previous page scrolling behaviour.
      document.body.style.overflow = previousBodyOverflow;

      // Return focus to the button that opened the modal.
      if (activeTrigger && document.contains(activeTrigger)) {
        activeTrigger.focus();
      }

      activeTrigger = null;
    }

    // READ FULL STORY BUTTON EVENT
    womenSlider.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-read-story]");

      if (!trigger || !womenSlider.contains(trigger)) {
        return;
      }

      event.preventDefault();

      openStoryModal(trigger);
    });

    // CLOSE BUTTON AND OVERLAY EVENTS

    closeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        closeStoryModal();
      });
    });

    modal.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeStoryModal();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements = getFocusableElements();

      if (!focusableElements.length) {
        event.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    });
  }

  // JOURNEYS OF PRIDE - FULL STORY MODAL

  function setupPrideStoryModal(container) {
    const prideSlider = container.querySelector(".inclusion-pride-slider");

    const modal = container.querySelector("#inclusion-pride-story-modal");

    const modalImage = container.querySelector("#inclusion-pride-modal-image");

    const modalName = container.querySelector("#inclusion-pride-modal-name");

    const modalQuote = container.querySelector("#inclusion-pride-modal-quote");

    if (!prideSlider || !modal || !modalImage || !modalName || !modalQuote) {
      return;
    }

    const closeButtons = modal.querySelectorAll("[data-close-pride-story]");

    const closeButton = modal.querySelector(".inclusion-story-modal-close");

    let activeTrigger = null;
    let previousBodyOverflow = "";

    function getFocusableElements() {
      return Array.from(
        modal.querySelectorAll(
          "a[href], button:not([disabled]), input:not([disabled]), " +
            "select:not([disabled]), textarea:not([disabled]), " +
            '[tabindex]:not([tabindex="-1"])',
        ),
      ).filter(function (element) {
        return (
          !element.hidden && element.getAttribute("aria-hidden") !== "true"
        );
      });
    }

    function openPrideStoryModal(trigger) {
      const card = trigger.closest(".inclusion-pride-card");

      if (!card) {
        return;
      }

      const employeeImage = card.querySelector(".inclusion-pride-image img");

      const employeeName = card.querySelector(".inclusion-pride-author h3");

      const employeeQuote = card.querySelector(".inclusion-pride-quote");

      if (!employeeImage || !employeeName || !employeeQuote) {
        return;
      }

      const imageSource =
        employeeImage.currentSrc || employeeImage.getAttribute("src");

      if (!imageSource) {
        return;
      }

      // Store the button that opened the modal.
      activeTrigger = trigger;

      // Populate the modal with the selected employee's details.
      modalImage.src = imageSource;
      modalImage.alt = employeeImage.alt || employeeName.textContent.trim();

      modalName.textContent = employeeName.textContent.trim();

      // Preserve the original testimonial text and its BR line breaks.
      modalQuote.replaceChildren(
        ...Array.from(employeeQuote.childNodes).map(function (node) {
          return node.cloneNode(true);
        }),
      );

      // Prevent background page scrolling.
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      // Show the modal.
      modal.hidden = false;
      modal.setAttribute("aria-hidden", "false");

      // Move keyboard focus to the close button.
      if (closeButton) {
        closeButton.focus();
      }
    }

    function closePrideStoryModal() {
      if (modal.hidden) {
        return;
      }

      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");

      // Restore the previous page scrolling behaviour.
      document.body.style.overflow = previousBodyOverflow;

      // Return focus to the button that opened the modal.
      if (activeTrigger && document.contains(activeTrigger)) {
        activeTrigger.focus();
      }

      activeTrigger = null;
    }

    prideSlider.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-read-pride-story]");

      if (!trigger || !prideSlider.contains(trigger)) {
        return;
      }

      event.preventDefault();

      openPrideStoryModal(trigger);
    });

    closeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        closePrideStoryModal();
      });
    });

    modal.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePrideStoryModal();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements = getFocusableElements();

      if (!focusableElements.length) {
        event.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInclusionPage, {
      once: true,
    });
  } else {
    initInclusionPage();
  }
})();
