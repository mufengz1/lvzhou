(function () {
  "use strict";

  /* 现实世界日期：按访问当天的真实日期显示。 */
  const dateEl = document.getElementById("today-date");
  if (dateEl) {
    const now = new Date();
    dateEl.textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  }

  /* 站内检索：公开检索 20200223 会打开陵安大学失踪事件调查通报。 */
  const searchForm = document.getElementById("site-search");
  const searchInput = document.getElementById("search-input");
  const searchStatus = document.getElementById("search-status");
  const searchable = Array.from(document.querySelectorAll("[data-search]"));
  const INVESTIGATION_CODE = "20200223";
  const INVESTIGATION_URL = "investigation.html";

  function normalizeSearchCode(value) {
    const raw = String(value || "").trim();
    const compact = raw.replace(/[\s.\-/年月日]/g, "");
    if (/^\d{8}$/.test(compact)) return compact;

    const date = raw.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    if (date) {
      return date[1] + date[2].padStart(2, "0") + date[3].padStart(2, "0");
    }
    return compact;
  }

  function resetSearchResults() {
    searchable.forEach((element) => {
      element.hidden = false;
    });
    if (searchStatus) {
      searchStatus.classList.remove("is-visible");
      searchStatus.textContent = "";
    }
  }

  function openInvestigation() {
    if (searchStatus) {
      searchStatus.textContent = "正在打开公开调查档案……";
      searchStatus.classList.add("is-visible");
    }
    window.location.href = INVESTIGATION_URL;
  }

  function runSearch() {
    if (!searchInput) return;

    const raw = searchInput.value.trim();
    if (!raw) {
      resetSearchResults();
      return;
    }

    if (normalizeSearchCode(raw) === INVESTIGATION_CODE) {
      openInvestigation();
      return;
    }

    if (!searchStatus) return;
    const query = raw.toLowerCase();
    let matched = 0;
    searchable.forEach((element) => {
      const hit = (element.dataset.search || "").toLowerCase().includes(query);
      element.hidden = !hit;
      if (hit) matched += 1;
    });

    if (!matched) {
      resetSearchResults();
      return;
    }

    searchStatus.textContent = `找到 ${matched} 条与“${raw}”相关的公开信息。`;
    searchStatus.classList.add("is-visible");
  }

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      runSearch();
    });
    searchInput.addEventListener("input", runSearch);

    /* 防止脚本加载晚于用户输入：页面载入后补查一次。 */
    if (normalizeSearchCode(searchInput.value) === INVESTIGATION_CODE) {
      openInvestigation();
    }
  }

  /* 新闻/公告弹窗。 */
  const modal = document.getElementById("site-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalMeta = document.getElementById("modal-meta");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");

  function openModal(trigger) {
    if (!modal || !modalTitle || !modalMeta || !modalBody) return;
    modalTitle.textContent = trigger.dataset.modalTitle || "";
    modalMeta.textContent = trigger.dataset.modalMeta || "";
    modalBody.innerHTML = "";
    (trigger.dataset.modalBody || "").split("\\n\\n").forEach((paragraph) => {
      if (!paragraph.trim()) return;
      const p = document.createElement("p");
      p.textContent = paragraph.trim();
      modalBody.appendChild(p);
    });
    modal.hidden = false;
    modalClose?.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
  }

  document.querySelectorAll("[data-modal-title]").forEach((trigger) => {
    trigger.addEventListener("click", () => openModal(trigger));
  });

  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  /* 点击导航时更新 active。 */
  const navLinks = Array.from(document.querySelectorAll(".nav-inner a"));
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => item.classList.remove("is-active"));
      link.classList.add("is-active");
    });
  });
})();
