/* bmi.js: View 2 (RQ2). Average annual charges by BMI category (vertical bars, WHO order).
   Each bar shows its mean, a 95% confidence whisker and the number of people (n) so viewers can judge reliability,
   which matters most for the small Underweight group. Clicking a bar filters every other view. */
(function () {
  "use strict";
  const IV = window.IV, S = IV.state, bm = {};
  const SMALL_N = 30;                         // below this a bar is flagged with an asterisk
  const pct = d3.format(".0%");

  function layout() {
    const host = d3.select("#bmi");
    host.selectAll("*").remove();
    const W = host.node().clientWidth || 400, H = 340;
    const m = { top: 34, right: 6, bottom: 52, left: 6 };
    const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
    const x = d3.scaleBand().domain(IV.BMI_ORDER).range([0, iw]).padding(0.28);
    const y = d3.scaleLinear().range([ih, 0]);
    Object.assign(bm, { W, H, m, iw, ih, x, y });

    const svg = host.append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("height", H)
      .attr("role", "group").attr("aria-label", "Average annual charges by BMI category. Press Enter on a bar to filter.");
    const g = svg.append("g").attr("transform", "translate(" + m.left + "," + m.top + ")");
    bm.g = g;

    // Clicking empty space clears this view's selection
    g.append("rect").attr("width", iw).attr("height", ih + m.bottom).attr("fill", "transparent")
      .on("click", () => { S.bmi = null; IV.updateAll(IV.DUR); });
    g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", ih).attr("y2", ih).attr("stroke", "#8a929b");

    bm.bars = g.selectAll("g.barg").data(IV.BMI_ORDER).join("g").attr("class", "barg")
      .attr("tabindex", 0).attr("role", "button")
      .on("click", (ev, c) => { ev.stopPropagation(); IV.toggle("bmi", c); })
      .on("keydown", (ev, c) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); IV.toggle("bmi", c); } })
      .on("mousemove", (ev, c) => tooltip(ev, c))
      .on("mouseleave", IV.hideTip);
    bm.bars.append("rect").attr("class", "bar").attr("x", c => x(c)).attr("width", x.bandwidth()).attr("y", ih).attr("height", 0).attr("fill", IV.BAR);
    // 95% confidence whisker: one vertical line and two caps
    for (const cls of ["stem", "capHi", "capLo"]) bm.bars.append("line").attr("class", "whisker " + cls);
    bm.bars.append("text").attr("class", "bar-label").attr("text-anchor", "middle").attr("x", c => x(c) + x.bandwidth() / 2).text("");

    g.selectAll("text.cat-label").data(IV.BMI_ORDER).join("text").attr("class", "cat-label").attr("text-anchor", "middle")
      .attr("x", c => x(c) + x.bandwidth() / 2).attr("y", ih + 18).text(c => c);
    bm.nLabels = g.selectAll("text.n-label").data(IV.BMI_ORDER).join("text").attr("class", "n-label").attr("text-anchor", "middle")
      .attr("x", c => x(c) + x.bandwidth() / 2).attr("y", ih + 33).text("");
  }

  const stats = () => d3.rollup(IV.forBmi(), IV.summarize, d => d.bmi_category);

  function update(dur) {
    if (!bm.bars) return;
    const rows = stats();
    const get = (c, k) => rows.has(c) ? rows.get(c)[k] : 0;
    const top = d3.max(IV.BMI_ORDER, c => get(c, "mean") + get(c, "ci")) || 1;
    bm.y.domain([0, top * 1.1]);
    const cx = c => bm.x(c) + bm.x.bandwidth() / 2, cap = 6;

    const fillFor = c => !S.bmi ? IV.BAR : (c === S.bmi ? IV.BAR_SEL : IV.BAR_DIM);
    bm.bars.select("rect.bar").transition().duration(dur).attr("fill", fillFor)
      .attr("y", c => bm.y(get(c, "mean"))).attr("height", c => Math.max(0, bm.ih - bm.y(get(c, "mean"))));
    bm.bars.select(".stem").transition().duration(dur).attr("x1", cx).attr("x2", cx)
      .attr("y1", c => bm.y(get(c, "mean") - get(c, "ci"))).attr("y2", c => bm.y(get(c, "mean") + get(c, "ci")));
    bm.bars.select(".capHi").transition().duration(dur).attr("x1", c => cx(c) - cap).attr("x2", c => cx(c) + cap)
      .attr("y1", c => bm.y(get(c, "mean") + get(c, "ci"))).attr("y2", c => bm.y(get(c, "mean") + get(c, "ci")));
    bm.bars.select(".capLo").transition().duration(dur).attr("x1", c => cx(c) - cap).attr("x2", c => cx(c) + cap)
      .attr("y1", c => bm.y(get(c, "mean") - get(c, "ci"))).attr("y2", c => bm.y(get(c, "mean") - get(c, "ci")));
    bm.bars.select("text").text(c => rows.has(c) ? IV.fmtK(rows.get(c).mean) : "-")
      .transition().duration(dur).attr("y", c => bm.y(get(c, "mean") + get(c, "ci")) - 6);
    bm.nLabels.text(c => rows.has(c) ? "n = " + IV.fmtInt(rows.get(c).n) + (rows.get(c).n < SMALL_N ? " *" : "") : "n = 0");

    bm.bars.attr("aria-pressed", c => S.bmi === c).attr("aria-label", c => rows.has(c)
      ? c + ": average " + IV.fmtUSD(rows.get(c).mean) + ", " + IV.people(rows.get(c).n)
      : c + ": no people in the current selection");
  }

  function tooltip(ev, c) {
    const r = stats().get(c);
    IV.showTip(r
      ? "<b>" + c + "</b><br>Average charges: <b>" + IV.fmtUSD(r.mean) + "</b><br>" +
        "95% CI: " + IV.fmtUSD(Math.max(0, r.mean - r.ci)) + " to " + IV.fmtUSD(r.mean + r.ci) + "<br>" +
        IV.people(r.n) + " &middot; " + pct(r.smk) + " smokers" +
        (r.n < SMALL_N ? "<br><i>Small group: interpret with care</i>" : "") + "<br><i>Click to filter all views</i>"
      : "<b>" + c + "</b><br>No people in the current selection", ev);
  }

  IV.bmi = { layout, update };
})();
