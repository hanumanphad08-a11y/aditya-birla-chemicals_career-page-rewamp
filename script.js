/* =========================================================
   ADITYA BIRLA CHEMICALS
   COMMON APPLICATION SCRIPT
   SPA Navigation + Mobile Menu + Shared UI + Chatbot Loader
   ========================================================= */

(() => {
  "use strict";

  /* =====================================================
     01. PAGE CONFIGURATION
     ===================================================== */

  const PAGE_CONFIG = {
    discover: {
      label: "Discover",
      html: "discover/discover.html",
      css: "discover/discover.css",
      js: "discover/discover.js",
    },

    "life-at-abc": {
      label: "Life at ABC",
      html: "life-at-abc/life-at-abc.html",
      css: "life-at-abc/life-at-abc.css",
      js: "life-at-abc/life-at-abc.js",
    },

    inclusion: {
      label: "Inclusion",
      html: "inclusion/inclusion.html",
      css: "inclusion/inclusion.css",
      js: "inclusion/inclusion.js",
    },

    "early-careers": {
      label: "Early Careers",
      html: "early-careers/early-careers.html",
      css: "early-careers/early-careers.css",
      js: "early-careers/early-careers.js",
    },

    "find-jobs": {
      label: "Find Jobs",
      html: "find-jobs/find-jobs.html",
      css: "find-jobs/find-jobs.css",
      js: "find-jobs/find-jobs.js",
    },
  };

  /* =====================================================
     02. DOM REFERENCES
     ===================================================== */

  const pageContent = document.getElementById("page-content");
  const siteHeader = document.getElementById("site-header");

  const menuToggle = document.getElementById("menu-toggle");
  const mobileNavigation = document.getElementById("mobile-navigation");

  /* =====================================================
     03. APPLICATION STATE
     ===================================================== */

  let activePage = null;
  let activePageScript = null;
  let activePageStyle = null;

  let navigationRequestId = 0;
  let lastHandledHistoryHash = window.location.hash;

  let chatbotLoadPromise = null;

  /* =====================================================
     04. COMMON CONSTANTS
     ===================================================== */

  const DEFAULT_PAGE = "discover";

  /* =====================================================
     05. UTILITY FUNCTIONS
     ===================================================== */

  function isValidPage(pageName) {
    return Boolean(
      pageName && Object.prototype.hasOwnProperty.call(PAGE_CONFIG, pageName),
    );
  }

  function getPageFromHash() {
    const hash = window.location.hash.replace(/^#/, "").trim().toLowerCase();

    return isValidPage(hash) ? hash : DEFAULT_PAGE;
  }

  function updateDocumentTitle(pageName) {
    const page = PAGE_CONFIG[pageName];

    if (!page) return;

    document.title = `${page.label} | Careers | Aditya Birla Chemicals`;
  }

  /* =====================================================
     06. PAGE STYLE MANAGEMENT
     ===================================================== */

  function loadPageStyle(pageName) {
    return new Promise((resolve, reject) => {
      const page = PAGE_CONFIG[pageName];

      if (!page || !page.css) {
        resolve(null);
        return;
      }

      const styleLink = document.createElement("link");

      styleLink.rel = "stylesheet";
      styleLink.href = page.css;
      styleLink.dataset.pageStyle = pageName;

      styleLink.onload = () => resolve(styleLink);

      styleLink.onerror = () => {
        styleLink.remove();
        reject(new Error(`Unable to load stylesheet: ${page.css}`));
      };

      document.head.appendChild(styleLink);
    });
  }

  function removeActivePageStyle() {
    if (activePageStyle) {
      activePageStyle.remove();
      activePageStyle = null;
    }
  }

  /* =====================================================
     07. PAGE SCRIPT MANAGEMENT
     ===================================================== */

  function removeActivePageScript() {
    if (activePageScript) {
      activePageScript.remove();
      activePageScript = null;
    }
  }

  function loadPageScript(pageName) {
    return new Promise((resolve, reject) => {
      const page = PAGE_CONFIG[pageName];

      if (!page || !page.js) {
        resolve(null);
        return;
      }

      removeActivePageScript();

      const script = document.createElement("script");

      script.src = page.js;
      script.dataset.pageScript = pageName;

      script.onload = () => {
        activePageScript = script;
        resolve(script);
      };

      script.onerror = () => {
        script.remove();
        reject(new Error(`Unable to load script: ${page.js}`));
      };

      document.body.appendChild(script);
    });
  }

  /* =====================================================
     08. LOADING UI
     ===================================================== */

  function showPageLoader(pageName) {
    if (!pageContent) return;

    const label = PAGE_CONFIG[pageName]?.label || "page";

    pageContent.innerHTML = `
      <div class="page-loading" aria-label="Loading page">
        <div class="page-loading-inner">
          <span
            class="page-loading-spinner"
            aria-hidden="true"
          ></span>

          <span>Loading ${label}...</span>
        </div>
      </div>
    `;
  }

  function showPageError(pageName, error) {
    console.error(`Page loading error for "${pageName}":`, error);

    if (!pageContent) return;

    const label = PAGE_CONFIG[pageName]?.label || "Page";

    pageContent.innerHTML = `
      <section
        style="
          min-height: 60vh;
          display: grid;
          place-items: center;
          padding: 80px 24px;
          background: #ffffff;
        "
      >
        <div
          style="
            width: min(100%, 620px);
            text-align: center;
          "
        >
          <p
            style="
              margin-bottom: 12px;
              color: #049d90;
              font-size: 12px;
              font-weight: 700;
              letter-spacing: 0.12em;
              text-transform: uppercase;
            "
          >
            Careers
          </p>

          <h1
            style="
              margin-bottom: 14px;
              color: #171719;
              font-size: clamp(30px, 5vw, 48px);
              line-height: 1.1;
            "
          >
            ${label} could not be loaded.
          </h1>

          <p
            style="
              margin-bottom: 24px;
              color: #747b79;
              font-size: 14px;
              line-height: 1.8;
            "
          >
            Please check that the page files are
            present in the correct project folder.
          </p>

          <button
            type="button"
            id="page-error-retry"
            style="
              padding: 12px 20px;
              border: 1px solid #049d90;
              border-radius: 5px;
              background: #049d90;
              color: #ffffff;
              font-size: 13px;
              font-weight: 700;
              cursor: pointer;
              transition: background 0.2s ease;
            "
          >
            Try Again
          </button>
        </div>
      </section>
    `;

    const retryButton = document.getElementById("page-error-retry");

    if (retryButton) {
      retryButton.addEventListener("click", () => loadPage(pageName, false), {
        once: true,
      });
    }
  }

  /* =====================================================
     09. PAGE MODULE INITIALIZER
     ===================================================== */

  function initializePageModule(pageName) {
    if (!window.ABCPages || typeof window.ABCPages !== "object") {
      return;
    }

    const pageModule = window.ABCPages[pageName];

    if (pageModule && typeof pageModule.init === "function") {
      try {
        pageModule.init();
      } catch (error) {
        console.error(`Initialization error in ${pageName}:`, error);
      }
    }
  }

  /* =====================================================
     10. SPA PAGE LOADER
     ===================================================== */

  async function loadPage(pageName, updateHistory = true) {
    if (!isValidPage(pageName)) {
      pageName = DEFAULT_PAGE;
    }

    if (!pageContent) {
      console.error("Page content container #page-content was not found.");
      return;
    }

    const requestId = ++navigationRequestId;
    const previousPage = activePage;

    closeMobileMenu();

    activePage = pageName;

    updateDocumentTitle(pageName);
    updateNavigationState(pageName);
    showPageLoader(pageName);

    if (updateHistory) {
      const targetHash = `#${pageName}`;

      if (window.location.hash !== targetHash) {
        window.history.pushState({ page: pageName }, "", targetHash);
      }
    }

    lastHandledHistoryHash = window.location.hash;

    removeActivePageScript();

    try {
      const page = PAGE_CONFIG[pageName];

      const response = await fetch(page.html, {
        cache: "no-cache",
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading ${page.html}`);
      }

      const html = await response.text();

      if (requestId !== navigationRequestId) return;

      pageContent.innerHTML = html.trim();

      // Load the new page stylesheet before removing the previous one.
      const newStyle = await loadPageStyle(pageName);

      if (requestId !== navigationRequestId) {
        if (newStyle) newStyle.remove();
        return;
      }

      removeActivePageStyle();
      activePageStyle = newStyle;

      await new Promise((resolve) => {
        window.requestAnimationFrame(resolve);
      });

      if (requestId !== navigationRequestId) return;

      await loadPageScript(pageName);

      if (requestId !== navigationRequestId) return;

      if (previousPage !== pageName) {
        window.scrollTo({
          top: 0,
          behavior: "auto",
        });
      }

      initializePageModule(pageName);
    } catch (error) {
      if (requestId !== navigationRequestId) return;

      showPageError(pageName, error);
    }
  }

  /* =====================================================
     11. NAVIGATION STATE
     ===================================================== */

  function updateNavigationState(pageName) {
    const navigationLinks = document.querySelectorAll(".page-nav-link");

    navigationLinks.forEach((link) => {
      const isActive = link.dataset.page === pageName;

      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* =====================================================
     12. MOBILE MENU
     ===================================================== */

  function openMobileMenu() {
    if (!menuToggle || !mobileNavigation) return;

    menuToggle.classList.add("is-open");
    mobileNavigation.classList.add("is-open");

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");

    document.body.classList.add("menu-open");
  }

  function closeMobileMenu() {
    if (!menuToggle || !mobileNavigation) return;

    menuToggle.classList.remove("is-open");
    mobileNavigation.classList.remove("is-open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");

    document.body.classList.remove("menu-open");
  }

  function toggleMobileMenu() {
    if (!mobileNavigation) return;

    if (mobileNavigation.classList.contains("is-open")) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }

  /* =====================================================
     13. HEADER SCROLL EFFECT
     ===================================================== */

  function updateHeaderOnScroll() {
    if (!siteHeader) return;

    siteHeader.classList.toggle("is-scrolled", window.scrollY > 20);
  }

  /* =====================================================
     14. MAIN NAVIGATION
     ===================================================== */

  function navigateToPage(pageName) {
    if (!isValidPage(pageName)) {
      pageName = DEFAULT_PAGE;
    }

    const targetHash = `#${pageName}`;

    if (activePage === pageName && window.location.hash === targetHash) {
      closeMobileMenu();
      return;
    }

    loadPage(pageName, true);
  }

  function handleNavigationClick(event) {
    const link = event.target.closest(".page-nav-link");

    if (!link) return;

    const pageName = link.dataset.page;

    if (!isValidPage(pageName)) return;

    event.preventDefault();
    navigateToPage(pageName);
  }

  /* =====================================================
     15. BROWSER BACK / FORWARD
     ===================================================== */

  function handleHistoryNavigation() {
    const currentHash = window.location.hash;

    if (currentHash === lastHandledHistoryHash) return;

    lastHandledHistoryHash = currentHash;

    loadPage(getPageFromHash(), false);
  }

  /* =====================================================
     16. CHATBOT FILE LOADER
     ===================================================== */

  function loadChatbotStylesheet() {
    const existingStyle = document.querySelector(
      "link[data-shared-chatbot-style]",
    );

    if (existingStyle) {
      return Promise.resolve(existingStyle);
    }

    return new Promise((resolve, reject) => {
      const link = document.createElement("link");

      link.rel = "stylesheet";
      link.href = "chatbot/chatbot.css";
      link.dataset.sharedChatbotStyle = "true";

      link.onload = () => resolve(link);

      link.onerror = () => {
        link.remove();
        reject(new Error("Unable to load chatbot/chatbot.css"));
      };

      document.head.appendChild(link);
    });
  }

  function loadChatbotScript() {
    if (window.ABCChatbot) {
      return Promise.resolve(window.ABCChatbot);
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src = "chatbot/chatbot.js";
      script.dataset.sharedChatbotScript = "true";

      script.onload = () => {
        if (window.ABCChatbot) {
          resolve(window.ABCChatbot);
        } else {
          reject(new Error("ABCChatbot was not initialized."));
        }
      };

      script.onerror = () => {
        script.remove();
        reject(new Error("Unable to load chatbot/chatbot.js"));
      };

      document.body.appendChild(script);
    });
  }

  async function loadSharedChatbot() {
    if (chatbotLoadPromise) {
      return chatbotLoadPromise;
    }

    chatbotLoadPromise = (async () => {
      let chatbotRoot = document.getElementById("chatbot-root");

      if (!chatbotRoot) {
        chatbotRoot = document.createElement("div");
        chatbotRoot.id = "chatbot-root";
        document.body.appendChild(chatbotRoot);
      }

      const response = await fetch("chatbot/chatbot.html", {
        cache: "no-cache",
      });

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status} while loading chatbot/chatbot.html`,
        );
      }

      const chatbotHTML = await response.text();

      chatbotRoot.innerHTML = chatbotHTML.trim();

      await loadChatbotStylesheet();

      const chatbot = await loadChatbotScript();

      if (chatbot && typeof chatbot.init === "function") {
        chatbot.init(chatbotRoot);
      }

      return chatbot;
    })().catch((error) => {
      chatbotLoadPromise = null;
      console.error("Chatbot loading error:", error);
      return null;
    });

    return chatbotLoadPromise;
  }

  /* =====================================================
     17. KEYBOARD ACCESSIBILITY
     ===================================================== */

  function handleGlobalKeydown(event) {
    if (event.key === "Escape") {
      closeMobileMenu();

      if (window.ABCChatbot) {
        window.ABCChatbot.close();
      }
    }
  }

  /* =====================================================
     18. WINDOW RESIZE
     ===================================================== */

  function handleWindowResize() {
    if (window.innerWidth > 1100) {
      closeMobileMenu();
    }
  }

  /* =====================================================
     19. EVENT LISTENERS
     ===================================================== */

  function bindEvents() {
    document.addEventListener("click", handleNavigationClick);

    if (menuToggle) {
      menuToggle.addEventListener("click", toggleMobileMenu);
    }

    window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });

    window.addEventListener("popstate", handleHistoryNavigation);
    window.addEventListener("hashchange", handleHistoryNavigation);

    document.addEventListener("keydown", handleGlobalKeydown);

    window.addEventListener("resize", handleWindowResize);
  }

  /* =====================================================
     20. APPLICATION START
     ===================================================== */

  async function init() {
    updateHeaderOnScroll();
    bindEvents();

    // Chatbot loads independently and remains outside page-content.
    loadSharedChatbot();

    const initialPage = getPageFromHash();

    lastHandledHistoryHash = window.location.hash;

    await loadPage(initialPage, false);
  }

  /* =====================================================
     21. PUBLIC APP METHODS
     Chatbot can use these methods for SPA navigation.
     ===================================================== */

  window.ABCApp = {
    navigateToPage,
    isValidPage,
    getCurrentPage: () => activePage,
  };

  /* =====================================================
     22. START
     ===================================================== */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {
      once: true,
    });
  } else {
    init();
  }
})();
