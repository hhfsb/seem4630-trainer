/* Case studies 1 — retail: Walmart, Amazon/Alibaba, and the one-sentence answer template. */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "cases-retail",
  topic: "cases",
  order: 1, prio: 5,
  title: "Walmart, Amazon and Alibaba",
  steps: [
    {
      title: "Walmart: from weather to a stock decision",
      body: "<p><b>Situation:</b> it is Thursday and a Walmart store must commit next week's order for a product that expires. Order 100 units and a heat week empties the shelf — every missing unit is lost margin. Order 140 and a mild week sends 40 units to the bin.</p><ul><li><b>Data</b> — 104 weeks of transactions, warehouse stock, local weather, social mentions.</li><li><b>Technique</b> — regress next week's units on those columns → a forecast, here 100 units.</li><li><b>Decision</b> — how many units to hold: the forecast plus a buffer.</li><li><b>Value / risk</b> — fewer stock-outs, less waste, better margin; the risk is a promotion or heatwave the model never saw.</li></ul><p>Drag the horizon and the buffer. The readout states the decision and what it costs.</p>",
      sliders: [
        {key:"lead", label:"forecast lead time (weeks)", min:1, max:10, step:1, value:10},
        {key:"buf", label:"safety buffer (%)", min:0, max:35, step:1, value:10}
      ],
      draw: function(v){
        var L = Math.round(v.lead), buf = v.buf, i, D = [], full = 0, over = 0;
        var amp = 12 * Math.sqrt(L), stock = 100 * (1 + buf / 100);
        for (i = 0; i < 12; i++) D.push(100 + amp * Math.sin(2 * Math.PI * (i * 5 + 1) / 12));
        for (i = 0; i < 12; i++) { if (D[i] > stock) full += D[i] - stock; else over += stock - D[i]; }
        var X = function(k){ return 40 + k / 11 * 320; };
        var Y = function(d){ var y = 126 - (d - 55) / 95 * 92; return y < 20 ? 20 : (y > 128 ? 128 : y); };
        var dD = "";
        for (i = 0; i < 12; i++) dD += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(D[i]).toFixed(1) + " ";
        var B = function(val){ return Math.min(330, val * 0.6); };
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<line x1="40" y1="18" x2="40" y2="128" stroke="#94a3b8"/>' +
          '<line x1="40" y1="128" x2="365" y2="128" stroke="#94a3b8"/>' +
          '<line x1="40" y1="' + Y(100).toFixed(1) + '" x2="365" y2="' + Y(100).toFixed(1) + '" stroke="#cbd5e1" stroke-dasharray="3 4"/>' +
          '<line x1="40" y1="' + Y(stock).toFixed(1) + '" x2="365" y2="' + Y(stock).toFixed(1) + '" stroke="#b45309" stroke-width="2" stroke-dasharray="6 3"/>' +
          '<path d="' + dD + '" fill="none" stroke="#0f766e" stroke-width="2.5"/>' +
          '<text x="245" y="20" font-size="10" fill="#0f766e">actual weekly demand</text>' +
          '<text x="245" y="' + (Y(stock) - 4).toFixed(1) + '" font-size="10" fill="#b45309">hold ' + Math.round(stock) + ' units/wk</text>' +
          '<text x="6" y="20" font-size="9" fill="#64748b">units</text>' +
          '<text x="330" y="142" font-size="9" fill="#64748b">week</text>' +
          '<text x="40" y="154" font-size="10" fill="#7f1d1d">lost sales ' + Math.round(full) + ' units</text>' +
          '<rect x="40" y="158" width="' + B(full).toFixed(1) + '" height="13" rx="4" fill="#dc2626"/>' +
          '<text x="40" y="188" font-size="10" fill="#1e3a8a">waste ' + Math.round(over) + ' units</text>' +
          '<rect x="40" y="192" width="' + B(over).toFixed(1) + '" height="13" rx="4" fill="#2563eb"/>' +
          '<text x="40" y="222" font-size="9" fill="#475569">longer horizon lifts both bars · buffer moves lost sales into waste</text>' +
          '</svg>';
      },
      note: function(v){
        var L = Math.round(v.lead), buf = v.buf, i, D = [], full = 0, over = 0;
        var amp = 12 * Math.sqrt(L), stock = 100 * (1 + buf / 100);
        for (i = 0; i < 12; i++) D.push(100 + amp * Math.sin(2 * Math.PI * (i * 5 + 1) / 12));
        for (i = 0; i < 12; i++) { if (D[i] > stock) full += D[i] - stock; else over += stock - D[i]; }
        var sim = function(b){
          var s2 = 100 * (1 + b / 100), fu = 0, ov = 0;
          for (var k = 0; k < 12; k++) { if (D[k] > s2) fu += D[k] - s2; else ov += s2 - D[k]; }
          return { fu: fu, ov: ov };
        };
        var need = 60, r, b;
        for (b = 0; b <= 60; b++) { r = sim(b); if (r.fu <= 20) { need = b; break; } }
        return "<b>Decision: hold " + Math.round(stock) + " units a week</b> (forecast 100 + " + buf + "% buffer) → " + Math.round(full) + " units of lost sales and " + Math.round(over) + " units wasted over 12 weeks. " +
          "At this " + L + "-week horizon, keeping lost sales at 20 units needs a " + need + "% buffer — <b>stock " + need + " more units than the bare forecast</b>: lost sales fall to " + Math.round(r.fu) + ", waste rises to " + Math.round(r.ov) + ".";
      },
      q: "Weekly demand noise is 20 units, independent across weeks. Over a 4-week lead time the forecast error is 40 units (√4 × 20); over a 1-week lead time it is…",
      options: ["10 units", "20 units", "40 units", "80 units"],
      answer: 1,
      why: "σ over L weeks = √L × σ_weekly, so √1 × 20 = 20. Halving the horizon halves the error, and the buffer that keeps lost sales at 20 units falls with it — which is the real business case for Walmart's analytics spend."
    },
    {
      title: "Amazon, Alibaba: recommend or don't",
      body: "<p><b>Situation:</b> Amazon has 12 slots on a product page and 120 candidate items — 30 the shopper would buy, 90 they would ignore. A model scores every item 0–1. Showing an item is an action, so one threshold decides it: score ≥ t → <b>recommend</b>.</p><ul><li><b>Data</b> — click, search, basket and purchase logs from millions of sessions.</li><li><b>Technique</b> — a recommender ranks the 120 items by predicted relevance; Alibaba also runs demand forecasting, dynamic pricing, logistics routing and fraud detection on the same logs.</li><li><b>Decision</b> — cut the ranking at t: show the ones above, hide the rest.</li><li><b>Value / risk</b> — conversion and retention up, screening cost down; the risk is a wasted slot (low precision) or a missed sale (low recall).</li></ul><p>Drag t: the bars are precision and recall, the line underneath is how many items you actually show.</p>",
      sliders: [ {key:"t", label:"decision threshold t", min:0.05, max:0.95, step:0.05, value:0.45} ],
      draw: function(v){
        var rel = [], irr = [], i, tp = 0, fn = 0, fp = 0, tn = 0;
        for (i = 0; i < 30; i++) rel.push(0.25 + 0.75 * ((i * 37) % 100) / 100);
        for (i = 0; i < 90; i++) irr.push(0.70 * ((i * 53) % 100) / 100);
        var SX = function(s){ return 40 + s * 320; };
        var dots = "";
        for (i = 0; i < rel.length; i++) {
          var hit = rel[i] >= v.t;
          if (hit) tp++; else fn++;
          dots += '<circle cx="' + SX(rel[i]).toFixed(1) + '" cy="44" r="3.4" fill="' + (hit ? "#0f766e" : "none") + '" stroke="#0f766e" stroke-width="1.4"/>';
        }
        for (i = 0; i < irr.length; i++) {
          var bad = irr[i] >= v.t;
          if (bad) fp++; else tn++;
          dots += '<circle cx="' + SX(irr[i]).toFixed(1) + '" cy="68" r="3.4" fill="' + (bad ? "#dc2626" : "#cbd5e1") + '"/>';
        }
        var prec = (tp + fp) ? tp / (tp + fp) : 0;
        var rec = tp / 30;
        var H = function(p){ return Math.max(1, p * 66); };
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="40" y="22" font-size="10" fill="#334155">30 items the shopper would buy (top) vs 90 they would not (bottom)</text>' +
          dots +
          '<line x1="' + SX(v.t).toFixed(1) + '" y1="30" x2="' + SX(v.t).toFixed(1) + '" y2="82" stroke="#b45309" stroke-width="2" stroke-dasharray="4 3"/>' +
          '<text x="' + (SX(v.t) - 4).toFixed(1) + '" y="94" font-size="9" fill="#b45309">t</text>' +
          '<text x="40" y="106" font-size="9" fill="#64748b">\u2190 don\u2019t show</text>' +
          '<text x="305" y="106" font-size="9" fill="#64748b">show \u2192</text>' +
          '<line x1="40" y1="190" x2="365" y2="190" stroke="#94a3b8"/>' +
          '<rect x="90" y="' + (190 - H(prec)).toFixed(1) + '" width="80" height="' + H(prec).toFixed(1) + '" fill="#0f766e"/>' +
          '<rect x="240" y="' + (190 - H(rec)).toFixed(1) + '" width="80" height="' + H(rec).toFixed(1) + '" fill="#7c3aed"/>' +
          '<text x="96" y="' + (184 - H(prec)).toFixed(1) + '" font-size="10" fill="#0f766e">' + prec.toFixed(2) + '</text>' +
          '<text x="246" y="' + (184 - H(rec)).toFixed(1) + '" font-size="10" fill="#7c3aed">' + rec.toFixed(2) + '</text>' +
          '<text x="94" y="204" font-size="10" fill="#334155">precision</text>' +
          '<text x="248" y="204" font-size="10" fill="#334155">recall</text>' +
          '<text x="40" y="226" font-size="9" fill="#475569">decision: show ' + (tp + fp) + ' of 120 items \u2014 ' + tp + ' right, ' + fp + ' wasted slots, ' + fn + ' missed</text>' +
          '</svg>';
      },
      note: function(v){
        var rel = [], irr = [], i;
        for (i = 0; i < 30; i++) rel.push(0.25 + 0.75 * ((i * 37) % 100) / 100);
        for (i = 0; i < 90; i++) irr.push(0.70 * ((i * 53) % 100) / 100);
        var at = function(t){
          var tp = 0, fp = 0;
          for (var k = 0; k < rel.length; k++) if (rel[k] >= t) tp++;
          for (var m = 0; m < irr.length; m++) if (irr[m] >= t) fp++;
          return { n: tp + fp, tp: tp, fp: fp, p: (tp + fp) ? tp / (tp + fp) : 0 };
        };
        var lo = at(0.2), hi = at(0.7), now = at(v.t);
        return "<b>t = " + v.t.toFixed(2) + " → show " + now.n + " of 120 items</b>: " + now.tp + " wanted, " + now.fp + " wasted slots, " + (30 - now.tp) + " missed. " +
          "Compare the ends: at 0.20 you show " + lo.n + " items and only " + lo.tp + " are wanted (" + Math.round(lo.p * 100) + "% precision); at 0.70 you show " + hi.n + ", all wanted, and miss " + (30 - hi.tp) + " of the 30. Fewer slots per page pushes t up.";
      },
      q: "At some threshold the recommender shows 24 items: 18 are truly wanted, 6 are not, and 12 wanted items were skipped. What are precision and recall?",
      options: ["precision 0.75, recall 0.60", "precision 0.60, recall 0.75", "precision 0.75, recall 0.75", "precision 0.90, recall 0.60"],
      answer: 0,
      why: "Precision = TP/(TP+FP) = 18/24 = 0.75. Recall = TP/(TP+FN) = 18/30 = 0.60. Option 2 swaps the denominators — the trap, since both 24 and 30 are printed in the question."
    },
    {
      title: "The one sentence a case answer needs",
      body: "<p><b>Situation:</b> the exam hands you a company paragraph and asks what it should do with analytics. The marker is not checking that you can name a model — they are checking that you can carry one idea from raw data to a business outcome in four hops.</p><p>Write exactly this sentence, one clause per hop:</p><p><code>With &#10216;data&#10217;, &#10216;company&#10217; uses &#10216;technique&#10217; to &#10216;decision&#10217;, which &#10216;value&#10217;; the risk is &#10216;failure mode&#10217;.</code></p><ul><li>Each hop needs a noun you could point at: columns, a threshold, units, dollars, one specific failure.</li><li>A hop you skip is a mark you lose — a model with no decision, or value with no model, scores half.</li></ul><p>The graphic fills it in for Walmart.</p>",
      draw: function(){
        var row = function(y, colour, label, text){
          return '<rect x="14" y="' + (y - 7) + '" width="5" height="11" rx="2" fill="' + colour + '"/>' +
            '<text x="26" y="' + y + '" font-size="9.5" fill="#334155"><tspan fill="' + colour + '" font-weight="bold">' + label + '</tspan> \u2014 ' + text + '</text>';
        };
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="14" y="20" font-size="10.5" fill="#0f172a">One sentence, four hops \u2014 fill each blank with a noun</text>' +
          '<rect x="12" y="28" width="376" height="36" rx="6" fill="#e2e8f0"/>' +
          '<text x="22" y="44" font-size="9" fill="#334155">With \u27E8data\u27E9, \u27E8company\u27E9 uses \u27E8technique\u27E9 to \u27E8decision\u27E9,</text>' +
          '<text x="22" y="57" font-size="9" fill="#334155">which \u27E8value\u27E9; the risk is \u27E8failure mode\u27E9.</text>' +
          row(88, "#0f766e", "DATA", "104 weeks of transactions, warehouse stock, weather, social posts") +
          row(110, "#0e7490", "TECHNIQUE", "regression forecast \u2192 100 units next week") +
          row(132, "#7c3aed", "DECISION", "hold 128 units (forecast + 28 buffer), not 100") +
          row(154, "#b45309", "VALUE", "lost sales 142 \u2192 20 units; waste 142 \u2192 356 units") +
          row(176, "#be123c", "RISK", "a promotion or heatwave the model never saw") +
          '<text x="14" y="208" font-size="9.5" fill="#475569">Same shape as Amazon: click logs \u2192 recommender \u2192</text>' +
          '<text x="14" y="222" font-size="9.5" fill="#475569">threshold t = 0.45 \u2192 conversion up; risk = popularity loop.</text>' +
          '</svg>';
      },
      q: "A telco has 5 million records including who cancelled last quarter, and wants a ranked list of who will cancel next so offers go to the top 10% only. Which sentence scores full marks?",
      options: [
        "It should use machine learning on customer data to predict churn and improve retention.",
        "Subscription and usage logs feed a supervised classifier that scores each customer's churn probability; offers go only to the top 10%; value is revenue saved on a 5-million base, and the risk is precision inside that top 10%.",
        "A time-series model should forecast next month's total cancellations; the value is fewer cancellations.",
        "A recommender system should suggest retention products; the value is higher conversion."
      ],
      answer: 1,
      why: "Only option 2 names all four hops, and only a per-customer probability can rank — forecasting predicts a total, so it cannot pick a top 10%. Option 1 has a technique and a vague value with no decision and no risk, which is the half-mark answer."
    }
  ]
});
