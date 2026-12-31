/**
 * FARHAAN BASHIR — PORTFOLIO ENGINE
 * Centralized State Management | Micro-Interaction Choreography | Accessibility-First
 */

/* ==========================================================================
   CENTRALIZED PORTFOLIO STATE LAYER
   ========================================================================== */
const PortfolioState = {
  activeSection: null,
  isMobile: false,
  mobileDrawerOpen: false,

  init() {
    document.documentElement.setAttribute("data-theme", "light");
    this.detectMobileBreakpoint();
    return this;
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
  initMobileNavigation();
  initImageFallbacks();
  initContactForm();
  initScrollObserver();
  attachResizeObserver();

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

  let selectedTopic = "Client Website";
  form.querySelectorAll(".topic-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      form.querySelectorAll(".topic-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      selectedTopic = chip.getAttribute("data-topic") || "General Inquiry";
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("userName")?.value.trim() || "";
    const email = document.getElementById("userEmail")?.value.trim() || "";
    const message = document.getElementById("userMessage")?.value.trim() || "";

    const subject = encodeURIComponent(`[${selectedTopic}] Inquiry from ${name || "Visitor"}`);
    const body = encodeURIComponent(`Topic: ${selectedTopic}\nName: ${name}\nEmail: ${email}\n\n${message}`);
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
