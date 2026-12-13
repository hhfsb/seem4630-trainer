/* logit-train — training a logistic regression: loss and the update rule. */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "logit-train",
  topic: "logit",
  order: 2, prio: 10,
  title: "Training: loss and the update rule",
  steps: [
    {
      title: "The most expensive mistake trains least",
      body: "<p>A borrower will repay (<code>y = 0</code>). Your model says <b>ŷ = 0.99 default</b> — the worst call you can make. Watch how hard training pushes back on it.</p><ul><li><b>Squared error</b> (ŷ − y)²: the push is 2(ŷ−y)·ŷ(1−ŷ) = 2 × 0.99 × 0.0099 = <b>0.020</b>. The sigmoid is saturated, so you correct almost nothing at the moment you are most wrong.</li><li><b>Cross-entropy</b> −ln(1−ŷ): the push is ŷ − y = <b>0.99</b> — 50× stronger, and it never fades.</li></ul><p>Drag ŷ: the grey curve tops out at <b>0.296</b> (ŷ = 0.67) then dies away, while the red line keeps climbing.</p><p><b>Hook:</b> squared error is a bell that rings loudest at “50/50” and goes silent at “certainly wrong”.</p>",
      sliders: [ {key:"p", label:"prediction ŷ  (true class y = 0)", min:0.01, max:0.99, step:0.01, value:0.9} ],
      draw: function(v){
        var p = v.p;
        var gsq = 2 * p * p * (1 - p);   /* 2(ŷ−y)·ŷ(1−ŷ) with y = 0 */
        var gce = p;                      /* ŷ − y with y = 0 */
        var X = function(t){ return 60 + t * 300; };
        var Y = function(g){ return 200 - g * 160; };
        var d1 = "", d2 = "";
        for (var i = 0; i <= 60; i++) {
          var t = 0.02 + 0.96 * i / 60;
          d1 += (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(2 * t * t * (1 - t)).toFixed(1) + " ";
          d2 += (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(t).toFixed(1) + " ";
        }
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="14" y="20" font-size="11" fill="#334155">true label y = 0 · model predicts ŷ = ' + p.toFixed(2) + '</text>';
        s += '<text x="14" y="36" font-size="9" fill="#64748b">vertical = how hard the weights get corrected</text>';
        s += '<text x="68" y="58" font-size="9" fill="#64748b">squared error push ' + gsq.toFixed(3) + '</text>';
        s += '<text x="68" y="72" font-size="9" fill="#b91c1c">cross-entropy push ' + gce.toFixed(3) + '</text>';
        s += '<line x1="60" y1="200" x2="360" y2="200" stroke="#94a3b8"/>';
        s += '<line x1="60" y1="40" x2="60" y2="200" stroke="#94a3b8"/>';
        s += '<text x="54" y="44" font-size="9" fill="#94a3b8" text-anchor="end">1</text>';
        s += '<text x="54" y="124" font-size="9" fill="#94a3b8" text-anchor="end">.5</text>';
        s += '<text x="54" y="204" font-size="9" fill="#94a3b8" text-anchor="end">0</text>';
        s += '<path d="' + d2 + '" fill="none" stroke="#b91c1c" stroke-width="2.5"/>';
        s += '<path d="' + d1 + '" fill="none" stroke="#64748b" stroke-width="2.5"/>';
        s += '<line x1="' + X(p).toFixed(1) + '" y1="40" x2="' + X(p).toFixed(1) + '" y2="200" stroke="#f59e0b" stroke-dasharray="4 4"/>';
        s += '<circle cx="' + X(p).toFixed(1) + '" cy="' + Y(gsq).toFixed(1) + '" r="4.5" fill="#64748b"/>';
        s += '<circle cx="' + X(p).toFixed(1) + '" cy="' + Y(gce).toFixed(1) + '" r="4.5" fill="#b91c1c"/>';
        s += '<text x="60" y="216" font-size="9" fill="#94a3b8" text-anchor="middle">0</text>';
        s += '<text x="210" y="216" font-size="9" fill="#94a3b8" text-anchor="middle">0.5</text>';
        s += '<text x="360" y="216" font-size="9" fill="#94a3b8" text-anchor="middle">1</text>';
        s += '<text x="374" y="200" font-size="10" fill="#64748b">ŷ</text>';
        s += '<text x="14" y="234" font-size="9" fill="#475569">at ŷ = 0.99 the grey push is 0.020 and the red is 0.990.</text>';
        return s + '</svg>';
      },
      note: function(v){
        var p = v.p, gsq = 2 * p * p * (1 - p), gce = p;
        return "<b>ŷ = " + p.toFixed(2) + "</b> · squared-error push <b>" + gsq.toFixed(3) + "</b> · cross-entropy push <b>" + gce.toFixed(3) + "</b> — cross-entropy corrects " + (gce / Math.max(gsq, 0.00001)).toFixed(0) + "× harder here.";
      },
      q: "At ŷ = 0.99 with y = 0, what push does squared error give, and why does it matter?",
      options: [
        "0.99 — the same as cross-entropy, so the choice of loss is cosmetic",
        "0.020, because a saturated sigmoid multiplies the error away, so training almost stops on its worst mistake",
        "0.980, the loss value itself, so the correction is huge",
        "2.00, because squaring doubles the error"
      ],
      answer: 1,
      why: "2(ŷ−y)·ŷ(1−ŷ) = 2 × 0.99 × 0.01 = 0.020, while cross-entropy gives ŷ − y = 0.99 — 50× more. A sigmoid at 0.99 has derivative 0.01, so squared error pays 1% of the correction exactly when the error is 99%."
    },
    {
      title: "What actually changes the weight: ŷ − y",
      body: "<p>You have the loss. Now you need the one number that moves a weight. Write <code>L = −[y ln ŷ + (1−y) ln(1−ŷ)]</code> with <code>ŷ = σ(z)</code>: the log and the sigmoid cancel each other, and what is left is the plain error.</p><ul><li><code>δ = ŷ − y</code> — prediction minus truth.</li><li><code>∂L/∂w<sub>j</sub> = δ · x<sub>j</sub></code> — the error scaled by that feature's value.</li><li><code>∂L/∂b = δ</code> — the error by itself.</li></ul><p>The nudge is therefore proportional to how wrong you are: at ŷ = 0.668 it is <b>0.668</b>, at ŷ = 0.02 it is <b>0.02</b>, and with η = 0.1 the weight moves 0.0668 versus 0.002. Slide ŷ onto y and learning stops by itself.</p><p><b>Hook:</b> push = (prediction − truth) × the input.</p>",
      init: function(){ return { y: 0 }; },
      sliders: [ {key:"p", label:"prediction ŷ", min:0.02, max:0.98, step:0.01, value:0.67} ],
      actions: [ {label:"Flip true label y", run:function(st){ st.y = st.y ? 0 : 1; }} ],
      draw: function(v, st){
        var p = v.p, y = (st && st.y) ? 1 : 0;
        var d = p - y;
        var X = function(t){ return 60 + t * 300; };
        var Y = function(dd){ return 120 - dd * 85; };
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="14" y="20" font-size="11" fill="#334155">ŷ = ' + p.toFixed(2) + ' · y = ' + y + ' → δ = ŷ − y = ' + d.toFixed(2) + '</text>';
        s += '<text x="14" y="36" font-size="9" fill="#64748b">the bar is the push η·δ·xⱼ on w₁ (x₁ = 1)</text>';
        s += '<line x1="60" y1="205" x2="360" y2="205" stroke="#94a3b8"/>';
        s += '<line x1="60" y1="30" x2="60" y2="205" stroke="#94a3b8"/>';
        s += '<line x1="60" y1="120" x2="360" y2="120" stroke="#e2e8f0" stroke-dasharray="4 4"/>';
        s += '<text x="52" y="46" font-size="9" fill="#94a3b8" text-anchor="end">+1</text>';
        s += '<text x="52" y="124" font-size="9" fill="#94a3b8" text-anchor="end">0</text>';
        s += '<text x="52" y="204" font-size="9" fill="#94a3b8" text-anchor="end">−1</text>';
        s += '<text x="24" y="112" font-size="10" fill="#64748b">δ</text>';
        s += '<path d="M' + X(0) + ' ' + Y(0 - y).toFixed(1) + ' L' + X(1) + ' ' + Y(1 - y).toFixed(1) + '" fill="none" stroke="#0f766e" stroke-width="2.5"/>';
        s += '<line x1="' + X(y) + '" y1="34" x2="' + X(y) + '" y2="205" stroke="#f59e0b" stroke-dasharray="4 4"/>';
        s += '<text x="' + (X(y) - 6) + '" y="48" font-size="9" fill="#b45309" text-anchor="end">δ = 0 here</text>';
        s += '<rect x="' + (X(p) - 7).toFixed(1) + '" y="' + Math.min(Y(0), Y(d)).toFixed(1) + '" width="14" height="' + Math.abs(Y(d) - Y(0)).toFixed(1) + '" fill="#0f766e" opacity="0.22"/>';
        s += '<circle cx="' + X(p).toFixed(1) + '" cy="' + Y(d).toFixed(1) + '" r="5" fill="#0f766e"/>';
        s += '<text x="60" y="222" font-size="9" fill="#94a3b8" text-anchor="middle">0</text>';
        s += '<text x="210" y="222" font-size="9" fill="#94a3b8" text-anchor="middle">0.5</text>';
        s += '<text x="360" y="222" font-size="9" fill="#94a3b8" text-anchor="middle">1</text>';
        s += '<text x="374" y="205" font-size="10" fill="#64748b">ŷ</text>';
        return s + '</svg>';
      },
      note: function(v, st){
        var y = (st && st.y) ? 1 : 0, d = v.p - y;
        return "<b>δ = " + v.p.toFixed(2) + " − " + y + " = " + d.toFixed(2) + "</b> · with η = 0.1 and x₁ = 1, w₁ moves by <b>" + (0.1 * d).toFixed(4) + "</b>. Put ŷ on " + y + " and the movement is exactly 0.";
      },
      q: "ŷ = 0.668 but the true label is y = 1. What is ∂L/∂b, and which way does b move with η = 0.1?",
      options: [
        "+0.668, so b falls by 0.067",
        "−0.332, so b rises by 0.033",
        "−0.668, so b falls by 0.067",
        "+0.332, so b rises by 0.033"
      ],
      answer: 1,
      why: "∂L/∂b = ŷ − y = 0.668 − 1 = −0.332. Descent subtracts the gradient, so b ← b + 0.1 × 0.332 = b + 0.033. Whatever the case, the sign always drags ŷ toward y."
    },
    {
      title: "The 10-mark step, line by line",
      body: "<p>This is the P10 question: <i>“with x = (1, 0), w = (0.4, 0.1), b = 0.3, y = 0 and η = 0.1, perform one step of gradient descent.”</i> Write four things, in this order:</p><ul><li><b>z</b> = w·x + b = 0.4(1) + 0.1(0) + 0.3 = <b>0.700</b></li><li><b>ŷ</b> = σ(0.700) = <b>0.668</b></li><li><b>δ</b> = ŷ − y = 0.668 − 0 = <b>0.668</b></li><li><b>update each parameter:</b> w₁ ← 0.4 − 0.1(0.668) = <b>0.333</b>, w₂ ← 0.1 − 0.1(0) = <b>0.100</b>, b ← 0.3 − 0.1(0.668) = <b>0.233</b></li></ul><p><b>Where a line dies:</b> x₂ = 0, so w₂'s gradient is exactly 0 and w₂ must stay 0.100. Students who update it anyway write <b>0.033</b> and lose that line.</p>",
      init: function(){ return { a: 0 }; },
      actions: [
        {label:"Apply the update", run:function(st){ st.a = 1; }},
        {label:"Reset", run:function(st){ st.a = 0; }}
      ],
      draw: function(v, st){
        var on = !!(st && st.a);
        var rows = [
          ["1  z = w·x + b = 0.4(1) + 0.1(0) + 0.3", "0.700", 0],
          ["2  ŷ = σ(0.700)", "0.668", 0],
          ["3  δ = ŷ − y = 0.668 − 0", "0.668", 0],
          ["4  ∂L/∂w₁ = δ·x₁ = 0.668 × 1", "0.668", 0],
          ["5  ∂L/∂w₂ = δ·x₂ = 0.668 × 0", "0", 0],
          ["6  ∂L/∂b  = δ", "0.668", 0],
          ["   w₁ ← 0.4 − 0.1 × 0.668 = 0.4 − 0.0668", "0.333", 1],
          ["   w₂ ← 0.1 − 0.1 × 0 = 0.1", "0.100", 1],
          ["   b  ← 0.3 − 0.1 × 0.668 = 0.3 − 0.0668", "0.233", 1]
        ];
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="14" y="14" font-size="9" fill="#94a3b8">x = (1, 0) · w = (0.4, 0.1) · b = 0.3 · y = 0 · η = 0.1</text>';
        for (var i = 0; i < rows.length; i++) {
          var y0 = 34 + i * 20;
          var col = rows[i][2] ? (on ? "#0f766e" : "#475569") : "#334155";
          var wt = (rows[i][2] && on) ? ' font-weight="bold"' : '';
          s += '<text x="16" y="' + y0 + '" font-size="10" fill="' + col + '"' + wt + '>' + rows[i][0] + '</text>';
          s += '<text x="384" y="' + y0 + '" font-size="10" fill="' + col + '"' + wt + ' text-anchor="end">' + rows[i][1] + '</text>';
        }
        s += '<rect x="12" y="212" width="376" height="24" rx="6" fill="' + (on ? "#0f766e" : "#e2e8f0") + '"/>';
        s += '<text x="200" y="228" font-size="10" fill="' + (on ? "#ffffff" : "#475569") + '" text-anchor="middle">' +
             (on ? "after:  w = (0.333, 0.100),  b = 0.233   — one step down the slope"
                 : "before:  w = (0.400, 0.100),  b = 0.300   — press “Apply the update”") + '</text>';
        return s + '</svg>';
      },
      note: function(){
        var p0 = 1 / (1 + Math.exp(-0.7));
        var w1 = 0.4 - 0.1 * p0, b = 0.3 - 0.1 * p0;
        var zn = w1 + b, pn = 1 / (1 + Math.exp(-zn));
        return "<b>δ = " + p0.toFixed(3) + "</b> · after the step ŷ = σ(" + zn.toFixed(3) + ") = " + pn.toFixed(3) + ", down from 0.668 — one step moves the prediction by only " + (0.668 - pn).toFixed(3) + ", which is why training loops.";
      },
      q: "Same example, but η = 0.5. What are w₁ and b after the step?",
      options: [
        "w₁ = 0.066, b = −0.034",
        "w₁ = 0.734, b = 0.634",
        "w₁ = 0.066, b = 0.034",
        "w₁ = 0.200, b = 0.100"
      ],
      answer: 0,
      why: "Both lines use the same δ = 0.668: w₁ ← 0.4 − 0.334 = 0.066 and b ← 0.3 − 0.334 = −0.034. A negative b is allowed. The pair 0.734 / 0.634 is the sign-flipped version — descent always subtracts."
    },
    {
      title: "45 seconds, four lines, ten marks",
      body: "<p>A marker has 20 scripts and about 45 seconds for yours. In that time they scan for four lines in order — z, ŷ, δ, then the update — and they check the numbers, not the prose.</p><ul><li><b>Sign flipped:</b> 0.4 + 0.0668 = 0.467 where 0.333 was wanted. Descent subtracts.</li><li><b>Forgot η:</b> 0.4 − 0.668 = −0.268. An odd negative weight almost always means you scaled by 1.</li><li><b>Moved w₂:</b> you wrote 0.033 where 0.100 was right, because x₂ = 0.</li></ul><p>When a paper says “show the steps”, those lines <i>are</i> the marks — the final weights are the cheapest part of the answer.</p>",
      draw: function(){
        var good = [
          "1  z = w·x + b  = 0.4(1) + 0.1(0) + 0.3 = 0.700",
          "2  ŷ = σ(0.700) = 0.668,   y = 0",
          "3  δ = ŷ − y    = 0.668 − 0 = 0.668",
          "4  w₁ ← 0.4 − 0.1(0.668) = 0.333",
          "5  w₂ ← 0.1 − 0.1(0)     = 0.100",
          "6  b  ← 0.3 − 0.1(0.668) = 0.233"
        ];
        var bad = [
          "✗ sign flipped: 0.4 + 0.0668 = 0.467",
          "✗ forgot η: 0.4 − 0.668 = −0.268",
          "✗ moved w₂ although x₂ = 0 → 0.033"
        ];
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<rect x="12" y="10" width="376" height="140" rx="8" fill="#ffffff" stroke="#0f766e"/>';
        s += '<text x="24" y="30" font-size="10" fill="#0f766e">full marks — write it in this order</text>';
        for (var i = 0; i < good.length; i++) {
          s += '<text x="24" y="' + (50 + i * 18) + '" font-size="10" fill="#334155">' + good[i] + '</text>';
        }
        s += '<rect x="12" y="158" width="376" height="72" rx="8" fill="#fef2f2" stroke="#fca5a5"/>';
        s += '<text x="24" y="176" font-size="10" fill="#b91c1c">where the marks leak</text>';
        for (var j = 0; j < bad.length; j++) {
          s += '<text x="24" y="' + (194 + j * 18) + '" font-size="10" fill="#b91c1c">' + bad[j] + '</text>';
        }
        return s + '</svg>';
      },
      q: "You are asked for “one step of gradient descent — show your steps”. Which answer earns full marks?",
      options: [
        "Just the answers: w = (0.333, 0.100), b = 0.233",
        "z = 0.700, then ŷ = 0.668, then δ = 0.668, then w₁ ← 0.4 − 0.1(0.668) = 0.333, w₂ ← 0.100, b ← 0.233",
        "The symbolic derivative ∂L/∂wⱼ = (ŷ − y)xⱼ, then the final weights, with no numbers substituted",
        "The loss before and after, showing that it decreased"
      ],
      answer: 1,
      why: "The repetition across past papers is the mark scheme: z → ŷ → δ → update, one line each with the arithmetic shown. Right final weights with missing lines still lose method marks, so always substitute the numbers."
    }
  ]
});
