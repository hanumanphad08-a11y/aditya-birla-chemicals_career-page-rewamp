/* =========================================================
   ADITYA BIRLA CHEMICALS
   CHATBOT SCRIPT
   Independent Chatbot UI + Responses + Interactions
   ========================================================= */

(() => {
  "use strict";

  let chatbotRoot = null;
  let chatbotToggle = null;
  let chatbotPanel = null;
  let chatbotClose = null;
  let chatbotMessages = null;
  let chatbotForm = null;
  let chatbotInput = null;

  let isInitialized = false;

  /* =====================================================
     01. EXTERNAL LINKS
     ===================================================== */

  const EXTERNAL_LINKS = {
    home: "https://www.adityabirlachemicals.com/",
    locate: "https://www.adityabirlachemicals.com/locate-us",
    careers: "https://careers.adityabirla.com/chemicals",
  };

  /* =====================================================
     02. CHATBOT RESPONSES
     ===================================================== */

  const CHATBOT_RESPONSES = {
    jobs: {
      message:
        "You can explore current opportunities through the Find Jobs section or apply through the official Aditya Birla Chemicals careers website.",
      linkLabel: "Open Find Jobs",
      action: "find-jobs",
    },

    life: {
      message:
        "Life at ABC is about opportunity, growth, belonging, learning and celebrating achievements together.",
      linkLabel: "Explore Life at ABC",
      action: "life-at-abc",
    },

    inclusion: {
      message:
        "Inclusion is about creating a workplace where different perspectives, backgrounds and experiences are respected and valued.",
      linkLabel: "Explore Inclusion",
      action: "inclusion",
    },

    early: {
      message:
        "Early Careers helps students and young professionals explore opportunities to learn, contribute and build their careers.",
      linkLabel: "Explore Early Careers",
      action: "early-careers",
    },

    values: {
      message:
        "Our key values are Integrity, Seamlessness, Commitment, Passion and Speed.",
      linkLabel: "Discover Our Values",
      action: "discover",
    },

    about: {
      message:
        "Aditya Birla Chemicals is part of the Aditya Birla Group. You can learn more about the company through the official corporate website.",
      linkLabel: "Open Corporate Website",
      url: EXTERNAL_LINKS.home,
    },

    contact: {
      message:
        "You can find official Aditya Birla Chemicals location and contact information on the corporate website.",
      linkLabel: "Contact Us / Locate Us",
      url: EXTERNAL_LINKS.locate,
    },
  };

  /* =====================================================
     03. DOM REFERENCES
     ===================================================== */

  function getElements(root) {
    chatbotRoot = root;

    chatbotToggle = root.querySelector("#chatbot-toggle");
    chatbotPanel = root.querySelector("#chatbot-panel");
    chatbotClose = root.querySelector("#chatbot-close");
    chatbotMessages = root.querySelector("#chatbot-messages");
    chatbotForm = root.querySelector("#chatbot-form");
    chatbotInput = root.querySelector("#chatbot-input");
  }

  /* =====================================================
     04. MESSAGE HELPERS
     ===================================================== */

  function scrollMessagesToBottom() {
    if (!chatbotMessages) return;

    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  function appendBotMessage(message, linkLabel = "", action = "", url = "") {
    if (!chatbotMessages) return;

    const messageElement = document.createElement("div");
    messageElement.className = "chat-message bot-message";

    const textElement = document.createElement("span");
    textElement.textContent = message;

    messageElement.appendChild(textElement);

    if (linkLabel) {
      const link = document.createElement("a");

      link.textContent = linkLabel;
      link.href = url || `#${action}`;

      if (url) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else {
        link.dataset.chatPage = action;
      }

      messageElement.appendChild(link);
    }

    chatbotMessages.appendChild(messageElement);
    scrollMessagesToBottom();
  }

  function appendUserMessage(message) {
    if (!chatbotMessages) return;

    const messageElement = document.createElement("div");

    messageElement.className = "chat-message user-message";
    messageElement.textContent = message;

    chatbotMessages.appendChild(messageElement);
    scrollMessagesToBottom();
  }

  /* =====================================================
     05. CHATBOT ACTIONS
     ===================================================== */

  function handleChatbotAction(action) {
    const response = CHATBOT_RESPONSES[action];

    if (!response) return;

    appendBotMessage(
      response.message,
      response.linkLabel,
      response.action,
      response.url,
    );
  }

  /* =====================================================
     06. USER INTENT DETECTION
     ===================================================== */

  function normalizeUserText(text) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, " ")
      .replace(/\s+/g, " ");
  }

  function getChatbotIntent(text) {
    const normalized = normalizeUserText(text);

    if (!normalized) return "unknown";

    // Contact Us
    if (
      normalized.includes("contact") ||
      normalized.includes("email") ||
      normalized.includes("phone") ||
      normalized.includes("address") ||
      normalized.includes("location") ||
      normalized.includes("locate") ||
      normalized.includes("reach you")
    ) {
      return "contact";
    }

    // Jobs
    if (
      normalized.includes("job") ||
      normalized.includes("vacancy") ||
      normalized.includes("vacancies") ||
      normalized.includes("opening") ||
      normalized.includes("openings") ||
      normalized.includes("work") ||
      normalized.includes("career opportunity")
    ) {
      return "jobs";
    }

    // Life at ABC
    if (
      normalized.includes("life at abc") ||
      normalized.includes("culture") ||
      normalized.includes("work culture") ||
      normalized.includes("employee life") ||
      normalized.includes("workplace")
    ) {
      return "life";
    }

    // Inclusion
    if (
      normalized.includes("inclusion") ||
      normalized.includes("diversity") ||
      normalized.includes("belonging") ||
      normalized.includes("inclusive")
    ) {
      return "inclusion";
    }

    // Early Careers
    if (
      normalized.includes("early career") ||
      normalized.includes("fresher") ||
      normalized.includes("freshers") ||
      normalized.includes("internship") ||
      normalized.includes("student") ||
      normalized.includes("graduate")
    ) {
      return "early";
    }

    // Values
    if (
      normalized.includes("value") ||
      normalized.includes("integrity") ||
      normalized.includes("seamlessness") ||
      normalized.includes("commitment") ||
      normalized.includes("passion") ||
      normalized.includes("speed")
    ) {
      return "values";
    }

    // About
    if (
      normalized.includes("about abc") ||
      normalized.includes("about company") ||
      normalized.includes("about aditya") ||
      normalized.includes("aditya birla") ||
      normalized.includes("company")
    ) {
      return "about";
    }

    return "unknown";
  }

  /* =====================================================
     07. FORM SUBMISSION
     ===================================================== */

  function handleChatbotSubmit(event) {
    event.preventDefault();

    if (!chatbotInput) return;

    const text = chatbotInput.value.trim();

    if (!text) return;

    appendUserMessage(text);

    chatbotInput.value = "";

    const intent = getChatbotIntent(text);

    if (intent === "unknown") {
      window.setTimeout(() => {
        appendBotMessage(
          "I can help with Jobs, Life at ABC, Inclusion, Early Careers, Values, Contact Us and information about Aditya Birla Chemicals. Please choose one of these topics.",
        );
      }, 250);

      return;
    }

    window.setTimeout(() => {
      handleChatbotAction(intent);
    }, 250);
  }

  /* =====================================================
     08. OPEN / CLOSE CHATBOT
     ===================================================== */

  function openChatbot() {
    if (!chatbotToggle || !chatbotPanel) return;

    chatbotPanel.classList.add("is-open");

    chatbotToggle.setAttribute("aria-expanded", "true");
    chatbotPanel.setAttribute("aria-hidden", "false");

    window.setTimeout(() => {
      if (chatbotInput) chatbotInput.focus();
    }, 200);
  }

  function closeChatbot() {
    if (!chatbotToggle || !chatbotPanel) return;

    chatbotPanel.classList.remove("is-open");

    chatbotToggle.setAttribute("aria-expanded", "false");
    chatbotPanel.setAttribute("aria-hidden", "true");
  }

  function toggleChatbot() {
    if (!chatbotPanel) return;

    if (chatbotPanel.classList.contains("is-open")) {
      closeChatbot();
    } else {
      openChatbot();
    }
  }

  /* =====================================================
     09. INTERNAL PAGE NAVIGATION
     ===================================================== */

  function handleChatbotPageLink(event) {
    const link = event.target.closest("[data-chat-page]");

    if (!link || !chatbotRoot.contains(link)) return;

    event.preventDefault();

    const pageName = link.dataset.chatPage;

    closeChatbot();

    if (
      window.ABCApp &&
      typeof window.ABCApp.navigateToPage === "function" &&
      window.ABCApp.isValidPage(pageName)
    ) {
      window.ABCApp.navigateToPage(pageName);
    } else {
      window.location.hash = pageName;
    }
  }

  /* =====================================================
     10. QUICK ACTION BUTTONS
     ===================================================== */

  function handleQuickAction(event) {
    const button = event.target.closest("[data-action]");

    if (!button || !chatbotRoot.contains(button)) return;

    const action = button.dataset.action;

    if (!Object.prototype.hasOwnProperty.call(CHATBOT_RESPONSES, action)) {
      return;
    }

    handleChatbotAction(action);
  }

  /* =====================================================
     11. OUTSIDE CLICK
     ===================================================== */

  function handleDocumentClick(event) {
    if (!chatbotPanel || !chatbotToggle) return;

    if (!chatbotPanel.classList.contains("is-open")) return;

    const clickedInsidePanel = chatbotPanel.contains(event.target);
    const clickedToggle = chatbotToggle.contains(event.target);

    if (!clickedInsidePanel && !clickedToggle) {
      closeChatbot();
    }
  }

  /* =====================================================
     12. EVENT LISTENERS
     ===================================================== */

  function bindEvents() {
    if (!chatbotToggle || !chatbotPanel) {
      console.error("Chatbot markup is missing required elements.");
      return;
    }

    chatbotToggle.addEventListener("click", toggleChatbot);

    if (chatbotClose) {
      chatbotClose.addEventListener("click", closeChatbot);
    }

    if (chatbotForm) {
      chatbotForm.addEventListener("submit", handleChatbotSubmit);
    }

    chatbotRoot.addEventListener("click", (event) => {
      handleChatbotPageLink(event);
      handleQuickAction(event);
    });

    document.addEventListener("click", handleDocumentClick);
  }

  /* =====================================================
     13. INITIALIZATION
     ===================================================== */

  function init(root) {
    if (isInitialized) return;

    if (!root) {
      console.error("Chatbot root element was not provided.");
      return;
    }

    getElements(root);

    if (!chatbotToggle || !chatbotPanel) {
      console.error(
        "Chatbot toggle or panel was not found. Check chatbot.html IDs.",
      );
      return;
    }

    bindEvents();

    chatbotPanel.setAttribute("aria-hidden", "true");
    chatbotToggle.setAttribute("aria-expanded", "false");

    isInitialized = true;
  }

  /* =====================================================
     14. PUBLIC CHATBOT METHODS
     ===================================================== */

  window.ABCChatbot = {
    init,
    open: openChatbot,
    close: closeChatbot,
    toggle: toggleChatbot,
  };
})();
