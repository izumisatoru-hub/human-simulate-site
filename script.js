const menuButton = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-nav]");

if (menuButton && navigation) {
  menuButton.closest(".site-header__utility").classList.add("is-enhanced");
  const setMenuState = (isOpen) => {
    menuButton.setAttribute("aria-expanded", String(isOpen));
    navigation.classList.toggle("is-open", isOpen);
    document.documentElement.classList.toggle("is-menu-open", isOpen);
  };

  const closeMenu = () => setMenuState(false);

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    setMenuState(!isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuButton.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
      closeMenu();
    }
  });

  const desktopMedia = window.matchMedia("(min-width: 781px)");
  const handleBreakpointChange = (event) => {
    if (event.matches) {
      closeMenu();
    }
  };

  if (typeof desktopMedia.addEventListener === "function") {
    desktopMedia.addEventListener("change", handleBreakpointChange);
  } else {
    desktopMedia.addListener(handleBreakpointChange);
  }
}

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const showcase = document.querySelector("[data-showcase]");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

if (showcase) {
  const slides = [...showcase.querySelectorAll("[data-slide]")];
  const selectors = [...showcase.querySelectorAll("[data-slide-select]")];
  const counter = showcase.querySelector("[data-slide-number]");
  const liveRegion = counter.closest("[aria-live]");
  const autoplayButton = showcase.querySelector("[data-autoplay]");
  const backgrounds = [...showcase.querySelectorAll("[data-atmosphere]")];
  const duration = 7500;
  let activeIndex = 0;
  let backgroundIndex = 0;
  let autoplayEnabled = !motionPreference.matches;
  let hoverPaused = false;
  let focusPaused = false;
  let inView = true;
  let timer;
  let fade;

  showcase.style.setProperty("--slide-duration", `${duration}ms`);
  showcase.querySelector(".showcase__selectors").hidden = false;
  showcase.querySelector("[data-slide-controls]").hidden = false;
  backgrounds[0].style.backgroundImage = `url("${slides[0].querySelector("img").src}")`;

  const settleSlides = () => {
    if (fade) {
      fade.onfinish = null;
      fade.cancel();
      fade = null;
    }
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      // Keep the inactive captions in layout, but out of focus and the accessibility tree.
      slide.hidden = false;
      slide.inert = !active;
      slide.setAttribute("aria-hidden", String(!active));
      slide.classList.remove("is-leaving");
      slide.querySelectorAll("a").forEach((link) => {
        link.tabIndex = active ? 0 : -1;
      });
      selectors[slideIndex].setAttribute("aria-pressed", String(active));
    });
  };

  const selectSlide = (index) => {
    if (index === activeIndex) return;
    const previous = slides[activeIndex];
    activeIndex = index;
    settleSlides();
    const image = slides[index].querySelector("img");
    image.loading = "eager";
    backgroundIndex = (backgroundIndex + 1) % backgrounds.length;
    backgrounds[backgroundIndex].style.backgroundImage = `url("${image.src}")`;
    backgrounds.forEach((layer, layerIndex) => {
      layer.classList.toggle("is-current", layerIndex === backgroundIndex);
    });
    counter.textContent = String(index + 1).padStart(2, "0");

    // Keep the incoming slide opaque underneath; two fading layers expose the stage.
    if (!motionPreference.matches && typeof previous.animate === "function") {
      previous.classList.add("is-leaving");
      const leaving = previous.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "ease-out", fill: "forwards" });
      fade = leaving;
      leaving.onfinish = () => {
        if (fade !== leaving) return;
        previous.classList.remove("is-leaving");
        leaving.cancel();
        fade = null;
      };
    }
  };

  // Pause while a visitor is interacting, or while the feature is out of view.
  const syncPlayback = () => {
    const playing = autoplayEnabled && !motionPreference.matches && !hoverPaused && !focusPaused && !document.hidden && inView;
    showcase.dataset.playing = String(playing);
    autoplayButton.setAttribute("aria-pressed", String(autoplayEnabled));
    autoplayButton.hidden = motionPreference.matches;
    liveRegion.setAttribute("aria-live", playing ? "off" : "polite");
    if (!playing) {
      window.clearTimeout(timer);
      timer = undefined;
    } else if (timer === undefined) {
      timer = window.setTimeout(() => {
        timer = undefined;
        selectSlide((activeIndex + 1) % slides.length);
        syncPlayback();
      }, duration);
    }
  };

  const chooseSlide = (index) => {
    autoplayEnabled = false;
    syncPlayback();
    selectSlide(index);
  };

  selectors.forEach((button, index) => {
    button.addEventListener("click", () => chooseSlide(index));
    button.addEventListener("keydown", (event) => {
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % slides.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + slides.length) % slides.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = slides.length - 1;
      else return;
      event.preventDefault();
      chooseSlide(next);
      selectors[next].focus();
    });
  });

  showcase.querySelectorAll("[data-slide-step]").forEach((button) => {
    button.addEventListener("click", () => {
      chooseSlide((activeIndex + Number(button.dataset.slideStep) + slides.length) % slides.length);
    });
  });
  autoplayButton.addEventListener("click", () => {
    autoplayEnabled = !autoplayEnabled;
    // An explicit start overrides this interaction, not future entries or focus changes.
    if (autoplayEnabled) hoverPaused = focusPaused = false;
    syncPlayback();
  });
  showcase.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hoverPaused = true;
    syncPlayback();
  });
  showcase.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    hoverPaused = false;
    syncPlayback();
  });
  showcase.addEventListener("focusin", () => {
    focusPaused = true;
    syncPlayback();
  });
  showcase.addEventListener("focusout", (event) => {
    if (showcase.contains(event.relatedTarget)) return;
    focusPaused = false;
    syncPlayback();
  });
  document.addEventListener("visibilitychange", syncPlayback);
  if ("IntersectionObserver" in window) {
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    visibilityObserver.observe(showcase);
  }
  const updateMotion = () => {
    if (motionPreference.matches) autoplayEnabled = false;
    settleSlides();
    syncPlayback();
  };
  motionPreference.addEventListener("change", updateMotion);
  settleSlides();
  syncPlayback();
}

const galleries = document.querySelectorAll(".work-card__gallery");
if (galleries.length && typeof HTMLDialogElement !== "undefined" && HTMLDialogElement.prototype.showModal) {
  const english = document.documentElement.lang.toLowerCase().startsWith("en");
  const dialog = document.createElement("dialog");
  dialog.className = "gallery-dialog";
  dialog.setAttribute("aria-label", english ? "Image viewer" : "画像の拡大表示");
  const control = (name, symbol, label) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `gallery-dialog__${name}`;
    button.textContent = symbol;
    button.setAttribute("aria-label", label);
    return button;
  };
  const close = control("close", "×", english ? "Close" : "閉じる");
  close.autofocus = true;
  const image = document.createElement("img");
  image.className = "gallery-dialog__image";
  const caption = document.createElement("p");
  caption.className = "gallery-dialog__caption";
  caption.setAttribute("aria-live", "polite");
  const prev = control("prev", "‹", english ? "Previous image" : "前の画像");
  const next = control("next", "›", english ? "Next image" : "次の画像");
  dialog.append(close, image, caption, prev, next);
  document.body.append(dialog);

  let group;
  let index;
  let opener;
  const showImage = (position) => {
    index = (position + group.length) % group.length;
    const source = group[index];
    image.alt = source.alt;
    image.src = source.currentSrc || source.src;
    const label = source.closest(".media-thumb")?.querySelector(".media-thumb__label");
    caption.textContent = `${index + 1} / ${group.length}　${label?.textContent.trim() || source.alt}`;
  };
  galleries.forEach((gallery) => {
    const images = [...gallery.querySelectorAll(".media-frame img")];
    images.forEach((source, position) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-open";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", english ? `Enlarge: ${source.alt}` : `拡大：${source.alt}`);
      source.replaceWith(button);
      button.append(source);
      button.addEventListener("click", () => {
        opener = button;
        group = images;
        showImage(position);
        dialog.showModal();
      });
    });
  });
  prev.addEventListener("click", () => showImage(index - 1));
  next.addEventListener("click", () => showImage(index + 1));
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showImage(index + (event.key === "ArrowLeft" ? -1 : 1));
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) opener?.focus({ preventScroll: true });
  });
}

// Only below-the-fold elements are hidden, and only after an observer is ready.
if (!motionPreference.matches) {
  document.documentElement.classList.add("has-motion");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -24px 0px", threshold: 0 });
    document.querySelectorAll(".section__head, .work-card, .about-panel, .link-card, .guideline-card, .recruit-card").forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      revealObserver.observe(element);
      element.classList.add("will-reveal");
    });
    motionPreference.addEventListener("change", (event) => {
      if (!event.matches) return;
      revealObserver.disconnect();
      document.querySelectorAll(".will-reveal").forEach((element) => element.classList.add("is-revealed"));
    });
  }
}
