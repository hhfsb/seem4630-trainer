/* Case study course — decision trees in practice. */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "cases-trees",
  topic: "cases",
  order: 2, prio: 6,
  title: "Boston Globe and COVID-19 decision trees",
  steps: [
    {
      title: "Boston Globe: tree as a variable screen, regression as the model",
      body: "<p><b>Situation:</b> the Boston Globe must know how many copies each of ~300 towns <em>should</em> sell, so it can find towns that underperform. For every town it has the actual copies delivered and <b>22 census columns</b>.</p><ul><li><b>1. Grow a tree on all 22 columns — as a screen, not a model.</b> It splits on owner-occupancy ≥ 70%, then on college share ≥ 45%. <b>19 of the 22 columns never win a split</b>, so they are dropped.</li><li><b>2. Fit a regression on the 3 survivors:</b> copies = 0.60×households + 2,000×owner-share + 1,600×college-share. <em>This</em> is the model that gets used; the tree is thrown away.</li></ul><p><b>Worked:</b> a town with 5,000 households, 75% owner-occupied, 50% college → 3,000 + 1,500 + 800 = <b>5,300 expected</b>. It actually delivers <b>4,100</b> — <b>1,200 copies (23% short)</b>. That shortfall is the untapped town. Slide it.</p>",
      sliders: [ {key:"act", label:"actual circulation (copies)", min:500, max:6000, step:100, value:4100} ],
      draw: function(v){
        var EXP = 5300, act = v.act, gap = act - EXP;
        var pct = Math.round(gap / EXP * 100);
        var untapped = gap < -0.10 * EXP;
        var mx = 6000, x0 = 196, wMax = 190;
        var expW = (EXP / mx) * wMax, actW = (act / mx) * wMax;
        var col = untapped ? "#b91c1c" : (gap >= 0 ? "#0f766e" : "#b45309");
        var s = '';
        s += '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="4" y="12" font-size="8.5" fill="#94a3b8">tree on 22 census columns</text>';
        s += '<line x1="97" y1="38" x2="40" y2="72" stroke="#0f766e" stroke-width="2.5"/>';
        s += '<line x1="97" y1="38" x2="153" y2="72" stroke="#94a3b8" stroke-width="1.5"/>';
        s += '<text x="50" y="66" font-size="7" fill="#94a3b8">yes</text>';
        s += '<text x="118" y="66" font-size="7" fill="#94a3b8">no</text>';
        s += '<rect x="52" y="16" width="90" height="22" rx="4" fill="#fff" stroke="#0f766e"/>';
        s += '<text x="97" y="31" font-size="8.5" text-anchor="middle" fill="#0f766e">owner &ge; 70%?</text>';
        s += '<rect x="2" y="72" width="76" height="20" rx="4" fill="#fff" stroke="#0f766e"/>';
        s += '<text x="40" y="86" font-size="7.5" text-anchor="middle" fill="#0f766e">college &ge; 45%?</text>';
        s += '<rect x="120" y="72" width="66" height="20" rx="4" fill="#fff" stroke="#94a3b8"/>';
        s += '<text x="153" y="86" font-size="8" text-anchor="middle" fill="#64748b">3,100</text>';
        s += '<line x1="40" y1="92" x2="22" y2="124" stroke="#0f766e" stroke-width="2.5"/>';
        s += '<line x1="40" y1="92" x2="76" y2="124" stroke="#0f766e" stroke-width="2.5"/>';
        s += '<rect x="0" y="124" width="44" height="20" rx="4" fill="#fff" stroke="#94a3b8"/>';
        s += '<text x="22" y="138" font-size="8" text-anchor="middle" fill="#64748b">4,400</text>';
        s += '<rect x="54" y="124" width="44" height="20" rx="4" fill="#d1fae5" stroke="#0f766e" stroke-width="2"/>';
        s += '<text x="76" y="138" font-size="8" text-anchor="middle" fill="#065f46">5,300</text>';
        s += '<text x="4" y="162" font-size="8" fill="#b45309">19 of 22 columns never split</text>';
        s += '<text x="4" y="174" font-size="8" fill="#b45309">&#8594; dropped, 3 kept</text>';
        s += '<text x="4" y="196" font-size="8" fill="#0f766e">this town = green leaf</text>';
        s += '<line x1="188" y1="8" x2="188" y2="232" stroke="#e2e8f0"/>';
        s += '<text x="' + x0 + '" y="26" font-size="9.5" fill="#334155">expected 5,300</text>';
        s += '<rect x="' + x0 + '" y="32" width="' + expW.toFixed(1) + '" height="15" rx="3" fill="#cbd5e1"/>';
        s += '<text x="' + x0 + '" y="68" font-size="9.5" fill="#334155">actual ' + act + '</text>';
        s += '<rect x="' + x0 + '" y="74" width="' + actW.toFixed(1) + '" height="15" rx="3" fill="' + col + '"/>';
        s += '<text x="' + x0 + '" y="106" font-size="10.5" fill="' + col + '">gap ' + (gap >= 0 ? '+' : '') + gap + ' (' + (pct >= 0 ? '+' : '') + pct + '%)</text>';
        if (untapped) {
          s += '<rect x="' + x0 + '" y="114" width="150" height="22" rx="11" fill="#b91c1c"/>';
          s += '<text x="' + (x0 + 75) + '" y="129" font-size="9.5" text-anchor="middle" fill="#fff">UNTAPPED TOWN</text>';
          s += '<text x="' + x0 + '" y="151" font-size="8.5" fill="#b91c1c">' + Math.abs(gap) + ' copies/week unearned</text>';
        } else if (gap >= 0) {
          s += '<rect x="' + x0 + '" y="114" width="150" height="22" rx="11" fill="#0f766e"/>';
          s += '<text x="' + (x0 + 75) + '" y="129" font-size="9.5" text-anchor="middle" fill="#fff">AT / ABOVE EXPECTED</text>';
          s += '<text x="' + x0 + '" y="151" font-size="8.5" fill="#0f766e">no gap to chase here</text>';
        } else {
          s += '<rect x="' + x0 + '" y="114" width="150" height="22" rx="11" fill="#b45309"/>';
          s += '<text x="' + (x0 + 75) + '" y="129" font-size="9.5" text-anchor="middle" fill="#fff">SLIGHTLY UNDER</text>';
          s += '<text x="' + x0 + '" y="151" font-size="8.5" fill="#b45309">' + Math.abs(gap) + ' copies/week short</text>';
        }
        s += '<text x="' + x0 + '" y="176" font-size="8" fill="#475569">expected = 0.60(5,000) + 2,000(0.75)</text>';
        s += '<text x="' + x0 + '" y="188" font-size="8" fill="#475569">+ 1,600(0.50) = 5,300</text>';
        s += '<text x="' + x0 + '" y="208" font-size="8" fill="#94a3b8">tree = screen &#183; regression = model</text>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var EXP = 5300, gap = v.act - EXP, pct = Math.round(gap / EXP * 100);
        return "<b>actual " + v.act + " vs expected 5,300 &#8594; gap " + (gap >= 0 ? "+" : "") + gap +
          " (" + (pct >= 0 ? "+" : "") + pct + "%)</b> &#183; " +
          (gap < -0.10 * EXP
            ? Math.abs(gap) + " copies a week the town is not selling: an untapped town, flagged for a sales push."
            : "at or near the regression's expectation, so nothing to chase here.");
      },
      q: "That town (5,000 households, 75% owner-occupied, 50% college) is expected to sell 5,300 but sells 4,100. What did the tree actually contribute?",
      options: [
        "It forecast the 5,300 itself — the regression was a redundant second opinion",
        "It screened 22 columns down to 3, the regression turned those 3 into 5,300, and the 1,200 shortfall names the untapped town",
        "It selected the 3 columns and also set the 0.60 / 2,000 / 1,600 coefficients by averaging leaf means"
      ],
      answer: 1,
      why: "Tree = variable selection / exploration; final model = regression on 3 variables. Exam phrasing: “a tree was used to screen ~20 candidates, then a regression was fitted on the variables it surfaced”. The business output is the residual: 4,100 − 5,300 = −1,200."
    },
    {
      title: "COVID-19: the rule path a clinician can read",
      body: "<p><b>Situation:</b> a COVID ward admits <b>40 patients a night</b> and has <b>6 ICU beds</b> free. Someone must turn each patient's numbers into a bed decision in seconds — and still justify it afterwards.</p><p><b>What the tree says, in order:</b> ask <b>SpO₂ &lt; 92%?</b> then ask <b>age ≥ 65%?</b> Two questions, at most 4 leaves, no arithmetic on the ward floor. Take <b>SpO₂ 89%, age 71</b>: yes → yes → leaf <b>High → ICU</b>. The prediction <em>is</em> the sentence “SpO₂ 89 and age 71, so ICU”.</p><p><b>Why the tree is kept:</b> the same 4 leaves double as a capacity plan — last month's leaf sizes (132 / 410 / 298 / 360 out of 1,200 admissions) say how many beds each rule sends where. Move the sliders: the lit path is the decision.</p>",
      sliders: [
        {key:"spo2", label:"oxygen saturation SpO₂ (%)", min:80, max:100, step:1, value:95},
        {key:"age", label:"patient age (years)", min:30, max:90, step:1, value:60}
      ],
      draw: function(v){
        var low = v.spo2 < 92;
        var old = v.age >= 65;
        var leaf = low ? (old ? 0 : 1) : (old ? 2 : 3);
        var counts = [132, 410, 298, 360];
        var names = ["High &#8594; ICU", "Mod &#8594; ward", "Mod &#8594; watch", "Low &#8594; home"];
        var GR = "#b91c1c", GY = "#cbd5e1";
        var s = '';
        function seg(x1, y1, x2, y2, on){
          return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
            '" stroke="' + (on ? GR : GY) + '" stroke-width="' + (on ? 3 : 1.5) + '"/>';
        }
        function box(cx, cy, l1, l2, on){
          var t = '<rect x="' + (cx - 38) + '" y="' + cy + '" width="76" height="26" rx="4" fill="' +
            (on ? "#fee2e2" : "#fff") + '" stroke="' + (on ? GR : "#94a3b8") +
            '" stroke-width="' + (on ? 2 : 1) + '"/>' +
            '<text x="' + cx + '" y="' + (cy + 11) + '" font-size="8" text-anchor="middle" fill="' +
            (on ? "#7f1d1d" : "#475569") + '">' + l1 + '</text>';
          if (l2) t += '<text x="' + cx + '" y="' + (cy + 21) + '" font-size="7" text-anchor="middle" fill="' +
            (on ? "#b91c1c" : "#94a3b8") + '">' + l2 + '</text>';
          return t;
        }
        s += '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="4" y="12" font-size="8.5" fill="#94a3b8">1,200 admissions last month</text>';
        s += seg(200, 40, 110, 84, low);
        s += seg(200, 40, 290, 84, !low);
        s += seg(110, 110, 46, 150, low && old);
        s += seg(110, 110, 148, 150, low && !old);
        s += seg(290, 110, 252, 150, !low && old);
        s += seg(290, 110, 354, 150, !low && !old);
        s += box(200, 14, "SpO&#8322; &lt; 92?", null, true);
        s += box(110, 84, "age &ge; 65?", null, low);
        s += box(290, 84, "age &ge; 65?", null, !low);
        s += box(46, 150, names[0], counts[0] + " pts", leaf === 0);
        s += box(148, 150, names[1], counts[1] + " pts", leaf === 1);
        s += box(252, 150, names[2], counts[2] + " pts", leaf === 2);
        s += box(354, 150, names[3], counts[3] + " pts", leaf === 3);
        s += '<text x="200" y="200" font-size="9" text-anchor="middle" fill="' + (low || old ? GR : "#0f766e") + '">' +
          "SpO&#8322; " + v.spo2 + (low ? " &lt; 92" : " &ge; 92") + " &#8594; age " + v.age + (old ? " &ge; 65" : " &lt; 65") +
          ' &#8594; ' + (leaf === 0 ? "ICU" : leaf === 1 ? "ward" : leaf === 2 ? "watch" : "home care") + '</text>';
        s += '<text x="200" y="218" font-size="8" text-anchor="middle" fill="#64748b">this leaf took ' + counts[leaf] +
          ' of 1,200 admissions = ' + Math.round(counts[leaf] / 1200 * 100) + '% of the ward</text>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var low = v.spo2 < 92, old = v.age >= 65;
        var leaf = low ? (old ? "High risk &#8594; ICU" : "Moderate &#8594; ward") : (old ? "Moderate &#8594; watch" : "Low &#8594; home care");
        return "<b>" + leaf + "</b> &#183; path length 2 (" + (low ? "SpO&#8322; below 92" : "SpO&#8322; 92+") + ", " +
          (old ? "age 65+" : "age under 65") + "). A clinician can repeat this rule out loud — that is the selling point.";
      },
      q: "The ward asks: “why ICU?” for that SpO₂ 89 / age 71 patient. What does this tree hand back?",
      options: [
        "A probability of 0.87 averaged over 12 weighted features, with no single reason attached",
        "The literal rule path — SpO₂ 89 < 92, then age 71 ≥ 65, so the ICU leaf — two facts a clinician can check and defend",
        "A variable-importance ranking, which clinicians read instead of the rule"
      ],
      answer: 1,
      why: "Interpretability is the deliverable: the decision is a two-question rule, and the same leaf sizes (132 of 1,200 to ICU) become the capacity plan. A boosted ensemble might score better on AUC but cannot hand back a sentence the ward can act on and audit."
    },
    {
      title: "Checkpoint: tree as product vs. tree as stepping stone",
      body: "<p><b>Situation:</b> the same algorithm — if-then splits, a handful of leaves — in both studies. Ask the one question that separates them: <em>what is used next Monday?</em></p><ul><li><b>COVID-19 → the tree is the product.</b> 2 questions, 4 leaves, <b>132 of 1,200 admissions</b> routed to ICU. The rules themselves are the deliverable; a clinician reads the path and defends it.</li><li><b>Boston Globe → the tree was a stepping stone.</b> <b>22 columns → 3 kept</b>, then a regression giving <b>5,300 expected</b> against 4,100 actual. Nobody reads the tree; the <b>1,200 numeric gap</b> does the work.</li></ul><p><b>Exam phrasing:</b> “the tree was used for <b>variable selection / data exploration</b>; the final model was a <b>regression</b> on the variables it surfaced.”</p>",
      draw: function(){
        var s = '';
        s += '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<rect x="12" y="20" width="176" height="200" rx="8" fill="#fff" stroke="#b91c1c" stroke-width="2"/>';
        s += '<text x="100" y="44" font-size="12" text-anchor="middle" fill="#b91c1c">COVID-19 triage</text>';
        s += '<text x="24" y="68" font-size="10" fill="#334155">tree = THE MODEL</text>';
        s += '<text x="24" y="88" font-size="8.5" fill="#64748b">2 questions, 4 leaves</text>';
        s += '<text x="24" y="103" font-size="8.5" fill="#64748b">132 of 1,200 admissions</text>';
        s += '<text x="24" y="118" font-size="8.5" fill="#64748b">rules read out loud by</text>';
        s += '<text x="24" y="133" font-size="8.5" fill="#64748b">clinicians, no refit</text>';
        s += '<text x="24" y="160" font-size="9" fill="#b91c1c">deliverable = the rules</text>';
        s += '<rect x="24" y="172" width="152" height="24" rx="12" fill="#fee2e2"/>';
        s += '<text x="100" y="188" font-size="9" text-anchor="middle" fill="#7f1d1d">keep the tree</text>';
        s += '<rect x="212" y="20" width="176" height="200" rx="8" fill="#fff" stroke="#0f766e" stroke-width="2"/>';
        s += '<text x="300" y="44" font-size="12" text-anchor="middle" fill="#0f766e">Boston Globe</text>';
        s += '<text x="224" y="68" font-size="10" fill="#334155">tree = A SCREEN</text>';
        s += '<text x="224" y="88" font-size="8.5" fill="#64748b">22 columns &#8594; 3 kept</text>';
        s += '<text x="224" y="103" font-size="8.5" fill="#64748b">regression: 5,300 expected</text>';
        s += '<text x="224" y="118" font-size="8.5" fill="#64748b">vs 4,100 actual = 1,200 gap</text>';
        s += '<text x="224" y="133" font-size="8.5" fill="#64748b">tree never shipped</text>';
        s += '<text x="224" y="160" font-size="9" fill="#0f766e">deliverable = the regression</text>';
        s += '<rect x="224" y="172" width="152" height="24" rx="12" fill="#d1fae5"/>';
        s += '<text x="300" y="188" font-size="9" text-anchor="middle" fill="#065f46">drop the tree</text>';
        s += '</svg>';
        return s;
      },
      q: "Both studies fit a tree. In which one is the tree itself the deployed model, and which number proves it?",
      options: [
        "COVID-19 — the 2-question path routes 132 of 1,200 admissions to ICU, and that rule is what the ward actually uses",
        "Boston Globe — the green leaf value 5,300 is the expected circulation that gets acted on",
        "Neither — in both studies the tree only screened variables for a regression fitted afterwards"
      ],
      answer: 0,
      why: "COVID keeps the tree because the rules are what clinicians act on and defend (132/1,200 to ICU is a capacity plan). Boston Globe drops it: the tree only reduced 22 columns to 3, and the 5,300 expected value came from the regression, with the −1,200 residual finding the untapped town."
    }
  ]
});
