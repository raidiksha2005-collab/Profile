document.addEventListener("DOMContentLoaded", () => {
  // 1. Scroll progress bar & active navigation highlight
  const progressBar = document.getElementById("scrollProgress");
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-links a");

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    let currentId = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 130;
      if (scrollTop >= top) {
        currentId = sec.getAttribute("id") || "";
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("is-active", target === currentId);
    });
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // 2. Mobile drawer toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // 3. Interactive SmartScan Triple-Lock Tabs
  const lockSteps = [
    {
      badge: "LOCK 01 · IDENTITY",
      title: "Biometric Fingerprint Verification",
      desc: "Confirms the student’s physical identity using device-level biometric authentication, stopping credential sharing or proxy sign-ins at the first checkpoint.",
      status: "Identity Authenticated ✓"
    },
    {
      badge: "LOCK 02 · LOCATION",
      title: "Geofenced Campus Perimeter",
      desc: "Validates GPS coordinates against the designated classroom or campus geofence so attendance can only be submitted while physically present on-site.",
      status: "Within Geofence Radius ✓"
    },
    {
      badge: "LOCK 03 · TIMING",
      title: "Synchronized Time Verification",
      desc: "Matches check-in requests against an authoritative time window, preventing late replays, clock manipulation, or out-of-session submissions.",
      status: "Time Window Verified ✓"
    }
  ];

  const lockTabs = document.querySelectorAll(".lock-tab");
  const lockDetail = document.getElementById("lockDetail");

  if (lockTabs.length && lockDetail) {
    lockTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const index = Number(tab.dataset.lock);
        const item = lockSteps[index];
        if (!item) return;

        lockTabs.forEach((t) => {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");

        lockDetail.innerHTML = `
          <div class="lock-badge">${item.badge}</div>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <div class="lock-status">
            <span>Check Status:</span>
            <strong>${item.status}</strong>
          </div>
        `;
      });
    });
  }

  // 4. Copy to clipboard + Toast
  const toast = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  };

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied "${value}" to clipboard`);
      } catch {
        showToast(`Copy manually: ${value}`);
      }
    });
  });

  // 5. Contact form submission (Google Sheets Apps Script + mailto fallback)
  // Paste your deployed Google Apps Script Web App URL between the quotes below:
  const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbyZrbm7xeSwPhcQGV4Qbzoyk05QjqI4lL9ZlHCVwoSeqwZ_WG5MxJBt3yX560gMv-JF/exec";

  const contactForm = document.getElementById("contactForm");
  const contactSubmit = document.getElementById("contactSubmit");
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const subject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (GOOGLE_SCRIPT_URL) {
        const params = new URLSearchParams({ name, email, subject, message });
        const originalText = contactSubmit ? contactSubmit.textContent : "Send Message →";
        if (contactSubmit) {
          contactSubmit.disabled = true;
          contactSubmit.textContent = "Sending...";
        }

        try {
          await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            body: params
          });
          contactForm.reset();
          showToast("Message sent! Thank you for reaching out.");
        } catch {
          showToast("Could not send right now. Please try email directly.");
        } finally {
          if (contactSubmit) {
            contactSubmit.disabled = false;
            contactSubmit.textContent = originalText;
          }
        }
        return;
      }

      const mailSubject = encodeURIComponent(`Portfolio — ${subject}`);
      const mailBody = encodeURIComponent(
        `Hi Diksha,\n\n${message}\n\nFrom: ${name}${email ? ` (${email})` : ""}`
      );
      window.location.href = `mailto:raidiksha2005@gmail.com?subject=${mailSubject}&body=${mailBody}`;
      showToast("Opening your email client...");
    });
  }

  // 6. Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  // 7. Certificate category filter & View Certificate modal
  const filterBtns = document.querySelectorAll(".filter-btn");
  const certCards = document.querySelectorAll(".cert-card");

  if (filterBtns.length && certCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "all";

        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        certCards.forEach((card) => {
          const match = filter === "all" || card.dataset.category === filter;
          card.hidden = !match;
        });
      });
    });
  }

  const certModal = document.getElementById("certModal");
  const certModalTitle = document.getElementById("certModalTitle");
  const certModalProvider = document.getElementById("certModalProvider");
  const certModalBody = document.getElementById("certModalBody");

  const closeCertModal = () => {
    if (!certModal) return;
    certModal.hidden = true;
    document.body.style.overflow = "";
    if (certModalBody) certModalBody.innerHTML = "";
  };

  if (certModal) {
    certModal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeCertModal);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !certModal.hidden) {
        closeCertModal();
      }
    });
  }

  certCards.forEach((card) => {
    const pdfPath = card.getAttribute("data-pdf");
    const imagePath = card.getAttribute("data-image");
    const viewBtn = card.querySelector(".cert-view-btn");

    if (viewBtn && (pdfPath || imagePath) && certModal && certModalBody) {
      viewBtn.addEventListener("click", () => {
        const title = card.querySelector("h3")?.textContent || "Certificate";
        const provider = card.querySelector(".cert-provider")?.textContent || "";
        if (certModalTitle) certModalTitle.textContent = title;
        if (certModalProvider) certModalProvider.textContent = provider;

        if (pdfPath) {
          certModalBody.innerHTML = `
            <iframe src="${pdfPath}#view=FitH" class="cert-modal-pdf" title="${title}"></iframe>
            <a href="${pdfPath}" target="_blank" rel="noopener noreferrer" class="cert-modal-footer-link">
              Open Original PDF in New Tab ↗
            </a>
          `;
        } else if (imagePath) {
          certModalBody.innerHTML = `
            <img src="${imagePath}" alt="${title}" class="cert-modal-img" />
            <a href="${imagePath}" target="_blank" rel="noopener noreferrer" class="cert-modal-footer-link">
              Open Full Image in New Tab ↗
            </a>
          `;
        }

        certModal.hidden = false;
        document.body.style.overflow = "hidden";
      });
    }
  });
});
