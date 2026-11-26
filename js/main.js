/* main.js: wires the modules together. Loaded last.
   updateAll() is the one place that redraws every view, so a selection in any view updates all the others. */
(function () {
  "use strict";
  const IV = window.IV, S = IV.state;

  IV.updateAll = function (dur) {
    if (dur === undefined) dur = IV.DUR;
    IV.scatter.update(dur); IV.bmi.update(dur); IV.region.update(dur);
    IV.summary.kpis(); IV.summary.status();
    d3.select("#reset").property("disabled", !IV.anyFilter());
    d3.selectAll("#smokerToggle button").attr("aria-pressed", function () { return this.dataset.v === S.smoker; });
    d3.selectAll(".legend-toggle").attr("aria-pressed", function () { return this.dataset.v === S.smoker; });
  };

  function resetAll() {
    S.smoker = "All"; S.bmi = null; S.region = null; S.brush = null;
    const bg = IV.scatter.brushG();
    if (bg) bg.call(IV.scatter.brush().move, null);        // programmatic move: does not fire the brush handler
    IV.updateAll(IV.DUR);
  }

  // Global controls
  d3.selectAll("#smokerToggle button").on("click", function () { S.smoker = this.dataset.v; IV.updateAll(IV.DUR); });
  // Region legend doubles as the smoker filter; a second click returns to "All" (not null, so IV.toggle is not used)
  d3.selectAll(".legend-toggle").on("click", function () {
    S.smoker = S.smoker === this.dataset.v ? "All" : this.dataset.v;
    IV.updateAll(IV.DUR);
  });
  d3.select("#reset").on("click", resetAll);
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") resetAll(); });
  IV.scatter.wireColorSwitch();

  // Boot, then redraw on window resize (debounced; height-only changes are ignored)
  function layoutAll() { IV.scatter.layout(); IV.bmi.layout(); IV.region.layout(); IV.updateAll(0); }
  IV.summary.writeText();
  IV.scatter.buildLegend();
  layoutAll();
  let lastW = document.body.clientWidth, timer;
  new ResizeObserver(() => {
    if (document.body.clientWidth === lastW) return;
    lastW = document.body.clientWidth;
    clearTimeout(timer); timer = setTimeout(layoutAll, 120);
  }).observe(document.body);
})();
