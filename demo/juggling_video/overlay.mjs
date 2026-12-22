import { detectionSettings } from "./detection.mjs";
import { colourLayers } from "./layers.mjs";
import { frameReader, SAMPLE_RATE } from "./video-source.mjs";

const HUES = [165, 80, 42, 305, 205, 12, 260];

export function createOverlay({ preview, layer, appearance, canvas, video, picture, regionInputs, colors, changed, report, time, frames }) {
  const context = canvas.getContext("2d");
  let tool;
  let drag;
  let region = [0, 0, 1, 1];
  let effects = "trails";
  let apexLimit = 1;
  let handPositions;
  let reader;

  function showLayer() {
    layer.hidden = !preview.checked || video.readyState < 2;
    if (layer.hidden) return;
    reader ??= frameReader(video);
    const { width, height } = reader;
    if (layer.width !== width || layer.height !== height) {
      layer.width = width;
      layer.height = height;
    }
    const { mask } = colourLayers(reader.pixels(), width, height, detectionSettings(appearance()));
    const paint = layer.getContext("2d");
    const shade = paint.createImageData(width, height);
    for (let i = 0; i < mask.length; i++) shade.data[i * 4 + 3] = mask[i] ? 0 : 210;
    paint.putImageData(shade, 0, 0);
  }

  function draw() {
    if (!(canvas.width && canvas.height)) return;
    showLayer();
    const { width, height } = canvas;
    context.clearRect(0, 0, width, height);
    const current = Math.round(time() * SAMPLE_RATE);
    const recordings = frames();
    if (effects !== "off" && recordings) {
      const key = [current, current - 1, current + 1, current - 2].find((frame) => recordings.has(frame));
      if (key !== undefined) {
        for (const point of recordings.get(key)) {
          const hue = HUES[(point.id - 1) % HUES.length];
          context.strokeStyle = `hsl(${hue} 95% 70%)`;
          context.lineWidth = 2.4;
          if (effects === "trails") {
            context.beginPath();
            context.moveTo(point.x * width, point.y * height);
            for (let frame = key - 2; frame >= key - 14; frame -= 2) {
              const previous = recordings.get(frame)?.find(({ id }) => id === point.id);
              if (previous) context.lineTo(previous.x * width, previous.y * height);
            }
            context.stroke();
          }
          context.beginPath();
          const [major, minor, rotation] = Array.isArray(point.rim) ? point.rim : [];
          if (major > 0 && major <= 0.3 && minor > 0 && minor <= major && Number.isFinite(rotation)) {
            context.ellipse(point.x * width, point.y * height, major * height, minor * height, rotation, 0, 2 * Math.PI);
          } else {
            context.arc(point.x * width, point.y * height, 6, 0, 2 * Math.PI);
          }
          context.stroke();
          context.font = "bold 11px system-ui";
          context.textAlign = "center";
          context.lineWidth = 3;
          context.strokeStyle = "#101719";
          context.fillStyle = "#fff";
          const y = Math.max(12, point.y * height - 11);
          context.strokeText(String(point.id), point.x * width, y);
          context.fillText(String(point.id), point.x * width, y);
        }
      }
    }
    if (effects !== "off" && handPositions) {
      for (const { x, y, side } of handPositions.at(time())) {
        const horizontal = x * width;
        const vertical = y * height;
        context.fillStyle = "#0b1112";
        context.strokeStyle = "#b0eaff";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(horizontal, vertical, 9, 0, 2 * Math.PI);
        context.fill();
        context.stroke();
        context.fillStyle = "#b0eaff";
        context.font = "bold 11px system-ui";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(side === "left" ? "L" : "R", horizontal, vertical);
      }
    }
    if (apexLimit < 1) {
      context.strokeStyle = "#80ded8";
      context.lineWidth = 1.5;
      context.setLineDash([3, 4]);
      context.beginPath();
      context.moveTo(0, height * apexLimit);
      context.lineTo(width, height * apexLimit);
      context.stroke();
      context.setLineDash([]);
    }
    const area = drag ? bounds(drag.start, drag.end) : region;
    if (area.join() !== "0,0,1,1") {
      const [left, top, right, bottom] = area;
      context.strokeStyle = "#d9f586";
      context.lineWidth = 2;
      context.setLineDash([6, 4]);
      context.strokeRect(left * width, top * height, (right - left) * width, (bottom - top) * height);
      context.setLineDash([]);
    }
  }

  function resize() {
    if (video.videoWidth === 0) return;
    reader = undefined;
    picture.style.setProperty("--video-ratio", video.videoWidth / video.videoHeight);
    const scale = Math.min(1, 750 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    draw();
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    const limit = (value) => Math.max(0, Math.min(0.99999, value));
    return [limit((event.clientX - rect.left) / rect.width), limit((event.clientY - rect.top) / rect.height)];
  }

  function bounds([x, y], [otherX, otherY]) {
    return [Math.min(x, otherX), Math.min(y, otherY), Math.max(x, otherX), Math.max(y, otherY)];
  }

  function select(value) {
    tool = tool === value ? undefined : value;
    if (tool) picture.dataset.tool = tool;
    else delete picture.dataset.tool;
    for (const id of ["crop", "sample"]) document.getElementById(id).setAttribute("aria-pressed", String(tool === id));
    if (tool === "crop") report("Drag around the area where the props travel.");
    if (tool === "sample") report("Click a solid patch of colour on a prop.");
  }

  function setRegion(area) {
    region = area;
    regionInputs.forEach((input, index) => {
      input.value = Math.round(area[index] * 100);
      input.removeAttribute("aria-invalid");
    });
    changed();
    draw();
  }

  regionInputs.forEach((input) => input.addEventListener("change", () => {
    const area = regionInputs.map((field) => field.valueAsNumber / 100);
    if (regionInputs.some((field) => !Number.isFinite(field.valueAsNumber) || !field.validity.valid) ||
      area[2] - area[0] < 0.04 || area[3] - area[1] < 0.04) {
      input.setAttribute("aria-invalid", "true");
      report("Enter an area at least 4% wide and high.", true);
      return;
    }
    setRegion(area);
  }));

  canvas.addEventListener("pointerdown", (event) => {
    if (tool === "crop") {
      const start = point(event);
      drag = { start, end: start };
      canvas.setPointerCapture(event.pointerId);
    } else if (tool === "sample" && video.readyState >= 2) {
      const [x, y] = point(event);
      const read = frameReader(video);
      const offset = (Math.floor(y * read.height) * read.width + Math.floor(x * read.width)) * 4;
      colors([...read.pixels().slice(offset, offset + 3)]);
      select();
    }
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    drag.end = point(event);
    draw();
  });
  canvas.addEventListener("pointerup", (event) => {
    if (!drag) return;
    const area = bounds(drag.start, point(event));
    drag = undefined;
    if (area[2] - area[0] < 0.04 || area[3] - area[1] < 0.04) return draw();
    setRegion(area);
    select();
  });
  canvas.addEventListener("pointercancel", () => { drag = undefined; draw(); });

  return {
    draw, resize, select, setRegion,
    region: () => region,
    effects(value) { effects = value; draw(); },
    apex(value) { apexLimit = value; draw(); },
    hands(value) { handPositions = value; draw(); },
  };
}
