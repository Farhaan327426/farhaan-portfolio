/**
 * FARHAAN BASHIR — PORTFOLIO ENGINE
 * Centralized State Management | Micro-Interaction Choreography | Accessibility-First
 */

/* ==========================================================================
   CENTRALIZED PORTFOLIO STATE LAYER
   ========================================================================== */
const PortfolioState = {
  theme: null,
  activeSection: null,
  isMobile: false,
  mobileDrawerOpen: false,

  init() {
    this.theme = this.loadTheme();
    this.detectMobileBreakpoint();
    return this;
  },

  loadTheme() {
    const saved = localStorage.getItem("fb_portfolio_theme");
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "dark";
  },

  setTheme(theme) {
    this.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    const themeLabel = document.getElementById("themeLabel");
    if (themeLabel) {
      themeLabel.textContent = theme.toUpperCase();
    }
    localStorage.setItem("fb_portfolio_theme", theme);
  },

  setMobileDrawer(isOpen) {
    this.mobileDrawerOpen = isOpen;
    const drawer = document.getElementById("mobileNavDrawer");
    if (drawer) {
      drawer.classList.toggle("active", isOpen);
      drawer.setAttribute("aria-expanded", isOpen.toString());
    }
  },

  detectMobileBreakpoint() {
    this.isMobile = window.innerWidth < 768;
  }
};

/* ==========================================================================
   PORTFOLIO INITIALIZATION SEQUENCE
   ========================================================================== */
function startPortfolioEngine() {
  PortfolioState.init();
  initThemeEngine();
  initMobileNavigation();
  initImageFallbacks();
  initContactForm();
  initScrollObserver();
  attachResizeObserver();
  attachSystemPreferenceListener();

  if (window.CaseStudySystem && typeof window.CaseStudySystem.init === "function") {
    window.CaseStudySystem.init();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startPortfolioEngine);
} else {
  startPortfolioEngine();
}

/* ==========================================================================
   1. Theme Management Engine
   ========================================================================== */
function initThemeEngine() {
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const newTheme = PortfolioState.theme === "dark" ? "light" : "dark";
      PortfolioState.setTheme(newTheme);
    });
  }
}

function attachSystemPreferenceListener() {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  mediaQuery.addEventListener("change", (e) => {
    if (!localStorage.getItem("fb_portfolio_theme")) {
      PortfolioState.setTheme(e.matches ? "dark" : "light");
    }
  });
}

/* ==========================================================================
   2. Mobile Navigation Drawer Controller
   ========================================================================== */
function initMobileNavigation() {
  const menuBtn = document.getElementById("mobileMenuBtn");
  const drawer = document.getElementById("mobileNavDrawer");

  if (!menuBtn || !drawer) return;

  menuBtn.addEventListener("click", () => {
    PortfolioState.setMobileDrawer(!PortfolioState.mobileDrawerOpen);
  });

  drawer.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      PortfolioState.setMobileDrawer(false);
    });
  });

  document.addEventListener("click", (e) => {
    if (!drawer.contains(e.target) && !menuBtn.contains(e.target) && PortfolioState.mobileDrawerOpen) {
      PortfolioState.setMobileDrawer(false);
    }
  });
}

/* ==========================================================================
   3. Contact Form Submission Lifecycle
   ========================================================================== */
function initImageFallbacks() {
  document.querySelectorAll("img[data-fallback]").forEach((img) => {
    img.addEventListener("error", function handleImgError() {
      const fallback = img.getAttribute("data-fallback");
      if (fallback) {
        img.removeAttribute("data-fallback");
        img.src = fallback;
      }
    }, { once: true });
  });
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("userName")?.value.trim() || "";
    const email = document.getElementById("userEmail")?.value.trim() || "";
    const message = document.getElementById("userMessage")?.value.trim() || "";

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || "Visitor"}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:farhanbashir327426@gmail.com?subject=${subject}&body=${body}`;

    showContactNotification(name || "there");
  });
}

function showContactNotification(name) {
  const notification = document.createElement("div");
  notification.className = "contact-notification";
  notification.setAttribute("role", "alert");

  const p = document.createElement("p");
  p.textContent = `Opening your email client for ${name}. Direct channels: farhanbashir327426@gmail.com | +91 7889971493`;
  notification.appendChild(p);
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.classList.add("fade-out");
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

/* ==========================================================================
   4. Scroll-Driven Active Navigation Observer
   ========================================================================== */
function initScrollObserver() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          PortfolioState.activeSection = id;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { threshold: [0.2, 0.5], rootMargin: "-100px 0px -50%" }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ==========================================================================
   5. Viewport Resize Observer
   ========================================================================== */
function attachResizeObserver() {
  const resizeObserver = new ResizeObserver(() => {
    const wasMobile = PortfolioState.isMobile;
    PortfolioState.detectMobileBreakpoint();

    if (wasMobile && !PortfolioState.isMobile && PortfolioState.mobileDrawerOpen) {
      PortfolioState.setMobileDrawer(false);
    }
  });

  resizeObserver.observe(document.documentElement);
}
