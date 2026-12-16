// Mobile menu
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });
  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Menu";
    })
  );
}

// Header turns solid once the page scrolls past the top
const header = document.querySelector(".site-header");

if (header) {
  const update = () => header.classList.toggle("solid", window.scrollY > 40);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

// Fade sections in as they scroll into view
const reveals = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in"));
}

// Gallery lightbox with previous / next
const box = document.querySelector(".lightbox");
const links = [...document.querySelectorAll(".gallery a")];

if (box && links.length) {
  const img = box.querySelector("img");
  const count = box.querySelector(".lb-count");
  let index = 0;

  const show = (i) => {
    index = (i + links.length) % links.length;
    img.src = links[index].href;
    img.alt = links[index].querySelector("img").alt;
    count.textContent = `${index + 1} / ${links.length}`;
  };
  const open = (i) => {
    show(i);
    box.classList.add("open");
    box.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    box.classList.remove("open");
    box.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    img.removeAttribute("src");
  };

  links.forEach((a, i) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      open(i);
    })
  );
  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", () => show(index - 1));
  box.querySelector(".lb-next").addEventListener("click", () => show(index + 1));
  box.addEventListener("click", (e) => {
    if (e.target === box) close();
  });
  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });

  // Swipe on phones
  let startX = null;
  box.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
  box.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
}

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Live crypto prices on the Ventures page (the strip stays hidden if prices can't load)
const ticker = document.querySelector("[data-ticker]");

if (ticker) {
  const ids = { bitcoin: "btc", ethereum: "eth", solana: "sol" };
  const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((data) => {
      Object.entries(ids).forEach(([id, key]) => {
        const el = ticker.querySelector(`[data-coin="${key}"]`);
        if (el && data[id]) el.textContent = fmt.format(data[id].usd);
      });
      ticker.hidden = false;
    })
    .catch(() => {});
}

// PiRate in a minute: scene cards jump the film to their moment and play it
const film = document.getElementById("pirate-film");

if (film) {
  document.querySelectorAll("[data-seek]").forEach((card) =>
    card.addEventListener("click", () => {
      const go = () => {
        film.currentTime = Number(card.dataset.seek);
        film.play().catch(() => {});
      };
      if (film.readyState >= 1) go();
      else film.addEventListener("loadedmetadata", go, { once: true });
      film.scrollIntoView({ behavior: "smooth", block: "center" });
    })
  );
}

// PiRate launch kit: share each video straight to WhatsApp or Instagram where the phone allows it
const shareCards = document.querySelectorAll(".share-card");

if (shareCards.length) {
  const say = (card, msg) => {
    const el = card.querySelector(".share-status");
    if (el) el.textContent = msg;
  };
  const copy = (text) =>
    navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error("no clipboard"));
  const files = {};

  shareCards.forEach((card) => {
    const text = card.dataset.text;
    const link = `${location.origin}${location.pathname}#${card.id}`;
    const wa = card.querySelector("[data-whatsapp]");
    if (wa) wa.href = `https://wa.me/?text=${encodeURIComponent(text)}`;

    // Fetch the video once, so a second tap can share it straight away
    const getFile = () => {
      if (!files[card.id]) {
        files[card.id] = fetch(card.dataset.video)
          .then((r) => (r.ok ? r.blob() : Promise.reject(new Error("fetch failed"))))
          .then((b) => new File([b], card.dataset.file, { type: "video/mp4" }));
      }
      return files[card.id];
    };
    const canShareFiles = () => {
      try {
        return !!(navigator.canShare && navigator.canShare({ files: [new File([""], "x.mp4", { type: "video/mp4" })] }));
      } catch (e) {
        return false;
      }
    };

    const btn = card.querySelector("[data-share]");
    if (btn) {
      if (canShareFiles()) card.addEventListener("pointerenter", getFile, { once: true });
      btn.addEventListener("click", async () => {
        if (canShareFiles()) {
          say(card, "Getting the video ready…");
          try {
            const file = await getFile();
            await navigator.share({ files: [file], text });
            say(card, "Thank you for sharing!");
          } catch (e) {
            if (e.name === "AbortError") say(card, "");
            else if (e.name === "NotAllowedError") say(card, "Ready. Tap Share video again to send it.");
            else say(card, "Couldn’t share the video here. Try Download instead.");
          }
        } else if (navigator.share) {
          try {
            await navigator.share({ title: "PiRate", text, url: link });
          } catch (e) {
            /* closed the share sheet */
          }
        } else {
          copy(`${text}\n${link}`).then(
            () => say(card, "Link copied. Paste it into a chat, or use Download to post the video."),
            () => say(card, "Use Download, then post the video from WhatsApp or Instagram.")
          );
        }
      });
    }

    const cp = card.querySelector("[data-copy]");
    if (cp) cp.addEventListener("click", () => copy(link).then(() => say(card, "Link copied."), () => say(card, link)));
  });

  const capBtn = document.querySelector("[data-copy-caption]");
  if (capBtn) {
    capBtn.addEventListener("click", () =>
      copy(document.getElementById("share-caption").textContent).then(
        () => (capBtn.textContent = "Caption copied ✓"),
        () => (capBtn.textContent = "Select the text to copy it")
      )
    );
  }
}
