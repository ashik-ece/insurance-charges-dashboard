/* summary.js: everything that summarises the current selection outside the three charts:
   the KPI tiles, the visible "selection state" bar with clearable chips, and the insight text computed from the data. */
(function () {
  "use strict";
  const IV = window.IV, S = IV.state;
  const pct1 = d3.format(".1%"), pct0 = d3.format(".0%"), oneDecimal = d3.format(".1f");

  function kpis() {
    const s = IV.selected();
    d3.select("#kpiAvg").text(s.length ? IV.fmtUSD(d3.mean(s, d => d.charges)) : "-");
    d3.select("#kpiSmk").text(s.length ? pct1(d3.mean(s, d => d.smoker === "Smoker" ? 1 : 0)) : "-");
    d3.select("#kpiN").text(IV.fmtInt(s.length));
    d3.select("#kpiNNote").text("of " + IV.fmtInt(IV.data.length) + " in the data");
  }

  // Selection state: says what is selected and lets each filter be cleared with one click
  function status() {
    const host = d3.select("#status");
    host.html("");
    const n = IV.selected().length;
    host.append("span").attr("class", "lead").html(IV.anyFilter()
      ? "Showing <b>" + IV.people(n) + "</b> of " + IV.fmtInt(IV.data.length) + ". Active filters (click to remove):"
      : "Showing <b>everyone</b> (" + IV.fmtInt(IV.data.length) + " people). Nothing is selected yet.");
    const k = v => "$" + Math.round(v / 1000) + "k";
    const items = [];
    if (S.smoker !== "All") items.push({ text: S.smoker === "Smoker" ? "Smokers only" : "Non-smokers only", clear: () => { S.smoker = "All"; } });
    if (S.brush) items.push({
      text: "Scatter box: ages " + Math.round(S.brush.a0) + "-" + Math.round(S.brush.a1) + ", " + k(S.brush.c0) + " to " + k(S.brush.c1),
      clear: () => { S.brush = null; IV.scatter.brushG().call(IV.scatter.brush().move, null); }
    });
    if (S.bmi) items.push({ text: "BMI: " + S.bmi, clear: () => { S.bmi = null; } });
    if (S.region) items.push({ text: "Region: " + S.region, clear: () => { S.region = null; } });
    host.selectAll("button.chip").data(items).join("button").attr("type", "button").attr("class", "chip")
      .attr("aria-label", d => "Remove filter: " + d.text)
      .html(d => d.text + " <span class=\"x\" aria-hidden=\"true\">×</span>")
      .on("click", (ev, d) => { d.clear(); IV.updateAll(IV.DUR); });
  }

  // Headline, captions and insight lines. Numbers come from the data (IV.facts) so they cannot go stale.
  function writeText() {
    const f = IV.facts();
    d3.select("#headline").text("Smokers pay " + oneDecimal(f.ratio) + "x more for medical care, and obesity widens the gap");
    d3.select("#scatterInsight").html(
      "<b>Why three bands?</b> Non-smokers form one tight band that rises with age. Smokers split in two by BMI: " +
      pct0(f.obeseSmokersOver30k) + " of smokers with BMI ≥ 30 are billed over $30k, against " + pct0(f.otherSmokersOver30k) +
      " of smokers below 30. Switch the colour to BMI to see it.");
    d3.select("#regionTitle").text("Region matters little: non-smokers differ by only about " + IV.fmtK(f.nsRegionRange) + " across regions");
    d3.select("#regionInsight").html(
      "Smokers differ by about " + IV.fmtK(f.smRegionRange) + " across regions, but their whiskers largely overlap, so that gap is uncertain. " +
      "* means fewer than 30 people.");
  }

  IV.summary = { kpis, status, writeText };
})();
