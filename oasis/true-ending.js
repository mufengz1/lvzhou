(function () {
  "use strict";

  var track = document.getElementById("credits-track");
  var end = document.getElementById("credits-end");
  var audio = document.getElementById("ending-music");
  var musicToggle = document.getElementById("music-toggle");
  var skipButton = document.getElementById("skip-credits");
  var replayButton = document.getElementById("replay-credits");
  var endMusicToggle = document.getElementById("end-music-toggle");
  var hint = document.getElementById("audio-hint");

  if (!track || !end || !audio || !musicToggle || !skipButton) return;

  var ended = false;
  var endTimer = null;

  function setMusicState(playing) {
    musicToggle.textContent = playing ? "暂停音乐" : "播放片尾音乐";
    musicToggle.classList.toggle("is-on", playing);
    musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    if (endMusicToggle) {
      endMusicToggle.textContent = playing ? "暂停音乐" : "片尾音乐";
      endMusicToggle.classList.toggle("is-on", playing);
      endMusicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    }
    if (playing) hint.classList.remove("is-visible");
  }

  function toggleMusic() {
    if (audio.paused) {
      playMusic();
    } else {
      audio.pause();
    }
  }

  function showHint(text) {
    if (!hint || ended) return;
    if (text) hint.textContent = text;
    hint.classList.add("is-visible");
  }

  function playMusic() {
    var promise = audio.play();
    if (promise && typeof promise.catch === "function") {
      promise.then(function () {
        setMusicState(true);
      }).catch(function () {
        setMusicState(false);
        showHint("点击「播放片尾音乐」开启声音");
      });
    }
  }

  function showEnd() {
    if (ended) return;
    ended = true;
    clearTimeout(endTimer);
    end.hidden = false;
    document.body.classList.add("is-ended");
    if (hint) hint.hidden = true;
    end.scrollTop = 0;
    skipButton.disabled = true;
    skipButton.textContent = "片尾结束";
  }

  /* 片尾动画约 90 秒；即使系统关闭动画或动画事件丢失，也保证出现结束卡片。 */
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    setTimeout(showEnd, 50);
  } else {
    endTimer = setTimeout(showEnd, 92000);
  }

  track.addEventListener("animationend", showEnd);

  skipButton.addEventListener("click", function () {
    track.style.animation = "none";
    showEnd();
  });

  musicToggle.addEventListener("click", toggleMusic);

  if (endMusicToggle) {
    endMusicToggle.addEventListener("click", toggleMusic);
  }

  if (replayButton) {
    replayButton.addEventListener("click", function () {
      window.location.reload();
    });
  }

  audio.addEventListener("play", function () { setMusicState(true); });
  audio.addEventListener("pause", function () { setMusicState(false); });
  audio.addEventListener("ended", function () { setMusicState(false); });
  audio.addEventListener("error", function () {
    setMusicState(false);
    showHint("片尾音乐加载失败，请检查 audio/ending.mp3");
  });

  audio.volume = 0.55;

  if (hint) {
    hint.style.cursor = "pointer";
    hint.addEventListener("click", playMusic);
  }

  /* 浏览器可能阻止新页面自动播放；失败时保留按钮和提示，玩家一点即可开始。 */
  playMusic();

  /* 首次点击页面空白区域也尝试开启音乐，避免玩家只看到画面却听不到片尾。 */
  document.addEventListener("pointerdown", function (event) {
    if (audio.paused && !event.target.closest("a, button, #audio-hint")) playMusic();
  }, { once: true });
})();
