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
  var gate = document.getElementById("audio-gate");
  var gateStart = document.getElementById("audio-gate-start");
  var gateError = document.getElementById("audio-gate-error");

  if (!track || !end || !audio || !musicToggle || !skipButton) return;

  var ended = false;
  var started = false;
  var endTimer = null;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.body.classList.add("is-audio-gated");

  function setMusicState(playing) {
    musicToggle.textContent = playing ? "暂停音乐" : "播放片尾音乐";
    musicToggle.classList.toggle("is-on", playing);
    musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    if (endMusicToggle) {
      endMusicToggle.textContent = playing ? "暂停音乐" : "片尾音乐";
      endMusicToggle.classList.toggle("is-on", playing);
      endMusicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    }
    if (playing && hint) hint.classList.remove("is-visible");
  }

  function hideGate() {
    if (gate) gate.hidden = true;
  }

  function showGate(message) {
    if (started) return;
    if (!gate) {
      startCredits();
      return;
    }
    if (gateError) {
      gateError.textContent = message || "";
      gateError.hidden = !message;
    }
    gate.hidden = false;
    if (gateStart) gateStart.focus();
  }

  function startCredits() {
    if (started) return;
    started = true;
    document.body.classList.remove("is-audio-gated");
    hideGate();
    if (reducedMotion) {
      endTimer = setTimeout(showEnd, 50);
    } else {
      endTimer = setTimeout(showEnd, 92000);
    }
  }

  function playMusic() {
    var promise;
    try {
      promise = audio.play();
    } catch (error) {
      setMusicState(false);
      return Promise.resolve(false);
    }

    if (promise && typeof promise.then === "function") {
      return promise.then(function () {
        setMusicState(true);
        return true;
      }).catch(function () {
        setMusicState(false);
        return false;
      });
    }

    setMusicState(!audio.paused);
    return Promise.resolve(!audio.paused);
  }

  function enterWithMusic() {
    playMusic().then(function (playing) {
      if (playing) {
        startCredits();
      } else {
        showGate("音乐没有播放成功，请再点一次「进入片尾」。");
      }
    });
  }

  function showHint(text) {
    if (!hint || ended) return;
    if (text) hint.textContent = text;
    hint.classList.add("is-visible");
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

  function toggleMusic() {
    if (audio.paused) {
      playMusic().then(function (playing) {
        if (!playing) showHint("点击「播放片尾音乐」开启声音");
      });
    } else {
      audio.pause();
    }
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

  if (gateStart) {
    gateStart.addEventListener("click", enterWithMusic);
  }

  audio.addEventListener("play", function () { setMusicState(true); });
  audio.addEventListener("pause", function () { setMusicState(false); });
  audio.addEventListener("ended", function () { setMusicState(false); });
  audio.addEventListener("error", function () {
    setMusicState(false);
    hideGate();
    startCredits();
    showHint("片尾音乐加载失败，请检查 audio/ending.mp3");
  });

  audio.volume = 0.55;

  if (hint) {
    hint.style.cursor = "pointer";
    hint.addEventListener("click", function () {
      playMusic();
    });
  }

  /*
   * 进入页面立即尝试播放。浏览器允许时不会出现闸门；被自动播放策略拦截时，
   * 显示“进入片尾”按钮，让一次点击同时开始音乐和片尾。
   */
  playMusic().then(function (playing) {
    if (playing) {
      startCredits();
    } else {
      showGate();
    }
  });
})();
