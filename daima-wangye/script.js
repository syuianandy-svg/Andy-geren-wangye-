/**
 * 作品列表 — 在此添加/修改你的视频
 * video → 本地 mp4，或 YouTube 链接 / embed 地址
 *         YouTube 频道: https://www.youtube.com/@lin煜菁
 */
const VIDEOS = [
  {
    title: "26DCN",
    video: "assets/videos/26DCN.mp4",
    thumb: "assets/thumbnails/26DCN.jpg",
  },
  {
    title: "Marketing 1",
    video: "assets/videos/Marketing 1.mp4",
    thumb: "assets/thumbnails/Marketing 1.jpg",
  },
  {
    title: "0529-1",
    video: "assets/videos/0529-1.mp4",
    thumb: "assets/thumbnails/0529-1.jpg",
  },
  {
    title: "OceanDisk",
    video: "assets/videos/OceanDisk—0511-1.mp4",
    thumb: "assets/thumbnails/OceanDisk—0511-1.jpg",
  },
  {
    title: "Beatbot E1",
    video: "assets/videos/Beatbot_E1.mp4",
    thumb: "assets/thumbnails/Beatbot_E1.jpg",
  },
  {
    title: "BURBERRY 30S",
    video: "assets/videos/BURBERRY_30S_16X9.m4v",
    thumb: "assets/thumbnails/BURBERRY_30S_16X9.jpg",
  },
  {
    title: "D51",
    video: "assets/videos/D51.mp4",
    thumb: "assets/thumbnails/D51.jpg",
  },
];

/** 社交链接 — 把 url 改成你的主页地址；phone / email 点击图标显示 */
const SOCIAL_LINKS = {
  phone: "",
  youtube: "https://www.youtube.com/@lin煜菁",
  xiaohongshu: "https://xhslink.com/m/9pvglh5E9os",
  douyin: "https://www.douyin.com/user/self?from_tab_name=main",
  email: "",
};

const CONTACT_DETAILS = {
  phone: { label: "手机号码", value: "15889282533", href: "tel:15889282533" },
  email: { label: "邮箱", value: "740847401@qq.com", href: "mailto:740847401@qq.com" },
};

const THUMB_GRADIENTS = [
  "linear-gradient(135deg, #1e3a5f, #312e81)",
  "linear-gradient(135deg, #312e81, #581c87)",
  "linear-gradient(135deg, #0e7490, #1e3a5f)",
  "linear-gradient(135deg, #1e40af, #7c3aed)",
  "linear-gradient(135deg, #4c1d95, #0e7490)",
  "linear-gradient(135deg, #0369a1, #6d28d9)",
  "linear-gradient(135deg, #3730a3, #0891b2)",
  "linear-gradient(135deg, #1d4ed8, #a21caf)",
  "linear-gradient(135deg, #0c4a6e, #5b21b6)",
  "linear-gradient(135deg, #164e63, #4338ca)",
  "linear-gradient(135deg, #1e3a8a, #be185d)",
  "linear-gradient(135deg, #134e4a, #4f46e5)",
];

const header = document.getElementById("header");
const navToggle = document.getElementById("navToggle");
const nav = document.getElementById("nav");
const navLinks = document.querySelectorAll(".nav-link");
const videoSlider = document.getElementById("videoSlider");
const sliderPrev = document.getElementById("sliderPrev");
const sliderNext = document.getElementById("sliderNext");
const modal = document.getElementById("videoModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
const modalMediaWrap = document.getElementById("modalMediaWrap");
const modalTitle = document.getElementById("modalTitle");

function escapeAttr(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function isYouTubeUrl(url) {
  return /youtube\.com|youtu\.be/i.test(url);
}

function toYouTubeEmbed(url) {
  const params = "autoplay=1&rel=0";
  if (/youtube\.com\/embed\//i.test(url)) {
    return url.includes("?") ? `${url}&${params}` : `${url}?${params}`;
  }

  let id = "";
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      id = u.pathname.replace(/^\//, "").split("/")[0];
    } else {
      id = u.searchParams.get("v") || u.pathname.match(/\/embed\/([^/?]+)/)?.[1] || "";
    }
  } catch {
    return url;
  }

  return id ? `https://www.youtube.com/embed/${id}?${params}` : url;
}

function createModalIframe(src, title) {
  const iframe = document.createElement("iframe");
  iframe.src = src;
  iframe.width = "100%";
  iframe.height = "100%";
  iframe.frameBorder = "0";
  iframe.allowFullscreen = true;
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.title = title;
  iframe.className = "modal-iframe";
  return iframe;
}

function createModalVideo(src) {
  const video = document.createElement("video");
  video.src = src;
  video.controls = true;
  video.playsInline = true;
  video.className = "modal-video";
  return video;
}

function renderVideoCards() {
  if (!videoSlider) return;

  videoSlider.innerHTML = VIDEOS.map((v, i) => {
    const grad = THUMB_GRADIENTS[i % THUMB_GRADIENTS.length];
    const video = escapeAttr(v.video);
    const thumb = escapeAttr(v.thumb);
    const title = escapeAttr(v.title);
    return `
    <article class="video-card" data-video="${video}" data-title="${title}" tabindex="0" role="button" aria-label="播放 ${title}">
      <div class="video-card-thumb" style="background: ${grad}">
        <img src="${thumb}" alt="${title}" loading="lazy" onerror="this.style.display='none'">
        <div class="video-card-play">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </div>
      </div>
      <div class="video-card-info">
        <h3 class="video-card-title">${title}</h3>
      </div>
    </article>`;
  }).join("");

  document.querySelectorAll(".video-card").forEach((card) => {
    card.addEventListener("click", () => openModal(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card);
      }
    });
  });
}

function openModal(card) {
  const videoSrc = card.dataset.video;
  const title = card.dataset.title;
  modalTitle.textContent = title;
  modalMediaWrap.innerHTML = "";

  if (isYouTubeUrl(videoSrc)) {
    modalMediaWrap.appendChild(createModalIframe(toYouTubeEmbed(videoSrc), title));
  } else {
    const video = createModalVideo(videoSrc);
    modalMediaWrap.appendChild(video);
    requestAnimationFrame(() => video.play().catch(() => {}));
  }

  modal.removeAttribute("hidden");
  requestAnimationFrame(() => modal.classList.add("open"));
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("open");
  modalMediaWrap.innerHTML = "";
  document.body.style.overflow = "";
  setTimeout(() => modal.setAttribute("hidden", ""), 300);
}

modalClose?.addEventListener("click", closeModal);
modalBackdrop?.addEventListener("click", closeModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal?.classList.contains("open")) closeModal();
});

let isDragging = false;
let startX = 0;
let scrollLeft = 0;

videoSlider?.addEventListener("mousedown", (e) => {
  isDragging = true;
  videoSlider.classList.add("dragging");
  startX = e.pageX - videoSlider.offsetLeft;
  scrollLeft = videoSlider.scrollLeft;
});

videoSlider?.addEventListener("mouseleave", () => {
  isDragging = false;
  videoSlider.classList.remove("dragging");
});

videoSlider?.addEventListener("mouseup", () => {
  isDragging = false;
  videoSlider.classList.remove("dragging");
});

videoSlider?.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  e.preventDefault();
  const x = e.pageX - videoSlider.offsetLeft;
  videoSlider.scrollLeft = scrollLeft - (x - startX) * 1.2;
});

videoSlider?.addEventListener(
  "wheel",
  (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      videoSlider.scrollLeft += e.deltaY;
    }
  },
  { passive: false }
);

let touchStartX = 0;
videoSlider?.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.touches[0].clientX;
    scrollLeft = videoSlider.scrollLeft;
  },
  { passive: true }
);

videoSlider?.addEventListener(
  "touchmove",
  (e) => {
    const dx = touchStartX - e.touches[0].clientX;
    videoSlider.scrollLeft = scrollLeft + dx;
  },
  { passive: true }
);

sliderPrev?.addEventListener("click", () => {
  videoSlider.scrollBy({ left: -300, behavior: "smooth" });
});

sliderNext?.addEventListener("click", () => {
  videoSlider.scrollBy({ left: 300, behavior: "smooth" });
});

window.addEventListener("scroll", () => {
  header?.classList.toggle("scrolled", window.scrollY > 40);
});

navToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  navToggle.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", open);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    nav?.classList.remove("open");
    navToggle?.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
  });
});

document.querySelectorAll(".reveal").forEach((el) => {
  new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  ).observe(el);
});

const sections = document.querySelectorAll("section[id]");
sections.forEach((s) => {
  new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { threshold: 0.35 }
  ).observe(s);
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const href = anchor.getAttribute("href");
    if (!href || href === "#") return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

document.querySelectorAll(".hero-media-video video").forEach((v) => {
  const parent = v.closest(".hero-media");
  parent?.addEventListener("mouseenter", () => v.play().catch(() => {}));
  parent?.addEventListener("mouseleave", () => {
    v.pause();
    v.currentTime = 0;
  });
});

const SOCIAL_ICONS = {
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  youtube: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
  xiaohongshu: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.405 9.879c.002.016.01.02.07.019h.725a.797.797 0 0 0 .78-.972.794.794 0 0 0-.884-.618.795.795 0 0 0-.692.794c0 .101-.002.666.001.777zm-11.509 4.808c-.203.001-1.353.004-1.685.003a2.528 2.528 0 0 1-.766-.126.025.025 0 0 0-.03.014L7.7 16.127a.025.025 0 0 0 .01.032c.111.06.336.124.495.124.66.01 1.32.002 1.981 0 .01 0 .02-.006.023-.015l.712-1.545a.025.025 0 0 0-.024-.036zM.477 9.91c-.071 0-.076.002-.076.01a.834.834 0 0 0-.01.08c-.027.397-.038.495-.234 3.06-.012.24-.034.389-.135.607-.026.057-.033.042.003.112.046.092.681 1.523.787 1.74.008.015.011.02.017.02.008 0 .033-.026.047-.044.147-.187.268-.391.371-.606.306-.635.44-1.325.486-1.706.014-.11.021-.22.03-.33l.204-2.616.022-.293c.003-.029 0-.033-.03-.034zm7.203 3.757a1.427 1.427 0 0 1-.135-.607c-.004-.084-.031-.39-.235-3.06a.443.443 0 0 0-.01-.082c-.004-.011-.052-.008-.076-.008h-1.48c-.03.001-.034.005-.03.034l.021.293c.076.982.153 1.964.233 2.946.05.4.186 1.085.487 1.706.103.215.223.419.37.606.015.018.037.051.048.049.02-.003.742-1.642.804-1.765.036-.07.03-.055.003-.112zm3.861-.913h-.872a.126.126 0 0 1-.116-.178l1.178-2.625a.025.025 0 0 0-.023-.035l-1.318-.003a.148.148 0 0 1-.135-.21l.876-1.954a.025.025 0 0 0-.023-.035h-1.56c-.01 0-.02.006-.024.015l-.926 2.068c-.085.169-.314.634-.399.938a.534.534 0 0 0-.02.191.46.46 0 0 0 .23.378.981.981 0 0 0 .46.119h.59c.041 0-.688 1.482-.834 1.972a.53.53 0 0 0-.023.172.465.465 0 0 0 .23.398c.15.092.342.12.475.12l1.66-.001c.01 0 .02-.006.023-.015l.575-1.28a.025.025 0 0 0-.024-.035zm-6.93-4.937H3.1a.032.032 0 0 0-.034.033c0 1.048-.01 2.795-.01 6.829 0 .288-.269.262-.28.262h-.74c-.04.001-.044.004-.04.047.001.037.465 1.064.555 1.263.01.02.03.033.051.033.157.003.767.009.938-.014.153-.02.3-.06.438-.132.3-.156.49-.419.595-.765.052-.172.075-.353.075-.533.002-2.33 0-4.66-.007-6.991a.032.032 0 0 0-.032-.032zm11.784 6.896c0-.014-.01-.021-.024-.022h-1.465c-.048-.001-.049-.002-.05-.049v-4.66c0-.072-.005-.07.07-.07h.863c.08 0 .075.004.075-.074V8.393c0-.082.006-.076-.08-.076h-3.5c-.064 0-.075-.006-.075.073v1.445c0 .083-.006.077.08.077h.854c.075 0 .07-.004.07.07v4.624c0 .095.008.084-.085.084-.37 0-1.11-.002-1.304 0-.048.001-.06.03-.06.03l-.697 1.519s-.014.025-.008.036c.006.01.013.008.058.008 1.748.003 3.495.002 5.243.002.03-.001.034-.006.035-.033v-1.539zm4.177-3.43c0 .013-.007.023-.02.024-.346.006-.692.004-1.037.004-.014-.002-.022-.01-.022-.024-.005-.434-.007-.869-.01-1.303 0-.072-.006-.071.07-.07l.733-.003c.041 0 .081.002.12.015.093.025.16.107.165.204.006.431.002 1.153.001 1.153zm2.67.244a1.953 1.953 0 0 0-.883-.222h-.18c-.04-.001-.04-.003-.042-.04V10.21c0-.132-.007-.263-.025-.394a1.823 1.823 0 0 0-.153-.53 1.533 1.533 0 0 0-.677-.71 2.167 2.167 0 0 0-1-.258c-.153-.003-.567 0-.72 0-.07 0-.068.004-.068-.065V7.76c0-.031-.01-.041-.046-.039H17.93s-.016 0-.023.007c-.006.006-.008.012-.008.023v.546c-.008.036-.057.015-.082.022h-.95c-.022.002-.028.008-.03.032v1.481c0 .09-.004.082.082.082h.913c.082 0 .072.128.072.128V11.19s.003.117-.06.117h-1.482c-.068 0-.06.082-.06.082v1.445s-.01.068.064.068h1.457c.082 0 .076-.006.076.079v3.225c0 .088-.007.081.082.081h1.43c.09 0 .082.007.082-.08v-3.27c0-.029.006-.035.033-.035l2.323-.003c.098 0 .191.02.28.061a.46.46 0 0 1 .274.407c.008.395.003.79.003 1.185 0 .259-.107.367-.33.367h-1.218c-.023.002-.029.008-.028.033.184.437.374.871.57 1.303a.045.045 0 0 0 .04.026c.17.005.34.002.51.003.15-.002.517.004.666-.01a2.03 2.03 0 0 0 .408-.075c.59-.18.975-.698.976-1.313v-1.981c0-.128-.01-.254-.034-.38 0 .078-.029-.641-.724-.998z"/></svg>`,
  douyin: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
};

const SOCIAL_LABELS = {
  phone: "电话",
  youtube: "YouTube",
  xiaohongshu: "小红书",
  douyin: "抖音",
  email: "邮箱",
};

function showContactReveal(key) {
  const el = document.getElementById("contactReveal");
  const info = CONTACT_DETAILS[key];
  if (!el || !info) return;

  el.innerHTML = `<span class="contact-reveal-label">${info.label}</span><a href="${escapeAttr(info.href)}">${escapeAttr(info.value)}</a>`;
  el.hidden = false;
  el.classList.add("visible");
}

function renderSocialLinks() {
  const container = document.getElementById("socialLinks");
  if (!container) return;

  container.innerHTML = Object.entries(SOCIAL_LINKS)
    .map(([key, url]) => {
      if (CONTACT_DETAILS[key]) {
        return `
      <button type="button" class="social-btn" data-contact="${key}" title="${SOCIAL_LABELS[key]}" aria-label="${SOCIAL_LABELS[key]}">
        ${SOCIAL_ICONS[key]}
      </button>`;
      }

      const hasLink = Boolean(url);
      const href = hasLink ? url : "#";
      const external = hasLink && /^https?:\/\//i.test(url);
      const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
      const cls = hasLink ? "social-btn" : "social-btn is-disabled";
      return `
      <a href="${escapeAttr(href)}" class="${cls}" title="${SOCIAL_LABELS[key]}" aria-label="${SOCIAL_LABELS[key]}"${hasLink ? "" : ' aria-disabled="true" tabindex="-1"'}${attrs}>
        ${SOCIAL_ICONS[key]}
      </a>`;
    })
    .join("");

  container.querySelectorAll("[data-contact]").forEach((btn) => {
    btn.addEventListener("click", () => showContactReveal(btn.dataset.contact));
  });
}

renderVideoCards();
renderSocialLinks();
