/**
 * Mr Accomplishment Tech — Alieu W. Seekey Portfolio Interactions
 * Attaches all event listeners unobtrusively with zero inline handlers
 * and renders all dynamic feedback safely via textContent.
 */
(function () {
  "use strict";

  var RECIPIENT_EMAIL = "alieuseekey578@gmail.com";
  var COOLDOWN_MS = 30000;
  var lastSubmissionTime = 0;

  function clearChildren(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function initFooterYear(security) {
    var yearEl = document.getElementById("current-year");
    if (yearEl) {
      security.setSafeText(yearEl, String(new Date().getFullYear()));
    }
  }

  function initPortraitFallback() {
    var avatar = document.getElementById("hero-avatar");
    var frame = document.getElementById("portrait-frame");
    var fallback = document.getElementById("portrait-fallback");
    if (!avatar || !frame || !fallback) {
      return;
    }

    function showFallback() {
      frame.classList.add("is-fallback");
      fallback.hidden = false;
    }

    avatar.addEventListener("error", showFallback);
    if (avatar.complete && avatar.naturalWidth === 0) {
      showFallback();
    }
  }

  function initMobileNav() {
    var toggle = document.getElementById("nav-toggle");
    var nav = document.getElementById("primary-nav");
    if (!toggle || !nav) {
      return;
    }

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    nav.addEventListener("click", function (event) {
      if (event.target && event.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        setOpen(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768 && nav.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  function initActiveNavObserver() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll(".primary-nav .nav-link")
    );
    if (!links.length || typeof IntersectionObserver !== "function") {
      return;
    }

    var sectionMap = new Map();
    links.forEach(function (link) {
      var href = link.getAttribute("href");
      if (href && href.charAt(0) === "#") {
        var target = document.getElementById(href.slice(1));
        if (target) {
          sectionMap.set(target, link);
        }
      }
    });

    if (!sectionMap.size) {
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var activeLink = sectionMap.get(entry.target);
            links.forEach(function (link) {
              link.classList.toggle("is-active", link === activeLink);
            });
          }
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0,
      }
    );

    sectionMap.forEach(function (_link, section) {
      observer.observe(section);
    });
  }

  function initCopyButtons(security) {
    var buttons = Array.prototype.slice.call(
      document.querySelectorAll(".copy-btn[data-copy]")
    );
    var heroFeedback = document.getElementById("header-copy-feedback");
    var clearTimer = null;

    function announceCopy(button, label, ok) {
      var original = button.getAttribute("data-original-label") || "Copy";
      button.setAttribute("data-original-label", original);
      security.setSafeText(button, ok ? "Copied" : "Select");

      if (heroFeedback && button.closest(".hero-contact-strip")) {
        security.setSafeText(
          heroFeedback,
          ok
            ? "Copied " + label + " to clipboard."
            : "Clipboard unavailable. Please copy the " + label + " manually."
        );
      }

      if (clearTimer) {
        window.clearTimeout(clearTimer);
      }
      clearTimer = window.setTimeout(function () {
        security.setSafeText(button, original);
        if (heroFeedback) {
          security.setSafeText(heroFeedback, "");
        }
      }, 2200);
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var value = security.sanitizeText(button.getAttribute("data-copy"), {
          maxLength: 120,
        });
        var label = security.sanitizeText(
          button.getAttribute("data-copy-label") || "detail",
          { maxLength: 60 }
        );
        if (!value) {
          return;
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard
            .writeText(value)
            .then(function () {
              announceCopy(button, label, true);
            })
            .catch(function () {
              announceCopy(button, label, false);
            });
        } else {
          announceCopy(button, label, false);
        }
      });
    });
  }

  function initExperienceTimeline(security) {
    var timeline = document.getElementById("experience-timeline");
    var toggleAllBtn = document.getElementById("toggle-all-exp");
    var emptyState = document.getElementById("experience-empty");
    var filterTabs = Array.prototype.slice.call(
      document.querySelectorAll(".filter-tab[data-filter]")
    );

    if (!timeline) {
      return;
    }

    var items = Array.prototype.slice.call(
      timeline.querySelectorAll(".timeline-item")
    );

    function setItemExpanded(item, expanded) {
      var trigger = item.querySelector(".timeline-trigger");
      item.classList.toggle("is-open", expanded);
      if (trigger) {
        trigger.setAttribute("aria-expanded", String(expanded));
      }
    }

    function getVisibleItems() {
      return items.filter(function (item) {
        return !item.hidden;
      });
    }

    function syncToggleAllLabel() {
      if (!toggleAllBtn) {
        return;
      }
      var visible = getVisibleItems();
      var allExpanded =
        visible.length > 0 &&
        visible.every(function (item) {
          return item.classList.contains("is-open");
        });
      toggleAllBtn.setAttribute("aria-expanded", String(allExpanded));
      security.setSafeText(
        toggleAllBtn,
        allExpanded ? "Collapse All" : "Expand All"
      );
      toggleAllBtn.disabled = visible.length === 0;
    }

    items.forEach(function (item) {
      var trigger = item.querySelector(".timeline-trigger");
      if (!trigger) {
        return;
      }
      trigger.addEventListener("click", function () {
        var expanded = item.classList.contains("is-open");
        setItemExpanded(item, !expanded);
        syncToggleAllLabel();
      });
    });

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", function () {
        var visible = getVisibleItems();
        var shouldExpand = !visible.every(function (item) {
          return item.classList.contains("is-open");
        });
        visible.forEach(function (item) {
          setItemExpanded(item, shouldExpand);
        });
        syncToggleAllLabel();
      });
    }

    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var filter = tab.getAttribute("data-filter") || "all";
        filterTabs.forEach(function (btn) {
          var active = btn === tab;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", String(active));
        });

        var shownCount = 0;
        items.forEach(function (item) {
          var categories = (item.getAttribute("data-category") || "")
            .split(/\s+/)
            .filter(Boolean);
          var match = filter === "all" || categories.indexOf(filter) !== -1;
          item.hidden = !match;
          if (match) {
            shownCount += 1;
          }
        });

        if (emptyState) {
          emptyState.hidden = shownCount > 0;
        }
        syncToggleAllLabel();
      });
    });

    syncToggleAllLabel();
  }

  function initContactForm(security) {
    var form = document.getElementById("contact-form");
    var feedback = document.getElementById("form-feedback");
    var messageInput = document.getElementById("contact-message");
    var counter = document.getElementById("message-counter");
    var submitBtn = document.getElementById("contact-submit");

    if (!form || !feedback) {
      return;
    }

    var fieldMap = {
      name: {
        input: document.getElementById("contact-name"),
        error: document.getElementById("error-name"),
      },
      email: {
        input: document.getElementById("contact-email"),
        error: document.getElementById("error-email"),
      },
      subject: {
        input: document.getElementById("contact-subject"),
        error: document.getElementById("error-subject"),
      },
      message: {
        input: messageInput,
        error: document.getElementById("error-message"),
      },
    };

    function updateCounter() {
      if (!messageInput || !counter) {
        return;
      }
      var len = messageInput.value.length;
      security.setSafeText(
        counter,
        String(len) + " / " + String(security.MAX_LENGTHS.message)
      );
    }

    function clearFieldErrors() {
      Object.keys(fieldMap).forEach(function (key) {
        var pair = fieldMap[key];
        if (pair.input) {
          pair.input.setAttribute("aria-invalid", "false");
        }
        if (pair.error) {
          security.setSafeText(pair.error, "");
        }
      });
    }

    function renderFeedback(variant, headingText, bodyText, summaryData) {
      clearChildren(feedback);
      feedback.className = "form-feedback is-" + variant;
      feedback.hidden = false;

      var heading = document.createElement("p");
      heading.className = "feedback-heading";
      security.setSafeText(heading, headingText);
      feedback.appendChild(heading);

      var body = document.createElement("p");
      body.className = "feedback-body";
      security.setSafeText(body, bodyText);
      feedback.appendChild(body);

      if (summaryData) {
        var summary = document.createElement("div");
        summary.className = "feedback-summary";

        var fromLine = document.createElement("p");
        security.setSafeText(
          fromLine,
          "From: " + summaryData.name + " <" + summaryData.email + ">"
        );
        summary.appendChild(fromLine);

        var subjectLine = document.createElement("p");
        security.setSafeText(subjectLine, "Subject: " + summaryData.subject);
        summary.appendChild(subjectLine);

        var previewText =
          summaryData.message.length > 140
            ? summaryData.message.slice(0, 140) + "..."
            : summaryData.message;
        var messageLine = document.createElement("p");
        security.setSafeText(messageLine, "Message preview: " + previewText);
        summary.appendChild(messageLine);

        feedback.appendChild(summary);

        var mailBody =
          "Name: " +
          summaryData.name +
          "\nEmail: " +
          summaryData.email +
          "\n\n" +
          summaryData.message;

        var mailHref = security.buildSafeMailtoUrl(
          RECIPIENT_EMAIL,
          summaryData.subject,
          mailBody
        );

        if (mailHref && security.isSafeHref(mailHref)) {
          var emailAction = document.createElement("a");
          emailAction.className = "btn btn-secondary btn-sm feedback-action";
          emailAction.setAttribute("href", mailHref);
          security.setSafeText(emailAction, "Open in Email App");
          feedback.appendChild(emailAction);
        }
      }
    }

    Object.keys(fieldMap).forEach(function (key) {
      var pair = fieldMap[key];
      if (!pair.input) {
        return;
      }
      pair.input.addEventListener("input", function () {
        pair.input.setAttribute("aria-invalid", "false");
        if (pair.error) {
          security.setSafeText(pair.error, "");
        }
        if (key === "message") {
          updateCounter();
        }
      });
    });

    updateCounter();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFieldErrors();

      var now = Date.now();
      if (now - lastSubmissionTime < COOLDOWN_MS) {
        var remaining = Math.ceil(
          (COOLDOWN_MS - (now - lastSubmissionTime)) / 1000
        );
        renderFeedback(
          "info",
          "Please wait a moment",
          "To prevent duplicate submissions, please wait " +
            String(remaining) +
            " seconds before submitting again.",
          null
        );
        return;
      }

      var rawData = {
        website_url: form.elements.website_url
          ? form.elements.website_url.value
          : "",
        name: fieldMap.name.input ? fieldMap.name.input.value : "",
        email: fieldMap.email.input ? fieldMap.email.input.value : "",
        subject: fieldMap.subject.input ? fieldMap.subject.input.value : "",
        message: fieldMap.message.input ? fieldMap.message.input.value : "",
      };

      var result = security.validateContactForm(rawData);

      // Silently stop automated spam submissions hitting the honeypot field.
      if (result.isSpam) {
        form.reset();
        updateCounter();
        renderFeedback(
          "info",
          "Submission ignored",
          "Your request could not be processed. Please email alieuseekey578@gmail.com directly if you are a human visitor.",
          null
        );
        return;
      }

      if (!result.ok) {
        var firstInvalid = null;
        Object.keys(result.errors).forEach(function (key) {
          var pair = fieldMap[key];
          if (pair && pair.input) {
            pair.input.setAttribute("aria-invalid", "true");
            if (!firstInvalid) {
              firstInvalid = pair.input;
            }
          }
          if (pair && pair.error) {
            security.setSafeText(pair.error, result.errors[key]);
          }
        });

        renderFeedback(
          "error",
          "Please review the highlighted fields",
          "One or more entries did not pass validation checks.",
          null
        );

        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      lastSubmissionTime = now;
      if (submitBtn) {
        submitBtn.disabled = true;
        window.setTimeout(function () {
          submitBtn.disabled = false;
        }, 1200);
      }

      renderFeedback(
        "success",
        "Message validated and ready to send",
        "Thank you, " +
          result.sanitized.name +
          ". Your message passed all client-side security checks. Select the button below to send it directly to Alieu W. Seekey using your email app.",
        result.sanitized
      );

      form.reset();
      updateCounter();
    });
  }

  var PROJECTS_DATA = Object.freeze({
    "liberia-fresh-catch": Object.freeze({
      id: "liberia-fresh-catch",
      title: "Liberia Fresh Catch",
      categoryLabel: "Apps & AI",
      badge: "Flagship AI Studio Build",
      status: "Case Study Ready",
      role: "Product Concept & Google AI Studio Builder",
      timeline: "2025 – 2026 Prototype",
      summary:
        "Seafood and fishing gear marketplace web/mobile app prototyped in Google AI Studio with a Firebase backend, Admin Dashboard, Catch Reels, built-in Gemini AI agent, and Orange Money / Lonestar Cell MTN Mobile Money payment flows built for Bushrod Island boat vendors.",
      highlights: Object.freeze([
        "Tailored vendor-to-buyer flows connecting Bushrod Island boat vendors directly with local shoppers and restaurants.",
        "Firebase backend architecture supporting listings, vendor profiles, order tracking, and role-based Admin Dashboard oversight.",
        "Catch Reels short-form discovery stream paired with a built-in Gemini AI assistant for product discovery and support.",
        "Localized checkout flows designed around Orange Money and Lonestar Cell MTN Mobile Money."
      ]),
      stack: Object.freeze([
        "Google AI Studio",
        "Firebase",
        "Mobile Money",
        "Gemini AI"
      ]),
      demoUrl: "",
      repoUrl: "",
    }),
    agripath: Object.freeze({
      id: "agripath",
      title: "AgriPath",
      categoryLabel: "Apps & AI",
      badge: "Google AI Studio Prototype",
      status: "Case Study Ready",
      role: "Product Architect & UI Flow Designer",
      timeline: "Google AI Studio Build",
      summary:
        "Three-tier hyperlocal Liberian vendor marketplace prototype featuring an Admin Dashboard, Vendor Portal, and mobile money wallet flows.",
      highlights: Object.freeze([
        "Structured three-tier role separation linking platform administrators, local vendors, and everyday buyers.",
        "Dedicated Vendor Portal UX for listing management, stock updates, and fulfillment tracking.",
        "Mobile money wallet architecture mapped for transparent payouts, balances, and transaction confirmation."
      ]),
      stack: Object.freeze([
        "Google AI Studio",
        "UI/UX Flows",
        "Wallet Architecture"
      ]),
      demoUrl: "",
      repoUrl: "",
    }),
    "zenkdrop-storefront": Object.freeze({
      id: "zenkdrop-storefront",
      title: "ZenkDrop Storefront Collaboration",
      categoryLabel: "E-Commerce",
      badge: "Commercial Engagement",
      status: "Case Study Ready",
      role: "Sales Representative & E-Commerce Collaborator",
      timeline: "November 2025 – April 2026",
      summary:
        "Storefront operations, product listing optimization, sales data review, and conversion-focused campaign support on Shopify.",
      highlights: Object.freeze([
        "Managed day-to-day Shopify storefront operations, inventory tracking, and responsive customer inquiry handling.",
        "Optimized product descriptions, imagery, and merchandising structure to support higher conversion performance.",
        "Reviewed sales performance data regularly to spot product trends and recommend promotional adjustments."
      ]),
      stack: Object.freeze(["Shopify", "Analytics", "Conversion Ops"]),
      demoUrl: "",
      repoUrl: "",
    }),
    "ai-studio-ops-slot": Object.freeze({
      id: "ai-studio-ops-slot",
      title: "Media & Inventory Workflow Prototype",
      categoryLabel: "Operations",
      badge: "AI Studio Build",
      status: "Case Study Ready",
      role: "Workflow Designer & AI Studio Builder",
      timeline: "Reusable Case Study Slot",
      summary:
        "Reusable card slot for operational tools, scheduling boards, and digital asset catalog prototypes inspired by live TV studio and inventory record-keeping workflows.",
      highlights: Object.freeze([
        "Designed to showcase production scheduling, gear readiness checklists, and structured media library retrieval.",
        "Reflects disciplined data entry, validation, and filing practices built at LB Online TV and Libra Group Of Companies.",
        "Ready to attach a public repository or live demo link when released."
      ]),
      stack: Object.freeze([
        "Google AI Studio",
        "Spreadsheets",
        "Asset Ops"
      ]),
      demoUrl: "",
      repoUrl: "",
    }),
    "ai-studio-landing-slot": Object.freeze({
      id: "ai-studio-landing-slot",
      title: "Brand Landing & Campaign Prototype",
      categoryLabel: "E-Commerce",
      badge: "AI Studio Build",
      status: "Case Study Ready",
      role: "Digital Marketer & Creative Designer",
      timeline: "Reusable Case Study Slot",
      summary:
        "Reusable card slot for promotional landing pages, ad creatives, and product showcase builds designed to support Meta Ads and social commerce launches.",
      highlights: Object.freeze([
        "Combines conversion copywriting, visual branding in CorelDRAW, and short-form video edits from CapCut.",
        "Structured for fast mobile load speeds and clean campaign attribution across Meta Ads and social channels.",
        "Ready to attach a live prototype URL or GitHub Pages demo link when published."
      ]),
      stack: Object.freeze([
        "Google AI Studio",
        "CorelDRAW",
        "CapCut",
        "Meta Ads"
      ]),
      demoUrl: "",
      repoUrl: "",
    }),
  });

  function initProjectsSection(security) {
    var grid = document.getElementById("projects-grid");
    var emptyState = document.getElementById("projects-empty");
    var filterTabs = Array.prototype.slice.call(
      document.querySelectorAll(".filter-tab[data-project-filter]")
    );
    var modal = document.getElementById("project-modal");
    var modalCloseBtn = document.getElementById("project-modal-close");
    var modalKicker = document.getElementById("project-modal-kicker");
    var modalTitle = document.getElementById("project-modal-title");
    var modalRole = document.getElementById("project-modal-role");
    var modalBody = document.getElementById("project-modal-body");
    var modalFooter = document.getElementById("project-modal-footer");
    var lastTrigger = null;

    if (!grid) {
      return;
    }

    var cards = Array.prototype.slice.call(
      grid.querySelectorAll(".project-card[data-project-category]")
    );

    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var filter = tab.getAttribute("data-project-filter") || "all";
        filterTabs.forEach(function (btn) {
          var active = btn === tab;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", String(active));
        });

        var visibleCount = 0;
        cards.forEach(function (card) {
          var categories = (card.getAttribute("data-project-category") || "")
            .split(/\s+/)
            .filter(Boolean);
          var match = filter === "all" || categories.indexOf(filter) !== -1;
          card.hidden = !match;
          if (match) {
            visibleCount += 1;
          }
        });

        if (emptyState) {
          emptyState.hidden = visibleCount > 0;
        }
      });
    });

    if (!modal || !modalBody || !modalFooter) {
      return;
    }

    function closeProjectModal() {
      if (typeof modal.close === "function" && modal.open) {
        modal.close();
      } else {
        modal.removeAttribute("open");
      }
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    function appendSection(parent, headingLabel, contentNode) {
      var wrapper = document.createElement("div");
      var heading = document.createElement("h3");
      heading.className = "modal-section-heading";
      security.setSafeText(heading, headingLabel);
      wrapper.appendChild(heading);
      wrapper.appendChild(contentNode);
      parent.appendChild(wrapper);
    }

    function openProjectModal(projectId, triggerEl) {
      var project = PROJECTS_DATA[projectId];
      if (!project) {
        return;
      }
      lastTrigger = triggerEl || null;

      security.setSafeText(
        modalKicker,
        project.categoryLabel + " · " + project.badge + " · " + project.timeline
      );
      security.setSafeText(modalTitle, project.title);
      security.setSafeText(modalRole, "Role: " + project.role);

      clearChildren(modalBody);
      clearChildren(modalFooter);

      var summaryP = document.createElement("p");
      summaryP.className = "modal-summary-text";
      security.setSafeText(summaryP, project.summary);
      appendSection(modalBody, "Overview", summaryP);

      if (project.highlights && project.highlights.length) {
        var ul = document.createElement("ul");
        ul.className = "modal-highlights-list";
        project.highlights.forEach(function (itemText) {
          var li = document.createElement("li");
          security.setSafeText(li, itemText);
          ul.appendChild(li);
        });
        appendSection(modalBody, "Key Highlights", ul);
      }

      if (project.stack && project.stack.length) {
        var stackUl = document.createElement("ul");
        stackUl.className = "stack-list";
        project.stack.forEach(function (tech) {
          var li = document.createElement("li");
          li.className = "stack-pill";
          security.setSafeText(li, tech);
          stackUl.appendChild(li);
        });
        appendSection(modalBody, "Key Stack", stackUl);
      }

      var hasDemo = project.demoUrl && security.isSafeHref(project.demoUrl);
      var hasRepo = project.repoUrl && security.isSafeHref(project.repoUrl);

      if (!hasDemo && !hasRepo) {
        var note = document.createElement("p");
        note.className = "modal-status-note";
        security.setSafeText(
          note,
          "Status: " +
            project.status +
            ". Reach out below to request a guided walkthrough or preview link."
        );
        modalBody.appendChild(note);
      }

      if (hasRepo) {
        var repoLink = document.createElement("a");
        repoLink.className = "btn btn-secondary btn-sm";
        repoLink.setAttribute("href", project.repoUrl);
        repoLink.setAttribute("target", "_blank");
        repoLink.setAttribute("rel", "noopener noreferrer");
        security.setSafeText(repoLink, "View Repository");
        modalFooter.appendChild(repoLink);
      }

      if (hasDemo) {
        var demoLink = document.createElement("a");
        demoLink.className = "btn btn-primary btn-sm";
        demoLink.setAttribute("href", project.demoUrl);
        demoLink.setAttribute("target", "_blank");
        demoLink.setAttribute("rel", "noopener noreferrer");
        security.setSafeText(demoLink, "Open Live Demo");
        modalFooter.appendChild(demoLink);
      } else {
        var discussBtn = document.createElement("a");
        discussBtn.className = "btn btn-primary btn-sm";
        discussBtn.setAttribute("href", "#contact");
        security.setSafeText(discussBtn, "Request Walkthrough");
        discussBtn.addEventListener("click", function () {
          closeProjectModal();
        });
        modalFooter.appendChild(discussBtn);
      }

      var closeFooterBtn = document.createElement("button");
      closeFooterBtn.className = "btn btn-secondary btn-sm";
      closeFooterBtn.type = "button";
      security.setSafeText(closeFooterBtn, "Close");
      closeFooterBtn.addEventListener("click", closeProjectModal);
      modalFooter.appendChild(closeFooterBtn);

      if (typeof modal.showModal === "function") {
        modal.showModal();
      } else {
        modal.setAttribute("open", "");
      }
      if (modalCloseBtn) {
        modalCloseBtn.focus();
      }
    }

    var detailButtons = Array.prototype.slice.call(
      grid.querySelectorAll("[data-open-project]")
    );
    detailButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var projectId = security.sanitizeText(
          button.getAttribute("data-open-project"),
          { maxLength: 60 }
        );
        openProjectModal(projectId, button);
      });
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener("click", closeProjectModal);
    }

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeProjectModal();
      }
    });

    modal.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeProjectModal();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var security = window.PortfolioSecurity;
    if (!security) {
      return;
    }

    initFooterYear(security);
    initPortraitFallback();
    initMobileNav();
    initActiveNavObserver();
    initCopyButtons(security);
    initProjectsSection(security);
    initExperienceTimeline(security);
    initContactForm(security);
  });
})();
