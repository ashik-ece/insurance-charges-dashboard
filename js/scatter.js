/* scatter.js: View 1 (RQ1). Age (x) against annual charges (y); hue = smoker status, or BMI category on request.
   Owns the drag-to-select brush. Hover details use a quadtree lookup over the currently visible points. */
(function () {
  "use strict";
  const IV = window.IV, S = IV.state, sc = {};   // sc caches the layout: scales, selections, quadtree

  const dotFill = d => S.colorBy === "bmi" ? IV.BMI_COLORS[d.bmi_category] : IV.COLORS[d.smoker];

  function layout() {
    const host = d3.select("#scatter");
    host.selectAll("*").remove();
    const W = host.node().clientWidth || 800;
    const H = Math.max(320, Math.min(440, Math.round(W * 0.38)));
    const m = { top: 8, right: 96, bottom: 44, left: 62 };
    const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
    // Axis ranges come from the data: one year of padding on each side of age, about 3.5% headroom above the top charge
    const [ageMin, ageMax] = d3.extent(IV.data, d => d.age);
    const x = d3.scaleLinear().domain([ageMin - 1, ageMax + 1]).range([0, iw]);
    const y = d3.scaleLinear().domain([0, d3.max(IV.data, d => d.charges) * 1.035]).range([ih, 0]);
    Object.assign(sc, { W, H, m, iw, ih, x, y });

    const svg = host.append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("height", H).attr("role", "img")
      .attr("aria-label", "Scatter plot of age against annual charges. Smokers (orange) sit well above non-smokers (blue) at every age.");
    const g = svg.append("g").attr("transform", "translate(" + m.left + "," + m.top + ")");
    sc.g = g;

    // Axes keep rulers and ticks; gridlines are removed to protect the data-ink ratio.
    g.append("g").attr("class", "axis").attr("transform", "translate(0," + ih + ")")
      .call(d3.axisBottom(x).ticks(5).tickSizeOuter(0));
    g.append("g").attr("class", "axis")
      .call(d3.axisLeft(y).ticks(6).tickFormat(v => v === 0 ? "$0" : "$" + v / 1000 + "k").tickSizeOuter(0));
    g.append("text").attr("class", "axis-title").attr("x", iw / 2).attr("y", ih + 36).attr("text-anchor", "middle").text("Age (" + ageMin + "-" + ageMax + ")");
    g.append("text").attr("class", "axis-title").attr("transform", "rotate(-90)").attr("x", -ih / 2).attr("y", -48)
      .attr("text-anchor", "middle").text("Annual charges ($)");

    // Brush layer. The dots have pointer-events:none, so the brush gets every mouse event.
    const brush = d3.brush().extent([[0, 0], [iw, ih]]).on("start brush end", ev => {
      if (!ev.sourceEvent) return;                              // ignore programmatic moves (reset, resize restore)
      IV.hideTip();
      if (!ev.selection) S.brush = null;
      else {
        const [[px0, py0], [px1, py1]] = ev.selection;
        S.brush = { a0: x.invert(px0), a1: x.invert(px1), c0: y.invert(py1), c1: y.invert(py0) };
      }
      IV.updateAll(ev.type === "end" ? IV.DUR : 0);             // instant while dragging, animated on release
    });
    sc.brush = brush;
    sc.brushG = g.append("g").attr("class", "brush").call(brush);

    sc.dots = g.append("g").attr("pointer-events", "none").selectAll("circle").data(IV.data).join("circle")
      .attr("cx", d => x(d.age)).attr("cy", d => y(d.charges)).attr("r", 3.6)
      .attr("fill", dotFill).attr("stroke", "#fff").attr("stroke-width", 0.5).attr("opacity", 0.7);

    sc.ring = g.append("circle").attr("r", 6.5).attr("fill", "none").attr("stroke", "#1f2328").attr("stroke-width", 1.5)
      .attr("pointer-events", "none").style("display", "none");

    // Direct labels instead of a legend. The two orange bands are split by BMI (see the insight line below the chart),
    // so the three visible bands each get a label placed at the right end of the band.
    const meanEnd = rows => d3.mean(rows.filter(d => d.age >= 55), d => d.charges);
    const bands = [
      { id: "obese",  grp: "Smoker",     name: "Smokers",     sub: "BMI ≥ 30", color: IV.COLORS["Smoker"],     v: meanEnd(IV.data.filter(d => d.smoker === "Smoker" && d.bmi >= 30)) },
      { id: "lean",   grp: "Smoker",     name: "Smokers",     sub: "BMI < 30",      color: IV.COLORS["Smoker"],     v: meanEnd(IV.data.filter(d => d.smoker === "Smoker" && d.bmi < 30)) },
      { id: "non",    grp: "Non-smoker", name: "Non-smokers", sub: null,            color: IV.COLORS["Non-smoker"], v: meanEnd(IV.data.filter(d => d.smoker === "Non-smoker")) }
    ];
    sc.labels = g.selectAll("text.direct").data(bands).join("text").attr("class", "direct")
      .attr("x", iw + 8).attr("y", b => y(b.v)).style("fill", b => b.color);
    sc.labels.append("tspan").attr("x", iw + 8).attr("dy", b => b.sub ? "-0.1em" : "0.35em").text(b => b.name);
    sc.labels.filter(b => b.sub).append("tspan").attr("class", "sub2").attr("x", iw + 8).attr("dy", "1.2em").text(b => b.sub);

    // Hover details (details on demand): nearest visible point
    sc.brushG.select(".overlay")
      .on("mousemove.tip", ev => {
        if (!sc.qt) return;
        const [mx, my] = d3.pointer(ev, g.node());
        const d = sc.qt.find(mx, my, 14);
        if (!d) { sc.ring.style("display", "none"); IV.hideTip(); return; }
        sc.ring.style("display", null).attr("cx", x(d.age)).attr("cy", y(d.charges));
        IV.showTip(
          "<b style=\"color:" + (d.smoker === "Smoker" ? "#FFC94D" : "#7CC4F5") + "\">" + d.smoker + "</b> &middot; " + d.sex + ", age " + d.age + "<br>" +
          "BMI " + d.bmi.toFixed(1) + " (" + d.bmi_category + ") &middot; " + d.children + (d.children === 1 ? " child" : " children") + "<br>" +
          d.region + "<br><b>Annual charges: " + IV.fmtUSD(d.charges) + "</b>", ev);
      })
      .on("mouseleave.tip", () => { sc.ring.style("display", "none"); IV.hideTip(); });

    // Restore an existing brush after a resize
    if (S.brush) {
      const b = S.brush;
      sc.brushG.call(brush.move, [[Math.max(0, x(b.a0)), Math.max(0, y(b.c1))], [Math.min(iw, x(b.a1)), Math.min(ih, y(b.c0))]]);
    }
  }

  function update(dur) {
    if (!sc.dots) return;
    const active = d => IV.passBmi(d) && IV.passRegion(d) && IV.passBrush(d);
    // Active dots are drawn last so they sit on top of the dimmed ones
    sc.dots.sort((a, b) => d3.ascending(IV.passSmoker(a) && active(a), IV.passSmoker(b) && active(b)));
    sc.dots.interrupt().transition().duration(dur)
      .attr("fill", dotFill)
      .attr("opacity", d => !IV.passSmoker(d) ? 0 : active(d) ? 0.7 : 0.08);

    // Direct labels only in smoker mode; the BMI mode uses the small legend instead
    sc.labels.transition().duration(dur).attr("opacity", function (b) {
      if (S.colorBy === "bmi") return 0;
      return S.smoker === "All" || S.smoker === b.grp ? 1 : 0.15;
    });
    d3.select("#scatterLegend").style("display", S.colorBy === "bmi" ? null : "none");
    d3.selectAll("#colorBy button").attr("aria-pressed", function () { return this.dataset.v === S.colorBy; });

    const vis = IV.data.filter(d => IV.passSmoker(d) && active(d));
    sc.qt = d3.quadtree().x(d => sc.x(d.age)).y(d => sc.y(d.charges)).addAll(vis);
  }

  // Small legend for the BMI colouring (4 items, well under the limit of 7)
  function buildLegend() {
    const counts = d3.rollup(IV.data, g => g.length, d => d.bmi_category);
    d3.select("#scatterLegend").html("").selectAll("span").data(IV.BMI_ORDER).join("span").attr("class", "item")
      .html(c => "<span class=\"sw\" style=\"background:" + IV.BMI_COLORS[c] + "\"></span>" + c + " (" + IV.fmtInt(counts.get(c)) + ")");
  }

  // Colour switch: smoker status (default) or BMI category
  function wireColorSwitch() {
    d3.selectAll("#colorBy button").on("click", function () { S.colorBy = this.dataset.v; IV.updateAll(IV.DUR); });
  }

  IV.scatter = { layout, update, buildLegend, wireColorSwitch, brushG: () => sc.brushG, brush: () => sc.brush };
})();
