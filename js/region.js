/* region.js: View 3 (RQ3). Average annual charges by US region, split by smoker status and drawn side by side,
   so the argument "region is mostly a smoking effect" is visible without touching the toggle.
   Colours reuse the scatter's smoker mapping (similarity). Each bar has a 95% confidence whisker and its n.
   Clicking a region row filters every other view. */
(function () {
  "use strict";
  const IV = window.IV, S = IV.state, rg = {};
  const BAR_H = 15, SMALL_N = 30;

  function layout() {
    const host = d3.select("#region");
    host.selectAll("*").remove();
    const W = host.node().clientWidth || 400;
    const rows = IV.REGION_ORDER.length;
    const H = rows * 66 + 8;
    const m = { top: 4, right: 104, bottom: 4, left: 84 };
    const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
    const y0 = d3.scaleBand().domain(IV.REGION_ORDER).range([0, ih]).padding(0.14);              // one band per region
    const y1 = d3.scaleBand().domain(IV.GROUPS).range([(y0.bandwidth() - 2 * BAR_H - 3) / 2, (y0.bandwidth() + 2 * BAR_H + 3) / 2]).padding(0.1);
    const x = d3.scaleLinear().range([0, iw]);
    Object.assign(rg, { W, H, m, iw, ih, x, y0, y1 });

    const svg = host.append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("height", H)
      .attr("role", "group").attr("aria-label", "Average annual charges by region, split by smoker status. Press Enter on a row to filter.");
    const g = svg.append("g").attr("transform", "translate(" + m.left + "," + m.top + ")");
    rg.g = g;

    g.append("rect").attr("x", -m.left).attr("width", W).attr("height", ih).attr("fill", "transparent")
      .on("click", () => { S.region = null; IV.updateAll(IV.DUR); });

    rg.rows = g.selectAll("g.regrow").data(IV.REGION_ORDER).join("g").attr("class", "regrow")
      .attr("tabindex", 0).attr("role", "button")
      .on("click", (ev, r) => { ev.stopPropagation(); IV.toggle("region", r); })
      .on("keydown", (ev, r) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); IV.toggle("region", r); } })
      .on("mouseleave", IV.hideTip);
    // Selected-row background: a visible selection state that does not add a new hue
    rg.rows.append("rect").attr("class", "rowbg").attr("x", -m.left + 2).attr("width", W - 4).attr("y", r => y0(r)).attr("height", y0.bandwidth())
      .attr("rx", 6).attr("fill", "#eef0f3").attr("opacity", 0);
    rg.rows.append("text").attr("class", "cat-label").attr("text-anchor", "end").attr("x", -10)
      .attr("y", r => y0(r) + y0.bandwidth() / 2).attr("dy", "0.35em").text(r => r);

    rg.cells = rg.rows.selectAll("g.cell").data(r => IV.GROUPS.map(s => ({ r, s }))).join("g").attr("class", "cell")
      .on("mousemove", (ev, c) => tooltip(ev, c));
    rg.cells.append("rect").attr("class", "bar").attr("x", 0).attr("height", BAR_H).attr("width", 0)
      .attr("y", c => y0(c.r) + y1(c.s)).attr("fill", c => IV.COLORS[c.s]);
    for (const cls of ["stem", "capHi", "capLo"]) rg.cells.append("line").attr("class", "whisker " + cls);
    rg.cells.append("text").attr("class", "bar-label").attr("dy", "0.35em").attr("y", c => y0(c.r) + y1(c.s) + BAR_H / 2).text("");
  }

  // mean / n / CI for each region and smoker group in the current selection
  const stats = () => d3.rollup(IV.forRegion(), IV.summarize, d => d.region, d => d.smoker);
  const cell = (st, c) => st.get(c.r) && st.get(c.r).get(c.s);

  function update(dur) {
    if (!rg.cells) return;
    const st = stats();
    const top = d3.max(IV.REGION_ORDER.flatMap(r => IV.GROUPS.map(s => { const v = cell(st, { r, s }); return v ? v.mean + v.ci : 0; }))) || 1;
    rg.x.domain([0, top]);
    const yc = c => rg.y0(c.r) + rg.y1(c.s) + BAR_H / 2, cap = 4;
    const has = c => !!cell(st, c);
    const mean = c => has(c) ? cell(st, c).mean : 0, ci = c => has(c) ? cell(st, c).ci : 0;

    // Selected region stays full strength; the others dim (visible selection state)
    const dim = c => S.region && c.r !== S.region ? 0.35 : 1;
    rg.rows.select("rect.rowbg").transition().duration(dur).attr("opacity", r => S.region === r ? 1 : 0);

    rg.cells.select("rect.bar").transition().duration(dur).attr("width", c => Math.max(0, rg.x(mean(c)))).attr("opacity", c => has(c) ? dim(c) : 0);
    rg.cells.select(".stem").transition().duration(dur).attr("x1", c => rg.x(Math.max(0, mean(c) - ci(c)))).attr("x2", c => rg.x(mean(c) + ci(c)))
      .attr("y1", yc).attr("y2", yc).attr("opacity", c => has(c) ? dim(c) : 0);
    rg.cells.select(".capHi").transition().duration(dur).attr("x1", c => rg.x(mean(c) + ci(c))).attr("x2", c => rg.x(mean(c) + ci(c)))
      .attr("y1", c => yc(c) - cap).attr("y2", c => yc(c) + cap).attr("opacity", c => has(c) ? dim(c) : 0);
    rg.cells.select(".capLo").transition().duration(dur).attr("x1", c => rg.x(Math.max(0, mean(c) - ci(c)))).attr("x2", c => rg.x(Math.max(0, mean(c) - ci(c))))
      .attr("y1", c => yc(c) - cap).attr("y2", c => yc(c) + cap).attr("opacity", c => has(c) ? dim(c) : 0);
    rg.cells.select("text").text(c => has(c) ? IV.fmtK(mean(c)) + "  n=" + IV.fmtInt(cell(st, c).n) + (cell(st, c).n < SMALL_N ? "*" : "") : "")
      .transition().duration(dur).attr("x", c => rg.x(mean(c) + ci(c)) + 8).attr("opacity", c => has(c) ? dim(c) : 0);

    rg.rows.attr("aria-pressed", r => S.region === r).attr("aria-label", r =>
      r + ": " + IV.GROUPS.map(s => { const v = cell(st, { r, s }); return v ? s + "s average " + IV.fmtUSD(v.mean) + " (n=" + v.n + ")" : null; }).filter(Boolean).join("; "));
  }

  function tooltip(ev, c) {
    const v = cell(stats(), c);
    IV.showTip(v
      ? "<b>" + c.r + " &middot; <span style=\"color:" + (c.s === "Smoker" ? "#FFC94D" : "#7CC4F5") + "\">" + c.s + "s</span></b><br>" +
        "Average charges: <b>" + IV.fmtUSD(v.mean) + "</b><br>95% CI: " + IV.fmtUSD(Math.max(0, v.mean - v.ci)) + " to " + IV.fmtUSD(v.mean + v.ci) + "<br>" +
        IV.people(v.n) + (v.n < SMALL_N ? "<br><i>Small group: interpret with care</i>" : "") + "<br><i>Click to filter all views by region</i>"
      : "<b>" + c.r + " &middot; " + c.s + "s</b><br>None in the current selection", ev);
  }

  IV.region = { layout, update };
})();
