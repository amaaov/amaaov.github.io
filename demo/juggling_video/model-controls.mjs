import { offerSiteswaps } from "../siteswaps.mjs";
const element = (id) => document.getElementById(id);
const calculator = "../holding_calculator/index.html";

export function modelControls({ observed, expected, suggestion }) {
  const frame = element("model-frame");
  const pattern = element("pattern");
  offerSiteswaps(element("basic-siteswaps"), pattern);
  const link = element("model-link");
  const holdTwos = element("hold-twos");
  const status = element("pattern-status");
  const useReference = element("reference-timing");
  const useSuggestion = element("use-suggestion");

  useSuggestion.addEventListener("click", () => {
    pattern.value = suggestion();
    holdTwos.checked = false;
  });

  element("model-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const siteswap = pattern.value.trim();
    if (!siteswap) return;
    const parameters = new URLSearchParams({ fromVideo: "1", siteswap, holdTwos: holdTwos.checked });
    if (useReference.checked && !useReference.parentElement.hidden) {
      const values = expected();
      if (values.duration > 0) parameters.set("duration", values.duration);
      if (values.windowCatchesPerMinute >= 1) parameters.set("catchesPerMinute", values.windowCatchesPerMinute);
      if (values.dwellPercent >= 0) parameters.set("dwellPercent", values.dwellPercent);
      else if (values.dwell >= 0) parameters.set("dwell", values.dwell);
      status.textContent = "Calculator opened with the known timing. Video measurements are shown above.";
    } else {
      const values = observed();
      if (values.duration) parameters.set("duration", values.duration.toFixed(6));
      const pace = values.catchesPerMinute ?? values.windowCatchesPerMinute;
      if (pace >= 1) parameters.set("catchesPerMinute", pace.toFixed(6));
      if (values.dwell >= 0) parameters.set("dwell", values.dwell.toFixed(6));
      status.textContent = !values.catchesPerMinute && pace >= 1
        ? "Calculator opened using the window catch rate as a cycle estimate. Adjust the model to match the run."
        : "Calculator opened. Adjust the inputs to compare the repeating model with the video.";
    }
    const url = `${calculator}?${parameters}`;
    frame.src = url;
    frame.hidden = false;
    link.href = url;
  });

  return {
    reset() {
      frame.hidden = true;
      frame.removeAttribute("src");
      link.href = calculator;
      status.textContent = "";
      useReference.checked = false;
      pattern.value = "";
      holdTwos.checked = true;
    },
    reference(entry) {
      useReference.parentElement.hidden = !entry;
      if (!entry) return;
      const siteswap = entry.values.find(({ field }) => field === "siteswap")?.value;
      if (typeof siteswap === "string") pattern.value = siteswap.slice(0, 160);
      if (typeof entry.holdTwos === "boolean") holdTwos.checked = entry.holdTwos;
    },
    render() {
      const value = suggestion();
      useSuggestion.hidden = !value;
      if (value) useSuggestion.textContent = `Use suggested pattern ${value}`;
    },
    holdTwos: () => holdTwos.checked,
  };
}
