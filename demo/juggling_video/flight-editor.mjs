const round = (time) => Math.round(time * 1000) / 1000;

export function flightEditor({ time, jump, changed, report }) {
  const find = (id) => document.getElementById(id);
  const body = find("flights");
  const counter = find("flight-count");
  let entries = [];
  let release;
  let duration;
  let allowed = false;

  function button(label, action, description) {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    if (description) control.setAttribute("aria-label", description);
    control.addEventListener("click", action);
    return control;
  }

  function updateCount() {
    counter.textContent = entries.length ? `(${entries.length})` : "";
    changed(entries);
  }

  function row(flight) {
    const container = document.createElement("tr");
    const inputs = {};
    const source = document.createElement("td");
    source.textContent = flight.source === "end-estimated" ? "Visible end" : flight.source === "hand-guided" ? `Near hands · ${flight.releaseHand ?? "uncertain"} to ${flight.catchHand ?? "uncertain"}` : flight.source === "ring-estimated" ? "Visible ring" : flight.source;
    for (const [key, label] of [["object", "Object ID"], ["release", "Release time"], ["catchTime", "Catch time"]]) {
      const cell = document.createElement("td");
      const input = document.createElement("input");
      input.type = "number";
      input.min = key === "object" ? "1" : "0";
      input.step = key === "object" ? "1" : "any";
      input.required = true;
      input.value = round(flight[key]);
      input.setAttribute("aria-label", label);
      inputs[key] = input;
      input.addEventListener("change", () => {
        const next = input.valueAsNumber;
        const proposed = { ...flight, [key]: next };
        if (!input.validity.valid || proposed.release >= proposed.catchTime || proposed.catchTime > duration + 0.001) {
          input.setAttribute("aria-invalid", "true");
          report("Use an object ID above zero and place the release before the catch within the video.", true);
          return;
        }
        for (const other of Object.keys(inputs)) {
          if (other !== key && inputs[other].hasAttribute("aria-invalid")) inputs[other].value = round(flight[other]);
          inputs[other].removeAttribute("aria-invalid");
        }
        flight[key] = next;
        if (key === "release") delete flight.releaseHand;
        if (key === "catchTime") {
          delete flight.catchHand;
          delete flight.holdUntil;
        }
        flight.source = "reviewed";
        source.textContent = flight.source;
        report("Flight updated.");
        updateCount();
      });
      cell.append(input);
      container.append(cell);
    }
    const actions = document.createElement("td");
    const toolbar = document.createElement("div");
    toolbar.className = "toolbar";
    toolbar.append(
      button("Release", () => jump(flight.release), "Go to release"),
      button("Catch", () => jump(flight.catchTime), "Go to catch"),
      button("Remove", () => {
        entries = entries.filter((entry) => entry !== flight);
        container.remove();
        updateCount();
      }, "Remove flight"),
    );
    actions.append(toolbar);
    container.append(source, actions);
    return container;
  }

  function add(from, to) {
    if (!(allowed && to > from && to <= duration + 0.001)) {
      report("Set a release before the catch within the video.", true);
      return;
    }
    const flight = { release: round(from), catchTime: round(to), object: 1, source: "manual" };
    entries.push(flight);
    const container = row(flight);
    body.prepend(container);
    container.querySelector("input").focus();
    report("Flight added. Choose the object ID.");
    updateCount();
  }

  find("add-flight").addEventListener("click", () => {
    const start = Math.min(time(), Math.max(0, duration - 0.25));
    add(start, Math.min(duration, start + 0.5));
  });
  find("mark-release").addEventListener("click", () => {
    release = time();
    find("mark-catch").disabled = false;
    report(`Release marked at ${round(release)} s. Seek to the catch and mark it.`);
  });
  find("mark-catch").addEventListener("click", () => {
    if (time() <= release) return report("Move to a time after the release.", true);
    add(release, time());
    release = undefined;
    find("mark-catch").disabled = true;
  });

  return {
    setFlights(flights) {
      release = undefined;
      find("mark-catch").disabled = true;
      entries = flights.map((flight) => Object.defineProperty({ ...flight }, "trackingId", { value: flight.object }));
      body.replaceChildren(...entries.map(row));
      updateCount();
    },
    enabled(canEdit, length = duration) {
      allowed = canEdit;
      duration = length;
      body.inert = !canEdit;
      for (const id of ["mark-release", "add-flight"]) find(id).disabled = !canEdit;
      find("mark-catch").disabled = !canEdit || release === undefined;
    },
  };
}
