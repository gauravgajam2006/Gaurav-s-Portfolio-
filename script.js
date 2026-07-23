document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress span");
  const hero = document.querySelector(".hero");
  const revealTargets = Array.from(document.querySelectorAll(".reveal"));
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const navToggle = document.querySelector(".nav-toggle");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const skillCards = Array.from(document.querySelectorAll("[data-skill-card]"));
  const projectChapters = Array.from(document.querySelectorAll(".project-chapter"));
  const projectCases = Array.from(document.querySelectorAll(".project-case"));
  const projectStage = {
    label: document.querySelector("#project-stage-label"),
    project: document.querySelector("#project-stage-project"),
    title: document.querySelector("#project-stage-title"),
    copy: document.querySelector("#project-stage-copy"),
    notes: document.querySelector("#project-stage-notes"),
    link: document.querySelector("#project-stage-link"),
  };
  const timeline = document.querySelector(".timeline");

  if (!header || !progressBar || !hero) {
    return;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateProjectStage = (chapter) => {
    if (!chapter || !projectStage.label || !projectStage.project || !projectStage.title || !projectStage.copy || !projectStage.notes || !projectStage.link) {
      return;
    }

    const {
      stageProject,
      stageLabel,
      stageTitle,
      stageCopy,
      stageNotes,
      stageLink,
      stageLinkLabel,
    } = chapter.dataset;

    projectStage.label.textContent = stageLabel || "Project";
    projectStage.project.textContent = stageProject || "";
    projectStage.title.textContent = stageTitle || "";
    projectStage.copy.textContent = stageCopy || "";

    projectStage.notes.replaceChildren();
    (stageNotes || "")
      .split("|")
      .map((note) => note.trim())
      .filter(Boolean)
      .forEach((note) => {
        const chip = document.createElement("span");
        chip.textContent = note;
        projectStage.notes.appendChild(chip);
      });

    if (stageLink) {
      projectStage.link.href = stageLink;
    }

    if (stageLinkLabel) {
      projectStage.link.innerHTML = `${stageLinkLabel} <span aria-hidden="true">&rarr;</span>`;
    }

    projectCases.forEach((projectCase) => {
      projectCase.classList.toggle("is-active", projectCase.contains(chapter));
    });

    projectChapters.forEach((item) => {
      item.classList.toggle("is-active", item === chapter);
    });
  };

  const setActiveSkillCard = (activeCard) => {
    skillCards.forEach((card) => {
      card.classList.toggle("is-active", card === activeCard);
    });
  };

  if (prefersReducedMotion) {
    body.classList.add("is-loaded");
    revealTargets.forEach((element) => element.classList.add("is-visible"));
    if (timeline) {
      timeline.classList.add("is-visible");
    }
  } else {
    requestAnimationFrame(() => {
      body.classList.add("is-loaded");
    });
  }

  if (skillCards.length > 0) {
    skillCards.forEach((card) => {
      card.addEventListener("pointerenter", () => setActiveSkillCard(card));
      card.addEventListener("pointerleave", () => setActiveSkillCard(null));
      card.addEventListener("focusin", () => setActiveSkillCard(card));
      card.addEventListener("focusout", () => setActiveSkillCard(null));
    });
  }

  if (navToggle) {
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.checked = false;
      });
    });
  }

  if (projectChapters.length > 0) {
    updateProjectStage(projectChapters[0]);
  }

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.18,
      },
    );

    revealTargets.forEach((element) => revealObserver.observe(element));
  }

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          const sectionId = entry.target.id;

          if (sectionId && sectionId !== "top") {
            setActiveNav(sectionId);
          }

          if (sectionId === "education" && timeline) {
            timeline.classList.add("is-visible");
          }
        });
      },
      {
        rootMargin: "-45% 0px -45% 0px",
        threshold: 0.01,
      },
    );

    sections.forEach((section) => sectionObserver.observe(section));

    if (projectChapters.length > 0) {
      const projectObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              updateProjectStage(entry.target);
            }
          });
        },
        {
          rootMargin: "0px 0px -52% 0px",
          threshold: 0.2,
        },
      );

      projectChapters.forEach((chapter) => projectObserver.observe(chapter));
    }
  }

  let scrollFrame = null;

  const updateScrollState = () => {
    scrollFrame = null;

    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const heroHeight = hero.offsetHeight || window.innerHeight;
    const heroProgress = Math.min(Math.max(scrollTop / (heroHeight * 0.75), 0), 1);
    const pageHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const pageProgress = Math.min(scrollTop / pageHeight, 1);

    root.style.setProperty("--hero-offset", `${-heroProgress * 16}px`);
    root.style.setProperty("--hero-opacity", `${1 - heroProgress * 0.12}`);
    root.style.setProperty("--scroll-progress", `${pageProgress}`);
    body.classList.toggle("is-scrolled", scrollTop > 12);
  };

  const requestScrollUpdate = () => {
    if (scrollFrame !== null) {
      return;
    }

    scrollFrame = window.requestAnimationFrame(updateScrollState);
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  requestScrollUpdate();
});