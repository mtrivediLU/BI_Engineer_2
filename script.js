(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealItems = [...document.querySelectorAll(".reveal")];
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("siteNav");
  const progress = document.getElementById("scrollProgress");
  const typedText = document.getElementById("typedText");
  const dialog = document.getElementById("imageDialog");
  const dialogImage = document.getElementById("dialogImage");
  const dialogTitle = document.getElementById("dialogTitle");
  const canvas = document.getElementById("heroCanvas");

  const phrases = [
    "SQL, Python and KPI modeling",
    "Tableau, Power BI and QuickSight-ready dashboards",
    "ETL, dbt, Redshift, S3 and DynamoDB alignment",
    "Data quality, root cause analysis and metric governance",
    "Stakeholder-ready insights for product and operations"
  ];

  let typedIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function updateProgress() {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable <= 0 ? 0 : (window.scrollY / scrollable) * 100;
    progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
  }

  function initNavigation() {
    if (!navToggle || !navLinks) return;

    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.addEventListener("click", (event) => {
      if (!(event.target instanceof HTMLAnchorElement)) return;
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  }

  function initReveals() {
    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
  }

  function animateCount(element) {
    const end = Number(element.dataset.count || "0");
    const suffix = element.dataset.suffix || "";
    const decimals = String(element.dataset.count || "").includes(".") ? 1 : 0;
    const startTime = performance.now();
    const duration = 950;

    function frame(now) {
      const progressValue = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      element.textContent = `${(end * eased).toFixed(decimals)}${suffix}`;

      if (progressValue < 1) {
        requestAnimationFrame(frame);
      }
    }

    requestAnimationFrame(frame);
  }

  function initCounters() {
    const counters = [...document.querySelectorAll("[data-count]")];
    if (!counters.length) return;

    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      counters.forEach((counter) => {
        counter.textContent = `${counter.dataset.count}${counter.dataset.suffix || ""}`;
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.45 }
    );

    counters.forEach((counter) => observer.observe(counter));
  }

  function typeNext() {
    if (!typedText || prefersReducedMotion.matches) return;

    const phrase = phrases[typedIndex];
    typedText.textContent = phrase.slice(0, charIndex);

    if (!deleting && charIndex < phrase.length) {
      charIndex += 1;
      window.setTimeout(typeNext, 38);
      return;
    }

    if (!deleting && charIndex === phrase.length) {
      deleting = true;
      window.setTimeout(typeNext, 1250);
      return;
    }

    if (deleting && charIndex > 0) {
      charIndex -= 1;
      window.setTimeout(typeNext, 22);
      return;
    }

    deleting = false;
    typedIndex = (typedIndex + 1) % phrases.length;
    window.setTimeout(typeNext, 180);
  }

  function initImageDialog() {
    if (!dialog || !dialogImage || !dialogTitle) return;

    document.querySelectorAll("[data-full-image]").forEach((button) => {
      button.addEventListener("click", () => {
        const src = button.getAttribute("data-full-image");
        const title = button.getAttribute("data-title") || "Preview";
        if (!src) return;

        dialogImage.src = src;
        dialogImage.alt = title;
        dialogTitle.textContent = title;

        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          window.open(src, "_blank", "noopener");
        }
      });
    });

    dialog.addEventListener("click", (event) => {
      const rect = dialog.getBoundingClientRect();
      const clickedOutside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;

      if (clickedOutside) {
        dialog.close();
      }
    });
  }

  function initActiveNav() {
    const links = [...document.querySelectorAll(".nav-links a[href^='#']")];
    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      },
      { threshold: 0.24, rootMargin: "-18% 0px -60% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }

  function initCanvas() {
    if (!canvas || prefersReducedMotion.matches) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    let animationId = 0;
    const pointer = { x: 0, y: 0, active: false };

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.max(46, Math.min(110, Math.floor(width / 15)));
      nodes = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        size: index % 9 === 0 ? 3.4 : 1.5 + Math.random() * 1.6,
        hub: index % 9 === 0
      }));
    }

    function draw() {
      context.clearRect(0, 0, width, height);

      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < -20) node.x = width + 20;
        if (node.x > width + 20) node.x = -20;
        if (node.y < -20) node.y = height + 20;
        if (node.y > height + 20) node.y = -20;
      });

      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance > 150) continue;

          const opacity = (1 - distance / 150) * 0.22;
          context.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
          context.lineWidth = a.hub || b.hub ? 1.4 : 1;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }

      if (pointer.active) {
        nodes.forEach((node) => {
          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance > 180) return;

          context.strokeStyle = `rgba(255, 153, 0, ${(1 - distance / 180) * 0.36})`;
          context.beginPath();
          context.moveTo(node.x, node.y);
          context.lineTo(pointer.x, pointer.y);
          context.stroke();
        });
      }

      nodes.forEach((node) => {
        context.fillStyle = node.hub ? "rgba(255, 153, 0, 0.78)" : "rgba(255, 255, 255, 0.46)";
        context.beginPath();
        context.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        context.fill();
      });

      animationId = requestAnimationFrame(draw);
    }

    canvas.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    });

    canvas.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    window.addEventListener("resize", resize);
    resize();
    draw();

    prefersReducedMotion.addEventListener("change", () => {
      cancelAnimationFrame(animationId);
    });
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  initNavigation();
  initReveals();
  initCounters();
  initImageDialog();
  initActiveNav();
  initCanvas();
  updateProgress();
  typeNext();
})();
