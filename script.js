/* ============================================================
   Kush Vyas — Portfolio interactions
   Typewriter · scroll reveal · counters · nav · theme toggle
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Theme toggle (persisted in localStorage) ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");

  const savedTheme = localStorage.getItem("kv-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("kv-theme", next);
  });

  /* ---------- Typewriter: cycles through roles ---------- */
  const roles = ["Backend Developer", "Data Analyst", "Web Developer", "Problem Solver"];
  const typeTarget = document.getElementById("typewriter");
  const TYPE_MS = 75;      // per character while typing
  const ERASE_MS = 40;     // per character while erasing
  const HOLD_MS = 1800;    // pause on the full word

  let roleIdx = 0;
  let charIdx = 0;
  let erasing = false;

  function typeLoop() {
    const word = roles[roleIdx];

    if (!erasing) {
      typeTarget.textContent = word.slice(0, ++charIdx);
      if (charIdx === word.length) {
        erasing = true;
        setTimeout(typeLoop, HOLD_MS);
        return;
      }
      setTimeout(typeLoop, TYPE_MS);
    } else {
      typeTarget.textContent = word.slice(0, --charIdx);
      if (charIdx === 0) {
        erasing = false;
        roleIdx = (roleIdx + 1) % roles.length;
      }
      setTimeout(typeLoop, ERASE_MS);
    }
  }
  typeLoop();

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target); // animate once
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- Animated counters (run once when visible) ---------- */
  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";
    const DURATION = 1600;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / DURATION, 1);
      // ease-out cubic for a satisfying decelerating count
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll(".stat-num").forEach((el) => counterObserver.observe(el));

  /* ---------- Navbar: shadow on scroll + active-section highlight ---------- */
  const navbar = document.getElementById("navbar");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = [...navLinks].map((link) =>
    document.querySelector(link.getAttribute("href"))
  );

  function onScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 10);

    // Highlight the section currently in the top half of the viewport
    let current = null;
    sections.forEach((section) => {
      if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.4) {
        current = section.id;
      }
    });
    navLinks.forEach((link) =>
      link.classList.toggle("active", link.getAttribute("href") === "#" + current)
    );
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navLinks");

  hamburger.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
  });

  // Close the menu after choosing a section
  navLinks.forEach((link) =>
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- Contact form: compose a mailto draft ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      status.textContent = "// please fill in all fields";
      status.style.color = "var(--violet)";
      return;
    }

    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:kushv009@gmail.com?subject=${subject}&body=${body}`;

    status.textContent = "// opening your mail app...";
    status.style.color = "var(--emerald)";
    form.reset();
  });

  /* ---------- Placeholder project links: toast instead of jump ---------- */
  const toast = document.createElement("div");
  toast.className = "toast mono";
  document.body.appendChild(toast);
  let toastTimer;

  document.querySelectorAll(".link-pending").forEach((link) =>
    link.addEventListener("click", (e) => {
      e.preventDefault(); // placeholder link — don't jump to top
      toast.textContent = "// deployment in progress — link coming soon";
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
    })
  );

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
