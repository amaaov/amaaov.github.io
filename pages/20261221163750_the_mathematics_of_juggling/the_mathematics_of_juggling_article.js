const contents = document.querySelector("nav details");
contents.addEventListener("click", event => {
  if (event.target.closest("a")) contents.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && contents.open) {
    contents.open = false;
    contents.querySelector("summary").focus();
  }
});
document.addEventListener("click", event => {
  if (!contents.contains(event.target)) contents.open = false;
});

const pauseOutside = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) continue;
    const play = entry.target.contentDocument?.querySelector("#play[data-pause]");
    if (play && play.textContent === play.dataset.pause) play.click();
  }
});

for (const frame of document.querySelectorAll("article iframe")) {
  let size;
  function fit() {
    const body = frame.contentDocument?.body;
    if (!body?.querySelector("#experiment")) return;
    size?.disconnect();
    size = new ResizeObserver(() => {
      const height = Math.ceil(body.getBoundingClientRect().height);
      if (height && frame.clientHeight !== height) frame.height = height;
    });
    size.observe(body);
  }
  frame.addEventListener("load", fit);
  fit();
  pauseOutside.observe(frame);
}

for (const tool of document.querySelectorAll("#workshop details")) {
  tool.addEventListener("toggle", () => {
    if (!tool.open || tool.querySelector("iframe")) return;
    const frame = document.createElement("iframe");
    frame.title = tool.querySelector("summary").textContent;
    if (tool.dataset.panel) frame.srcdoc = tool.dataset.panel;
    else frame.src = tool.querySelector("a").href;
    tool.append(frame);
  });
}
