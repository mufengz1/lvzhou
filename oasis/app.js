/* =========================================================
   绿洲 · OASIS — preview portal logic
   ---------------------------------------------------------
   这是一个纯前端预览。准入码只用于剧情演示，不具备任何
   真实安全性；正式上线前请改成服务端验证。
   ========================================================= */

"use strict";

const CONFIG = {
  parallelCode: "1129",
  realCode: "0820",
  realUrl: "real.html",
  badCode: "0417",
  badEndingUrl: "bad-ending.html",
  badJumpscare: "img/bad-jumpscare.jpg",
  badJumpscareMs: 2000,
  sessionKey: "oasis_access_v2",
  siteTitle: "绿洲 · OASIS",
  portalTitle: "绿洲 · 内部信息门户"
};

/* 网站日期：现实每过一天，站内日期增加一天。
   2026-11-29 对应站内 2029-01-23。 */
const SITE_DATE_START = { year: 2029, month: 1, day: 23 };
const SITE_DATE_EPOCH = Date.UTC(2026, 10, 29);

const NOTICES = [
  {
    date: "2028年7月13日",
    tag: "终局公告",
    title: "灵异时代于2028年7月13日彻底结束",
    body: `
      <p>2028 年 7 月 13 日，绿洲确认：江沉在最终行动中彻底封印了那片灵异世界的核心，灵异时代宣告彻底结束。</p>
      <p>行动结束后，江沉未再出现在任何公开记录中。绿洲已停止对诡域核心的主动接触，转入善后与封存阶段。</p>
      <p>本公告为灵异时代结束后的第一份公开通告。</p>
    `
  },
  {
    date: "2028年6月",
    tag: "讣告",
    title: "江镇国与渊主战斗死亡",
    body: `
      <p>2028 年 6 月，江镇国在阻击渊主的战斗中死亡。战斗持续了十一个小时，渊主遭受重创后撤离。</p>
      <p>江镇国是绿洲最高领导人，生前负责诡域应急处突与怨渊会专项调查，牺牲时仍在第一线。</p>
      <p>关于渊主残余势力的清剿，绿洲将不再另行公开。</p>
    `
  },
  {
    date: "2026年11月30日",
    tag: "时代通告",
    title: "灵异时代彻底降临",
    body: `
      <p>2026 年 11 月 30 日，全国多处诡域同时苏醒，灵异时代被确认彻底降临。</p>
      <p>同日，绿洲由“应急救援与灾害防控”部门转入战时序列，成为国家层面唯一的官方异能管理机构。</p>
      <p>对外，绿洲仍是应急救援部门。对内，它负责管理诡域、异能者，以及怨渊会相关事件。</p>
    `
  }
];

const ENDING = {
  lines: [
    "所有提示词已确认。",
    "你已到达绿洲的最后一层。",
    "这里没有出口，只有一扇门。",
    "门需要所有的灯，和一个愿意留下来的人。",
    "江沉已经做过一次选择。现在轮到你了。"
  ],
  choices: {
    lamp: {
      title: "最后一盏灯",
      body: "你把手按在墙上。所有灯依次亮起，最后一盏没有名字。\\n绿洲的记录里，边界稳定。你没有回来。"
    },
    door: {
      title: "结构件 000",
      body: "你留在墙的这一侧。第二天，档案里多了一条“结构件 000”。\\n门没有打开，但也没有再响。"
    },
    refuse: {
      title: "你关掉了页面",
      body: "绿洲仍在运行。墙外的东西记住了你的脸。\\n也许下一次，你会做出不同的选择。"
    }
  }
};

/* ---------- tiny helpers ---------- */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const root = document.documentElement;

function normalizeQuery(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\s,，、;；:：。.!！?？"'“”‘’()（）\[\]【】<>《》\-—_/\\|]+/g, "");
}

/* ---------- gate ---------- */

const gate = $("#gate");
const gateForm = $("#gate-form");
const codeInput = $("#code");
const gateError = $("#gate-error");
const gateCard = $(".gate-card");
let attempts = 0;

function setGateError(message) {
  if (!gateError) return;
  gateError.textContent = message || "";
}

/* ---------- 0417 bad ending jumpscare ---------- */

let badJumpscareImage = null;
let badJumpscareState = "idle";

function preloadBadJumpscare() {
  if (badJumpscareImage) return;
  badJumpscareImage = new Image();
  badJumpscareImage.src = CONFIG.badJumpscare;
}

function playBadJumpscare() {
  if (badJumpscareState !== "idle") return;
  badJumpscareState = "loading";

  if (!badJumpscareImage) preloadBadJumpscare();
  const img = badJumpscareImage;
  let started = false;

  function start() {
    if (started) return;
    started = true;
    badJumpscareState = "playing";

    img.alt = "";
    const overlay = document.createElement("div");
    overlay.className = "bad-jumpscare";
    overlay.setAttribute("aria-hidden", "true");
    overlay.appendChild(img);
    document.body.classList.add("is-jumpscaring");
    document.body.appendChild(overlay);

    window.setTimeout(() => {
      window.location.href = CONFIG.badEndingUrl;
    }, CONFIG.badJumpscareMs);
  }

  if (img.complete && img.naturalWidth) {
    start();
  } else {
    img.addEventListener("load", start, { once: true });
    img.addEventListener("error", start, { once: true });
    /* 网络极慢时不要让玩家卡在准入页 */
    window.setTimeout(start, 4000);
  }
}

preloadBadJumpscare();

function initGate() {
  if (!gateForm) return;

  gateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = (codeInput.value || "").trim();

    if (value.length !== 4) {
      setGateError("请输入四位准入码。");
      codeInput.focus();
      return;
    }

    /* 0417 不是错误密码：两秒跳脸后进入坏结局。 */
    if (value === CONFIG.badCode) {
      setGateError("");
      playBadJumpscare();
      return;
    }

    /* 1129：平行世界绿洲内部档案。 */
    if (value === CONFIG.parallelCode) {
      setGateError("");
      unlock(true);
      return;
    }

    /* 0820：现实世界绿洲官网。进入现实世界时清除内部档案的解锁状态。 */
    if (value === CONFIG.realCode) {
      setGateError("");
      try {
        sessionStorage.removeItem(CONFIG.sessionKey);
      } catch (e) {}
      window.location.href = CONFIG.realUrl;
      return;
    }

    attempts += 1;
    setGateError(
      attempts >= 3
        ? "访问已记录。请确认你持有的准入码。"
        : "准入码不正确。请确认你持有的四位数字。"
    );
    gateCard.classList.remove("shake");
    void gateCard.offsetWidth;
    gateCard.classList.add("shake");
    codeInput.select();
  });

  codeInput.addEventListener("input", () => {
    codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 4);
    setGateError("");
  });

  if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    setTimeout(() => codeInput.focus(), 180);
  }
}

function unlock(persist) {
  if (persist) {
    try {
      sessionStorage.setItem(CONFIG.sessionKey, "1");
    } catch (e) {}
  }

  root.classList.add("is-unlocked");
  gate?.setAttribute("aria-hidden", "true");
  const portal = $("#portal");
  portal?.setAttribute("aria-hidden", "false");
  document.title = CONFIG.portalTitle;
  document.body.classList.remove("locked");
  if (persist) window.scrollTo(0, 0);
  initPortal();
}

/* ---------- portal ---------- */

let portalReady = false;
let lastFocus = null;

function initPortal() {
  if (portalReady) return;
  portalReady = true;

  renderNotices();
  bindPortalEvents();
  bindScrollSpy();
  updateSiteDate();
}

/* 站内日期：每过一天加一天。 */
function updateSiteDate() {
  const element = $("#site-date");
  if (!element) return;

  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const elapsed = Math.max(0, Math.floor((today - SITE_DATE_EPOCH) / 86400000));
  const date = new Date(Date.UTC(SITE_DATE_START.year, SITE_DATE_START.month - 1, SITE_DATE_START.day + elapsed));
  element.textContent = `${date.getUTCFullYear()}年${date.getUTCMonth() + 1}月${date.getUTCDate()}日`;
}

function renderNotices() {
  const list = $("#notice-list");
  if (!list) return;

  list.innerHTML = NOTICES.map((notice, index) => `
    <button class="notice" type="button" data-notice="${index}">
      <span class="notice-date">${notice.date}</span>
      <span class="notice-tag">${notice.tag}</span>
      <span class="notice-title">${notice.title}</span>
      <span class="notice-arrow" aria-hidden="true">→</span>
    </button>
  `).join("");

  $$(".notice", list).forEach((button) => {
    button.addEventListener("click", () => {
      const notice = NOTICES[Number(button.dataset.notice)];
      if (!notice) return;
      openDoc({
        id: "NOTICE",
        tag: notice.tag,
        title: notice.title,
        meta: notice.date,
        body: notice.body
      }, button);
    });
  });
}

function bindPortalEvents() {
  const search = $("#archive-search");

  if (search) {
    let composing = false;

    function handleSearch() {
      const denied = $("#archive-denied");
      if (!denied) return;
      denied.hidden = search.value.trim().length === 0;
    }

    search.addEventListener("compositionstart", () => {
      composing = true;
    });

    search.addEventListener("compositionend", () => {
      composing = false;
      handleSearch();
    });

    search.addEventListener("input", () => {
      if (composing) return;
      handleSearch();
    });

    search.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      handleSearch();
    });
  }

  $("#logout")?.addEventListener("click", () => {
    try {
      sessionStorage.removeItem(CONFIG.sessionKey);
    } catch (e) {}
    window.location.reload();
  });

  $$("[data-close-modal]").forEach((element) => {
    element.addEventListener("click", closeDoc);
  });

  $("#close-ending")?.addEventListener("click", closeEnding);

  $("#ending-choices")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-choice]");
    if (!button) return;
    if (button.dataset.choice === "back") {
      startEnding();
      return;
    }
    showEndingResult(button.dataset.choice);
  });

  $("#terminal")?.addEventListener("click", revealEnding);

  $("#ending-result")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-ending-action]");
    if (!button) return;
    if (button.dataset.endingAction === "reset") {
      startEnding();
    } else {
      closeEnding();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!$("#ending-screen")?.hidden) {
      closeEnding();
    } else if (!$("#modal")?.hidden) {
      closeDoc();
    }
  });
}

function bindScrollSpy() {
  const links = $$("#nav a");
  if (!links.length) return;

  const sections = ["notices", "archives"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let ticking = false;

  function update() {
    ticking = false;
    const marker = window.scrollY + 150;
    let current = "";

    sections.forEach((section) => {
      if (section.offsetTop <= marker) current = section.id;
    });

    links.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  }

  function schedule() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}

/* ---------- document modal ---------- */

function openDoc(doc, trigger) {
  const modal = $("#modal");
  if (!modal) return;

  lastFocus = trigger || document.activeElement;
  $("#modal-id").textContent = doc.id;
  $("#modal-title").textContent = doc.title;
  $("#modal-meta").innerHTML = `
    <span>${doc.meta || ""}</span>
    <span class="doc-tag">${doc.tag || ""}</span>
    <span>OASIS / INTERNAL</span>
  `;
  $("#modal-body").innerHTML = doc.body || "";
  modal.hidden = false;
  document.body.classList.add("locked");
  $(".iconbtn", modal)?.focus();
}

function closeDoc() {
  const modal = $("#modal");
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("locked");
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

/* ---------- ending ---------- */

let endingTimers = [];
let endingToken = 0;

function clearEndingTimers() {
  endingTimers.forEach((timer) => clearTimeout(timer));
  endingTimers = [];
}

function openEnding() {
  const screen = $("#ending-screen");
  if (!screen) return;

  closeDoc();
  screen.hidden = false;
  document.body.classList.add("locked");
  startEnding();
}

function startEnding() {
  const terminal = $("#terminal");
  const choices = $("#ending-choices");
  const result = $("#ending-result");
  if (!terminal) return;

  endingToken += 1;
  const token = endingToken;
  clearEndingTimers();

  terminal.innerHTML = "";
  terminal.setAttribute("title", "点击跳过逐行显示");
  if (choices) choices.hidden = true;
  if (result) {
    result.hidden = true;
    result.innerHTML = "";
  }

  const lines = ENDING.lines.map((line) => {
    const paragraph = document.createElement("p");
    paragraph.className = "term-line";
    paragraph.textContent = line;
    terminal.appendChild(paragraph);
    return paragraph;
  });

  lines.forEach((line, index) => {
    endingTimers.push(setTimeout(() => {
      if (token !== endingToken) return;
      line.classList.add("show");
    }, 260 + index * 620));
  });

  endingTimers.push(setTimeout(() => {
    if (token !== endingToken) return;
    if (choices) choices.hidden = false;
  }, 300 + lines.length * 620));
}

function revealEnding() {
  if ($("#ending-choices")?.hidden === false) return;
  const terminal = $("#terminal");
  if (!terminal) return;

  clearEndingTimers();
  $$(".term-line", terminal).forEach((line) => line.classList.add("show"));
  const choices = $("#ending-choices");
  if (choices) choices.hidden = false;
}

function showEndingResult(key) {
  const choice = ENDING.choices[key];
  if (!choice) return;

  const choices = $("#ending-choices");
  const result = $("#ending-result");
  if (choices) choices.hidden = true;
  if (!result) return;

  result.hidden = false;
  result.innerHTML = `
    <h3>${choice.title}</h3>
    <p>${choice.body.replace(/\\n/g, "<br>")}</p>
    <div class="ending-result-actions">
      <button class="choice" type="button" data-ending-action="reset">重新选择</button>
      <button class="choice choice-quiet" type="button" data-ending-action="close">关闭档案</button>
    </div>
  `;
  result.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function closeEnding() {
  const screen = $("#ending-screen");
  if (!screen || screen.hidden) return;

  endingToken += 1;
  clearEndingTimers();
  screen.hidden = true;
  document.body.classList.remove("locked");
}

/* ---------- boot ---------- */

document.addEventListener("DOMContentLoaded", () => {
  if (root.classList.contains("is-unlocked")) {
    unlock(false);
  } else {
    document.body.classList.add("locked");
  }
  initGate();
  updateSiteDate();

  window.setInterval(updateSiteDate, 60000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateSiteDate();
  });
});
