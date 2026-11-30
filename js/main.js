(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const mobileNav = document.querySelector(".nav-mobile");

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll('.nav-item-dropdown').forEach((dropdown) => {
    const button = dropdown.querySelector('button');
    if (!button) return;
    button.setAttribute('aria-expanded', 'false');
    const close = () => { dropdown.classList.remove('is-open'); button.setAttribute('aria-expanded', 'false'); };
    button.addEventListener('click', () => {
      const open = dropdown.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', event => { if (!dropdown.contains(event.target)) close(); });
    dropdown.addEventListener('keydown', event => { if (event.key === 'Escape') { close(); button.focus(); } });
    dropdown.addEventListener('focusout', event => { if (!dropdown.contains(event.relatedTarget)) close(); });
  });

  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const wasOpen = item.classList.contains("is-open");
      item.closest(".faq-list")?.querySelectorAll(".faq-item").forEach((el) => {
        el.classList.remove("is-open");
        el.querySelector(".faq-question")?.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  const form = document.querySelector("#register-form");
  const success = document.querySelector(".form-success");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      try {
        const key = "grounds-registrations";
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        existing.push({ ...data, at: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify(existing));
      } catch (_) {
        /* localStorage unavailable */
      }
      form.reset();
      if (success) {
        success.classList.add("is-visible");
        success.textContent =
          "Thank you. Your interest has been recorded. We will send floor plans, prices and payment details when they are released.";
      }
    });
  }
})();
