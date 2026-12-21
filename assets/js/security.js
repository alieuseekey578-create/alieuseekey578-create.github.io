/**
 * Mr Accomplishment Tech — Client-Side Security Utilities
 * Provides strict input sanitization, allow-list validation, URL checks,
 * HTML escaping helpers, and XSS-safe DOM text rendering.
 */
(function (global) {
  "use strict";

  var MAX_LENGTHS = Object.freeze({
    name: 80,
    email: 120,
    subject: 120,
    message: 1500,
    phone: 28,
  });

  var DANGEROUS_PATTERN =
    /(<\s*\/?\s*(script|iframe|object|embed|svg|style|link|meta)|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|on[a-z]+\s*=)/i;

  var NAME_ALLOWLIST = /^[\p{L}\p{M}][\p{L}\p{M}\s'.-]{1,79}$/u;
  var SUBJECT_ALLOWLIST = /^[\p{L}\p{N}\s.,!?'"():;\/&+@#%-]{3,120}$/u;
  var EMAIL_ALLOWLIST =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
  var PHONE_ALLOWLIST = /^\+?[0-9\s().-]{7,28}$/;

  var HTML_ESCAPE_MAP = Object.freeze({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "`": "&#96;",
    "/": "&#x2F;",
  });

  /**
   * Convert unknown input to string and strip non-printable control characters.
   * Preserves standard newlines (\n) when allowNewlines is true.
   */
  function stripControlChars(value, allowNewlines) {
    var str = typeof value === "string" ? value : "";
    var normalized = str.replace(/\r\n?/g, "\n");
    if (allowNewlines) {
      return normalized.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
    }
    return normalized.replace(/[\u0000-\u001F\u007F]/g, " ");
  }

  /**
   * Escape HTML special characters for safe serialization.
   * Note: Prefer textContent / setSafeText for all DOM writes.
   */
  function escapeHtml(value) {
    var str = stripControlChars(value, true);
    return str.replace(/[&<>"'`/]/g, function (char) {
      return HTML_ESCAPE_MAP[char] || char;
    });
  }

  /**
   * Sanitize user-entered text by stripping control characters, angle brackets,
   * normalizing whitespace, and clamping to a safe maximum length.
   */
  function sanitizeText(value, options) {
    var opts = options || {};
    var allowNewlines = Boolean(opts.allowNewlines);
    var maxLength = typeof opts.maxLength === "number" ? opts.maxLength : 500;

    var cleaned = stripControlChars(value, allowNewlines)
      .replace(/[<>]/g, "")
      .replace(/\u2028|\u2029/g, " ");

    if (allowNewlines) {
      cleaned = cleaned
        .replace(/[ \t]{2,}/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    } else {
      cleaned = cleaned.replace(/\s+/g, " ").trim();
    }

    if (cleaned.length > maxLength) {
      cleaned = cleaned.slice(0, maxLength).trim();
    }
    return cleaned;
  }

  /**
   * Check whether text contains suspicious markup or script URI patterns.
   */
  function hasDangerousPattern(value) {
    return typeof value === "string" && DANGEROUS_PATTERN.test(value);
  }

  /**
   * Validate an email address against a strict allow-list and length bounds.
   */
  function isValidEmail(email) {
    var candidate = sanitizeText(email, { maxLength: MAX_LENGTHS.email });
    if (!candidate || candidate.length > MAX_LENGTHS.email) {
      return false;
    }
    if (candidate.indexOf("..") !== -1 || /\s/.test(candidate)) {
      return false;
    }
    if (!EMAIL_ALLOWLIST.test(candidate)) {
      return false;
    }
    var parts = candidate.split("@");
    if (parts.length !== 2) {
      return false;
    }
    var local = parts[0];
    var domain = parts[1];
    if (local.length === 0 || local.length > 64 || domain.length > 253) {
      return false;
    }
    if (local.startsWith(".") || local.endsWith(".")) {
      return false;
    }
    var labels = domain.split(".");
    var tld = labels[labels.length - 1];
    if (!/^[a-zA-Z]{2,24}$/.test(tld)) {
      return false;
    }
    return labels.every(function (label) {
      return (
        label.length > 0 &&
        label.length <= 63 &&
        !label.startsWith("-") &&
        !label.endsWith("-")
      );
    });
  }

  /**
   * Validate an international or local telephone number string.
   */
  function isValidPhone(phone) {
    var candidate = sanitizeText(phone, { maxLength: MAX_LENGTHS.phone });
    if (!candidate || !PHONE_ALLOWLIST.test(candidate)) {
      return false;
    }
    var digitsOnly = candidate.replace(/\D/g, "");
    return digitsOnly.length >= 7 && digitsOnly.length <= 18;
  }

  /**
   * Validate a person's full name using an explicit Unicode allow-list.
   */
  function isValidName(name) {
    if (hasDangerousPattern(name)) {
      return false;
    }
    var candidate = sanitizeText(name, { maxLength: MAX_LENGTHS.name });
    return (
      candidate.length >= 2 &&
      candidate.length <= MAX_LENGTHS.name &&
      NAME_ALLOWLIST.test(candidate)
    );
  }

  /**
   * Validate a contact subject line using an explicit allow-list.
   */
  function isValidSubject(subject) {
    if (hasDangerousPattern(subject)) {
      return false;
    }
    var candidate = sanitizeText(subject, { maxLength: MAX_LENGTHS.subject });
    return (
      candidate.length >= 3 &&
      candidate.length <= MAX_LENGTHS.subject &&
      SUBJECT_ALLOWLIST.test(candidate)
    );
  }

  /**
   * Validate a contact message body.
   */
  function isValidMessage(message) {
    if (hasDangerousPattern(message)) {
      return false;
    }
    var candidate = sanitizeText(message, {
      allowNewlines: true,
      maxLength: MAX_LENGTHS.message,
    });
    return (
      candidate.length >= 15 &&
      candidate.length <= MAX_LENGTHS.message
    );
  }

  /**
   * Allow-list href validation preventing javascript:, data:, or vbscript: URIs.
   */
  function isSafeHref(url) {
    if (typeof url !== "string") {
      return false;
    }
    var trimmed = url.trim();
    if (!trimmed) {
      return false;
    }
    if (trimmed.charAt(0) === "#") {
      return true;
    }
    var lower = trimmed.toLowerCase();
    return (
      lower.startsWith("https://") ||
      lower.startsWith("http://") ||
      lower.startsWith("mailto:") ||
      lower.startsWith("tel:")
    );
  }

  /**
   * Construct a strictly encoded mailto: URI from validated fields.
   */
  function buildSafeMailtoUrl(recipient, subject, body) {
    if (!isValidEmail(recipient)) {
      return "";
    }
    var safeRecipient = sanitizeText(recipient, { maxLength: MAX_LENGTHS.email });
    var safeSubject = sanitizeText(subject, { maxLength: MAX_LENGTHS.subject });
    var safeBody = sanitizeText(body, {
      allowNewlines: true,
      maxLength: MAX_LENGTHS.message + 240,
    });

    var href =
      "mailto:" +
      safeRecipient +
      "?subject=" +
      encodeURIComponent(safeSubject) +
      "&body=" +
      encodeURIComponent(safeBody);

    return isSafeHref(href) ? href : "";
  }

  /**
   * XSS-safe text setter using textContent exclusively.
   */
  function setSafeText(element, text) {
    if (!element) {
      return;
    }
    element.textContent = typeof text === "string" ? text : "";
  }

  /**
   * Validate and sanitize all contact form inputs, including the honeypot field.
   */
  function validateContactForm(rawData) {
    var data = rawData || {};
    var honeypot = stripControlChars(data.website_url, false).trim();

    if (honeypot.length > 0) {
      return {
        ok: false,
        isSpam: true,
        errors: {},
        sanitized: null,
      };
    }

    var rawName = typeof data.name === "string" ? data.name : "";
    var rawEmail = typeof data.email === "string" ? data.email : "";
    var rawSubject = typeof data.subject === "string" ? data.subject : "";
    var rawMessage = typeof data.message === "string" ? data.message : "";

    var sanitized = {
      name: sanitizeText(rawName, { maxLength: MAX_LENGTHS.name }),
      email: sanitizeText(rawEmail, { maxLength: MAX_LENGTHS.email }).toLowerCase(),
      subject: sanitizeText(rawSubject, { maxLength: MAX_LENGTHS.subject }),
      message: sanitizeText(rawMessage, {
        allowNewlines: true,
        maxLength: MAX_LENGTHS.message,
      }),
    };

    var errors = {};

    if (!rawName.trim()) {
      errors.name = "Please enter your name.";
    } else if (hasDangerousPattern(rawName) || !isValidName(rawName)) {
      errors.name =
        "Use 2–80 characters with letters, spaces, apostrophes, hyphens, or periods only.";
    }

    if (!rawEmail.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!isValidEmail(rawEmail)) {
      errors.email = "Please enter a valid email address (for example, name@example.com).";
    }

    if (!rawSubject.trim()) {
      errors.subject = "Please enter a brief subject.";
    } else if (hasDangerousPattern(rawSubject) || !isValidSubject(rawSubject)) {
      errors.subject =
        "Use 3–120 characters with standard letters, numbers, and punctuation (no HTML tags).";
    }

    if (!rawMessage.trim()) {
      errors.message = "Please include a short message.";
    } else if (hasDangerousPattern(rawMessage)) {
      errors.message =
        "Please remove HTML tags or script-like text from your message.";
    } else if (!isValidMessage(rawMessage)) {
      errors.message =
        "Please write between 15 and 1,500 characters so I have enough context to reply.";
    }

    return {
      ok: Object.keys(errors).length === 0,
      isSpam: false,
      errors: errors,
      sanitized: sanitized,
    };
  }

  global.PortfolioSecurity = Object.freeze({
    MAX_LENGTHS: MAX_LENGTHS,
    stripControlChars: stripControlChars,
    escapeHtml: escapeHtml,
    sanitizeText: sanitizeText,
    hasDangerousPattern: hasDangerousPattern,
    isValidEmail: isValidEmail,
    isValidPhone: isValidPhone,
    isValidName: isValidName,
    isValidSubject: isValidSubject,
    isValidMessage: isValidMessage,
    isSafeHref: isSafeHref,
    buildSafeMailtoUrl: buildSafeMailtoUrl,
    setSafeText: setSafeText,
    validateContactForm: validateContactForm,
  });
})(window);
