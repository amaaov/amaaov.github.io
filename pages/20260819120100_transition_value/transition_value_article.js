(() => {
  const film = document.querySelector("#film");
  const find = selector => film.querySelector(selector);
  const movie = find("[data-movie]");
  const first = find("[data-in]");
  const last = find("[data-out]");
  const seek = find("input[type=range]");
  const file = find("input[type=file]");
  const controls = find(".controls");
  const reveal = find("[data-reveal]");
  const loop = find("[data-loop]");
  const start = find("[data-start]");
  const end = find("[data-end]");
  const error = find("[role=alert]");
  const russian = document.documentElement.lang === "ru";
  const seconds = time => time.toLocaleString(russian ? "ru" : "en", { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + (russian ? " с" : " s");
  const sample = movie.canPlayType("video/webm") ? film.dataset.webm : film.dataset.mp4;
  let localURL, frame, loading;

  function pause() {
    cancelAnimationFrame(frame);
    movie.pause();
    loop.textContent = loop.dataset.play;
    loop.setAttribute("aria-pressed", "false");
  }

  function displayTime() {
    seek.value = movie.currentTime;
    seek.setAttribute("aria-valuetext", seconds(movie.currentTime));
    find("output").value = seconds(movie.currentTime);
    start.disabled = movie.currentTime > last.currentTime - .1;
    end.disabled = movie.currentTime < first.currentTime + .1;
  }

  function marks(example = false) {
    find("[data-observation]").hidden = !example;
    find("[data-task]").hidden = example;
    find("[data-first]").textContent = seconds(first.currentTime);
    find("[data-last]").textContent = seconds(last.currentTime);
    find("[data-span]").textContent = seconds(last.currentTime - first.currentTime);
    seek.style.setProperty("--start", 100 * first.currentTime / movie.duration + "%");
    seek.style.setProperty("--end", 100 * last.currentTime / movie.duration + "%");
    displayTime();
  }

  function fail() {
    pause();
    find(".study").hidden = true;
    error.hidden = false;
  }

  async function load(clip) {
    loading?.abort();
    loading = new AbortController();
    const { signal } = loading;
    pause();
    if (localURL) URL.revokeObjectURL(localURL);
    localURL = null;
    error.hidden = true;
    find(".study").hidden = true;
    find("[data-example]").hidden = !clip;
    find("[data-description]").hidden = !!clip;
    controls.hidden = !clip;
    reveal.hidden = !!clip;
    const own = !!clip;
    try {
      if (!clip && location.protocol !== "file:") {
        const response = await fetch(sample, { signal });
        if (!response.ok) return fail();
        clip = await response.blob();
      }
      if (signal.aborted) return;
      localURL = clip ? URL.createObjectURL(clip) : null;
      const videos = [first, last, movie];
      await Promise.all(videos.map(video => new Promise((resolve, reject) => {
        video.onloadedmetadata = resolve;
        video.onerror = reject;
        video.src = localURL || sample;
      })));
      if (signal.aborted) return;
      if (!Number.isFinite(movie.duration) || movie.duration < .1) return fail();
      seek.max = movie.duration;
      first.currentTime = own ? 0 : 8.25 / 24;
      last.currentTime = own ? movie.duration : 24.25 / 24;
      movie.currentTime = own ? 0 : 16.25 / 24;
      movie.playbackRate = .5;
      find(".study").hidden = false;
      marks(!own);
      for (const video of videos) video.onerror = fail;
    } catch {
      if (!signal.aborted) fail();
    }
  }

  function handlePlaybackError(error) {
    if (error.name !== "AbortError") fail();
  }

  function replay() {
    if (movie.currentTime >= last.currentTime || movie.ended) {
      movie.currentTime = first.currentTime;
      if (movie.paused) movie.play().catch(handlePlaybackError);
    }
    displayTime();
    frame = requestAnimationFrame(replay);
  }

  loop.addEventListener("click", () => {
    if (!movie.paused) return pause();
    movie.currentTime = first.currentTime;
    movie.play().catch(handlePlaybackError);
    loop.textContent = loop.dataset.pause;
    loop.setAttribute("aria-pressed", "true");
    replay();
  });
  seek.addEventListener("input", () => {
    pause();
    movie.currentTime = Number(seek.value);
    displayTime();
  });
  start.addEventListener("click", () => {
    pause();
    first.currentTime = movie.currentTime;
    marks();
  });
  end.addEventListener("click", () => {
    pause();
    last.currentTime = movie.currentTime;
    marks();
  });
  reveal.addEventListener("click", () => {
    controls.hidden = false;
    reveal.hidden = true;
    seek.focus({ preventScroll: true });
  });
  file.addEventListener("change", () => {
    if (file.files.length) load(file.files[0]);
    file.value = "";
  });
  find("[data-example]").addEventListener("click", () => load(null));
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  film.hidden = false;
  load(null);
})();
