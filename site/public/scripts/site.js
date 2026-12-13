document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Smooth scroll for anchor links using native compositor scrolling
  document.querySelectorAll('.anchor-link').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
          });
        }
      }
    });
  });

  // Scroll Progress Bar (RAF-throttled, cached layout metrics, GPU scaleX)
  const scrollProgress = document.getElementById("scroll-progress");
  if (scrollProgress) {
    let docHeight = 0;
    let ticking = false;

    const measureDocHeight = () => {
      docHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const updateProgress = () => {
      ticking = false;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      scrollProgress.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateProgress);
      }
    };

    measureDocHeight();
    updateProgress();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      measureDocHeight();
      onScroll();
    }, { passive: true });
    window.addEventListener("load", () => {
      measureDocHeight();
      onScroll();
    }, { once: true });

    if (typeof ResizeObserver !== "undefined") {
      const resizeObserver = new ResizeObserver(() => {
        measureDocHeight();
        onScroll();
      });
      resizeObserver.observe(document.documentElement);
    }
  }

  // Mobile Menu Logic
  const menuButton = document.getElementById("mobile-menu-button");
  const closeButton = document.getElementById("close-menu-button");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  if (mobileMenu) {
    if (menuButton) {
      menuButton.addEventListener("click", () => {
        mobileMenu.classList.remove("translate-x-full");
      });
    }

    if (closeButton) {
      closeButton.addEventListener("click", () => {
        mobileMenu.classList.add("translate-x-full");
      });
    }

    mobileLinks.forEach(link => {
      link.addEventListener("click", () => {
        mobileMenu.classList.add("translate-x-full");
      });
    });
  }

  // Scrollspy: Highlight Active Nav Link
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll("header nav a");
  const mobileNavLinks = document.querySelectorAll("#mobile-menu a.mobile-nav-link");

  if (sections.length > 0 && Array.from(navLinks).some(link => link.getAttribute('href')?.startsWith('#'))) {
    const updateActiveLinks = (links, id) => {
      links.forEach(link => {
        const href = link.getAttribute("href");
        if (href === `#${id}` || (id === "about" && (href === "#" || href === "#about"))) {
          link.classList.add("underline", "decoration-2", "underline-offset-4");
          link.classList.remove("text-gray-500");
        } else {
          link.classList.remove("underline", "decoration-2", "underline-offset-4");
          link.classList.add("text-gray-500");
        }
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          updateActiveLinks(navLinks, id);
          if (mobileNavLinks.length > 0) {
            updateActiveLinks(mobileNavLinks, id);
          }
        }
      });
    }, {
      root: null,
      rootMargin: "-25% 0px -55% 0px",
      threshold: 0
    });

    sections.forEach(section => observer.observe(section));
  }

  // Scroll Reveal Animation Observer
  const revealElements = document.querySelectorAll(".reveal-on-scroll");
  if (revealElements.length > 0) {
    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      revealElements.forEach(el => el.classList.add("active"));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            revealObserver.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: "0px 0px -40px 0px"
      });

      revealElements.forEach(el => revealObserver.observe(el));
    }
  }
});
