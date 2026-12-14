// Bright Layer — interactions
document.documentElement.classList.add("js");

// Year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Nav: background on scroll + mobile menu
const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav__toggle");

const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
document.querySelectorAll(".nav__links a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Reveal on scroll
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// Policy dropdown
const drop = document.querySelector(".nav__drop");
if (drop) {
  const dropBtn = drop.querySelector(".nav__drop-btn");
  const setDrop = (open) => {
    drop.classList.toggle("is-open", open);
    dropBtn.setAttribute("aria-expanded", String(open));
  };
  dropBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setDrop(!drop.classList.contains("is-open"));
  });
  document.addEventListener("click", (e) => { if (!drop.contains(e.target)) setDrop(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drop.classList.contains("is-open")) { setDrop(false); dropBtn.focus(); }
  });
}

// Plan buttons preselect the plan in the contact form
const planSelect = document.getElementById("planSelect");
document.querySelectorAll("[data-plan]").forEach((btn) =>
  btn.addEventListener("click", () => {
    if (planSelect) planSelect.value = btn.dataset.plan;
  })
);

// Contact form (only on the home page)
const form = document.getElementById("contactForm");
if (form) {
  // NOTE: there is no backend yet. Connect this to a form service
  // (e.g. Formspree, Netlify Forms) or your own API by setting FORM_ENDPOINT.
  const FORM_ENDPOINT = ""; // e.g. "https://formspree.io/f/xxxxxxx"
  const CONTACT_EMAIL = "hello@brightlayerweb.com"; // fallback used when no endpoint is set

  const status = form.querySelector(".form__status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.classList.remove("is-error");

    let valid = true;
    form.querySelectorAll("[required]").forEach((field) => {
      const ok = field.value.trim() && field.checkValidity();
      field.classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) {
      status.textContent = "Please fill in your name, a valid email and a short message.";
      status.classList.add("is-error");
      return;
    }

    const data = new FormData(form);
    const services = data.getAll("service").join(", ") || "Not specified";

    if (FORM_ENDPOINT) {
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error();
        form.reset();
        status.textContent = "Thanks! Your message is on its way — we'll reply within one business day.";
      } catch {
        status.textContent = "Something went wrong. Please email us directly.";
        status.classList.add("is-error");
      }
      return;
    }

    // Fallback: open the visitor's email app with the details filled in
    const body =
      `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nCompany: ${data.get("company") || "-"}\n` +
      `Services: ${services}\nPlan: ${data.get("plan") || "Not sure yet"}\n\n${data.get("message")}`;
    window.location.href =
      `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("New project enquiry")}&body=${encodeURIComponent(body)}`;
    status.textContent = "Opening your email app to send the details…";
  });

  form.addEventListener("input", (e) => e.target.classList.remove("is-invalid"));
}
