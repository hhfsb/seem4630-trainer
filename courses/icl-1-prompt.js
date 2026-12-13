/* ICL — in-context learning vs fine-tuning */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "icl-prompt",
  topic: "icl",
  order: 1, prio: 4,
  title: "In-context learning vs fine-tuning",
  steps: [
    {
      title: "Anatomy of a prompt",
      body: "<p><b>Situation:</b> you have 20 labelled reviews, no GPU, and a model you are not allowed to retrain. You still want a review classifier — so you type one message instead of training.</p><ul><li><b>Instruction</b> — one sentence: \"classify the review as positive or negative\". 20 tokens.</li><li><b>Demonstrations</b> — 3 labelled reviews pasted as input → label pairs. 40 tokens each.</li><li><b>Query</b> — the 4th review with its label left blank. 30 tokens.</li></ul><p>That message is the <b>prompt</b>: 20 + 3×40 + 30 = <b>170 tokens</b>, one context window, one forward pass. The model answers by continuing the input → label pattern it just read — it never sees a gradient.</p><p><em>Hook: the prompt is the cheat sheet handed in with the exam; the student (θ) does not change.</em></p>",
      init: function(){ return { hi: 0 }; },
      actions: [
        { label: "Spotlight: instruction", run: function(st){ st.hi = 1; } },
        { label: "Spotlight: demos", run: function(st){ st.hi = 2; } },
        { label: "Spotlight: query", run: function(st){ st.hi = 3; } },
        { label: "Show all", run: function(st){ st.hi = 0; } }
      ],
      draw: function(v, st){
        var hi = (st && st.hi) || 0;
        function box(y, h, on){
          return '<rect x="14" y="' + y + '" width="372" height="' + h + '" rx="8" fill="' +
            (on ? '#fef3c7' : '#ffffff') + '" stroke="' + (on ? '#b45309' : '#cbd5e1') +
            '" stroke-width="' + (on ? 2 : 1) + '"/>';
        }
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<line x1="11" y1="20" x2="11" y2="214" stroke="#0f766e" stroke-width="2"/>';
        s += box(22, 40, hi === 1);
        s += '<text x="26" y="36" font-size="8" fill="#b45309">1 - INSTRUCTION (what the task is)</text>';
        s += '<text x="378" y="36" font-size="8" fill="#94a3b8" text-anchor="end">20 tokens</text>';
        s += '<text x="26" y="54" font-size="11" fill="#1e293b">Classify the review as positive or negative.</text>';
        s += box(70, 92, hi === 2);
        s += '<text x="26" y="85" font-size="8" fill="#b45309">2 - DEMONSTRATIONS (worked examples)</text>';
        s += '<text x="378" y="85" font-size="8" fill="#94a3b8" text-anchor="end">3 x 40 = 120</text>';
        s += '<text x="30" y="105" font-size="10" fill="#334155">"great" -&gt; positive</text>';
        s += '<text x="30" y="124" font-size="10" fill="#334155">"awful" -&gt; negative</text>';
        s += '<text x="30" y="143" font-size="10" fill="#334155">"brilliant" -&gt; positive</text>';
        s += '<text x="240" y="124" font-size="9" fill="#94a3b8">input -&gt; label</text>';
        s += '<text x="240" y="143" font-size="9" fill="#94a3b8">pairs, no gradient</text>';
        s += box(172, 40, hi === 3);
        s += '<text x="26" y="187" font-size="8" fill="#b45309">3 - QUERY (the one we must answer)</text>';
        s += '<text x="378" y="187" font-size="8" fill="#94a3b8" text-anchor="end">30 tokens</text>';
        s += '<text x="26" y="205" font-size="11" fill="#1e293b">"good" -&gt; ?</text>';
        s += '<text x="20" y="232" font-size="9" fill="#0f766e">170 tokens, one context window, one forward pass, 0 gradient steps</text>';
        return s + '</svg>';
      },
      note: function(v, st){
        var hi = (st && st.hi) || 0;
        if (hi === 1) return "<b>Instruction</b>, 20 tokens. Swap it to \"give a 1-5 star rating\" and the answers change — <b>the prompt changed, θ did not</b>.";
        if (hi === 2) return "<b>3 demonstrations, 40 tokens each = 120</b>, i.e. 71% of the 170-token prompt. They carry the task pattern, not training signal.";
        if (hi === 3) return "<b>Query, 30 tokens</b>, always last. The model fills the blank by continuing the pattern it just read.";
        return "20 + 120 + 30 = <b>170 tokens</b> of context. Nothing here is trained: one forward pass, 0 gradient steps.";
      },
      q: "You rewrite the instruction from \"positive or negative\" to \"1-5 stars\" and re-run. What changed?",
      options: [
        "The weights θ were adapted to the star-rating task",
        "Only the prompt changed — θ is untouched, so this is still in-context learning",
        "Both the prompt and the final layer's parameters changed"
      ],
      answer: 1,
      why: "Editing the text of a prompt cannot touch θ: there is no backward pass. Only the activations of the forward pass differ. Options 1 and 3 describe fine-tuning."
    },
    {
      title: "Zero-shot, one-shot, few-shot",
      body: "<p><b>Situation:</b> the context window is 400 tokens and you cannot retrain. Demonstrations are your only knob, and each one costs 40 tokens.</p><ul><li><b>Zero-shot</b> — 0 demos: 20 + 30 = <b>50 tokens</b>. No control over the output format.</li><li><b>One-shot</b> — 1 demo: <b>90 tokens</b>. One example is usually enough to fix the format.</li><li><b>Few-shot</b> — 2-6 demos: <b>130 to 290 tokens</b>. Steering by example; 6 demos fire 73% of the window.</li></ul><p>Drag the slider and watch the window fill. The bar is why \"just add more examples\" is a tradeoff, not a free lunch — past ~5 demos the query risks being cut off.</p>",
      sliders: [ {key:"n", label:"demonstrations in the prompt", min:0, max:6, step:1, value:1} ],
      draw: function(v){
        var n = Math.round(v.n), C = 400, INS = 20, DEM = 40, Q = 30;
        var used = INS + n * DEM + Q;
        var k = 352 / C, cx = 24;
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="24" y="18" font-size="10" fill="#475569">context window - capacity 400 tokens</text>';
        s += '<text x="376" y="18" font-size="10" fill="#64748b" text-anchor="end">' + used + ' / 400</text>';
        s += '<rect x="24" y="26" width="352" height="16" rx="4" fill="#e2e8f0"/>';
        s += '<rect x="24" y="26" width="' + (INS * k).toFixed(1) + '" height="16" fill="#0f766e"/>';
        cx += INS * k;
        for (var i = 0; i < n; i++) {
          s += '<rect x="' + cx.toFixed(1) + '" y="26" width="' + (DEM * k).toFixed(1) + '" height="16" fill="#d97706"/>';
          cx += DEM * k;
        }
        s += '<rect x="' + cx.toFixed(1) + '" y="26" width="' + (Q * k).toFixed(1) + '" height="16" fill="#2563eb"/>';
        s += '<text x="26" y="54" font-size="8" fill="#0f766e">teal = instruction 20 · amber = demos 40 each · blue = query 30</text>';
        var cols = [24, 148, 272], rows = [60, 94, 128];
        for (var j = 0; j < 9; j++) {
          var bx = cols[j % 3], by = rows[Math.floor(j / 3)];
          if (j < n) {
            s += '<rect x="' + bx + '" y="' + by + '" width="104" height="30" rx="5" fill="#fffbeb" stroke="#d97706"/>';
            s += '<text x="' + (bx + 6) + '" y="' + (by + 13) + '" font-size="9" fill="#b45309">ex ' + (j + 1) + ' (40 tok)</text>';
            s += '<text x="' + (bx + 6) + '" y="' + (by + 25) + '" font-size="9" fill="#334155">review -&gt; label</text>';
          } else if (j === n) {
            s += '<rect x="' + bx + '" y="' + by + '" width="104" height="30" rx="5" fill="#eff6ff" stroke="#2563eb"/>';
            s += '<text x="' + (bx + 6) + '" y="' + (by + 13) + '" font-size="9" fill="#1d4ed8">QUERY (30 tok)</text>';
            s += '<text x="' + (bx + 6) + '" y="' + (by + 25) + '" font-size="9" fill="#334155">"good" -&gt; ?</text>';
          } else {
            s += '<rect x="' + bx + '" y="' + by + '" width="104" height="30" rx="5" fill="#ffffff" stroke="#cbd5e1" stroke-dasharray="3 3"/>';
            s += '<text x="' + (bx + 6) + '" y="' + (by + 20) + '" font-size="9" fill="#94a3b8">free ' + (C - used) + ' tok</text>';
          }
        }
        var mode = n === 0 ? 'ZERO-SHOT (0 examples)' : (n === 1 ? 'ONE-SHOT (1 example)' : 'FEW-SHOT (' + n + ' examples)');
        s += '<text x="24" y="180" font-size="12" fill="' + (n === 0 ? '#b91c1c' : '#0f766e') + '">' + mode + '</text>';
        s += '<text x="24" y="200" font-size="10" fill="#334155">20 + ' + n + 'x40 + 30 = ' + used + ' tokens (' + Math.round(used / C * 100) + '% of window)</text>';
        s += '<text x="24" y="218" font-size="9" fill="#64748b">' + (n >= 5 ? 'window >70% full - truncation can drop the query itself.' : 'each demo = +40 tokens, +0 gradients.') + '</text>';
        return s + '</svg>';
      },
      note: function(v){
        var n = Math.round(v.n);
        var used = 20 + n * 40 + 30;
        if (n === 0) return "<b>zero-shot:</b> " + used + " tokens, 0 examples. Cheapest; you cannot enforce the label format.";
        if (n === 1) return "<b>one-shot:</b> " + used + " tokens — one demo already nails the format, using only " + Math.round(used / 4) + "% of the window.";
        return "<b>few-shot (" + n + "):</b> " + used + " of 400 tokens = " + Math.round(used / 4) + "% of the window, still 0 gradients. Diminishing returns kick in fast.";
      },
      q: "You keep adding demos until the window is ~99% full. Most likely outcome?",
      options: [
        "Accuracy keeps rising monotonically with the number of demos",
        "Accuracy can fall — long demo lists add order/recency noise and the query may be truncated",
        "Nothing changes; the model only looks at the last 2 examples"
      ],
      answer: 1,
      why: "ICL gains saturate around a handful of demos and then degrade. A nearly full window can push the query out of view, and long lists amplify order and recency effects."
    },
    {
      title: "The key contrast: no gradient step",
      body: "<p><b>Situation:</b> one frozen model, two ways to make it answer about reviews. Watch where the information flows.</p><ul><li><b>In-context learning</b> — θ sits behind glass and is an <em>input</em> to f(x; θ), never an output. The 3 demos ride in as context. Run 500 prompts and θ is still <b>0.400, Δθ = 0.000</b>: 0 of 7B parameters touched, no backward pass.</li><li><b>Fine-tuning</b> — add a backward arrow: ∇L flows <em>into</em> θ and rewrites it, θ ← θ − η∇L. One step with η = 0.1, g = 0.668 gives <b>0.400 − 0.067 = 0.333</b>, Δθ = −0.067 on all 7B parameters.</li></ul><p><em>Exam sentence: \"ICL adapts the input, not the parameters — no gradient step is taken.\"</em></p>",
      sliders: [ {key:"eta", label:"learning rate η (fine-tuning panel only)", min:0, max:0.5, step:0.05, value:0.1} ],
      draw: function(v){
        var eta = v.eta, t0 = 0.400, g = 0.668;
        var t1 = t0 - eta * g;
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        /* ---------- left: ICL, theta frozen ---------- */
        s += '<rect x="6" y="6" width="190" height="228" rx="8" fill="#f0fdfa" stroke="#0f766e"/>';
        s += '<text x="16" y="24" font-size="9" fill="#0f766e">IN-CONTEXT LEARNING</text>';
        s += '<rect x="14" y="30" width="174" height="54" rx="5" fill="#ffffff" stroke="#2563eb"/>';
        s += '<text x="20" y="44" font-size="8" fill="#1d4ed8">THE PROMPT = THE CONTEXT</text>';
        s += '<text x="20" y="58" font-size="9" fill="#334155">"great" -&gt; positive</text>';
        s += '<text x="20" y="71" font-size="9" fill="#334155">"awful" -&gt; negative</text>';
        s += '<text x="20" y="82" font-size="9" fill="#334155">"good" -&gt; ?</text>';
        s += '<polygon points="97,86 105,86 101,92" fill="#0f766e"/>';
        s += '<rect x="14" y="94" width="174" height="26" rx="4" fill="#e0f2fe" stroke="#0284c7"/>';
        s += '<text x="101" y="111" font-size="9" fill="#0369a1" text-anchor="middle">f(prompt; theta) -&gt; label</text>';
        /* glass case around theta */
        s += '<rect x="10" y="126" width="182" height="52" rx="6" fill="#ecfeff" stroke="#0f766e" stroke-dasharray="5 3" stroke-width="2"/>';
        s += '<text x="16" y="138" font-size="7" fill="#0f766e">GLASS CASE - NOT UPDATED</text>';
        s += '<rect x="16" y="142" width="112" height="28" rx="3" fill="#64748b"/>';
        s += '<text x="72" y="161" font-size="10" fill="#ffffff" text-anchor="middle">theta = 0.400</text>';
        s += '<rect x="136" y="152" width="14" height="11" rx="2" fill="#0f766e"/>';
        s += '<path d="M139 152 v-4 a4 4 0 0 1 8 0 v4" fill="none" stroke="#0f766e" stroke-width="2"/>';
        s += '<text x="156" y="162" font-size="8" fill="#0f766e">frozen</text>';
        s += '<text x="16" y="176" font-size="8" fill="#475569">delta theta = 0.000 after 500 prompts</text>';
        s += '<rect x="14" y="186" width="174" height="26" rx="5" fill="#0f766e"/>';
        s += '<text x="101" y="203" font-size="10" fill="#ffffff" text-anchor="middle">0 GRADIENT STEPS</text>';
        s += '<text x="12" y="226" font-size="8" fill="#475569">0 of 7B params moved, no backward pass</text>';
        /* ---------- right: fine-tuning, theta rewritten ---------- */
        s += '<rect x="204" y="6" width="190" height="228" rx="8" fill="#fff7ed" stroke="#b45309"/>';
        s += '<text x="214" y="24" font-size="9" fill="#b45309">FINE-TUNING</text>';
        s += '<rect x="212" y="30" width="174" height="42" rx="5" fill="#ffffff" stroke="#b45309"/>';
        s += '<text x="218" y="44" font-size="8" fill="#7c2d12">LABELLED DATA -&gt; LOSS</text>';
        s += '<text x="218" y="57" font-size="9" fill="#334155">theta0 = 0.400</text>';
        s += '<text x="218" y="69" font-size="9" fill="#334155">g = dL/dtheta = 0.668, eta = ' + eta.toFixed(2) + '</text>';
        s += '<line x1="298" y1="74" x2="298" y2="86" stroke="#b45309" stroke-width="2"/>';
        s += '<polygon points="293,84 303,84 298,92" fill="#b45309"/>';
        s += '<text x="304" y="80" font-size="8" fill="#b45309">grad</text>';
        s += '<rect x="212" y="94" width="174" height="42" rx="4" fill="#b45309"/>';
        s += '<text x="218" y="108" font-size="8" fill="#fed7aa">WEIGHTS OPEN - REWRITTEN IN PLACE</text>';
        s += '<text x="218" y="126" font-size="10" fill="#ffffff">theta1 = 0.400 - ' + eta.toFixed(2) + 'x0.668</text>';
        s += '<rect x="212" y="142" width="174" height="30" rx="5" fill="#ffffff" stroke="#b45309"/>';
        s += '<text x="218" y="161" font-size="10" fill="#b45309">theta1 = ' + t1.toFixed(3) + '  (delta ' + (t1 - t0).toFixed(3) + ')</text>';
        /* before/after bars */
        s += '<text x="212" y="186" font-size="8" fill="#7c2d12">theta0</text>';
        s += '<rect x="250" y="178" width="' + (t0 / 0.5 * 130).toFixed(1) + '" height="10" fill="#94a3b8"/>';
        s += '<text x="212" y="202" font-size="8" fill="#7c2d12">theta1</text>';
        s += '<rect x="250" y="194" width="' + (Math.max(t1, 0) / 0.5 * 130).toFixed(1) + '" height="10" fill="#b45309"/>';
        s += '<rect x="212" y="210" width="174" height="20" rx="4" fill="#b45309"/>';
        s += '<text x="299" y="224" font-size="9" fill="#ffffff" text-anchor="middle">1 GRADIENT STEP - backward pass</text>';
        return s + '</svg>';
      },
      note: function(v){
        var t1 = 0.400 - v.eta * 0.668;
        return "Fine-tuning panel: θ₁ = 0.400 − " + v.eta.toFixed(2) + "×0.668 = <b>" + t1.toFixed(3) + "</b> (Δθ = " +
          (t1 - 0.400).toFixed(3) + "). The left panel ignores η entirely: θ is <b>still 0.400</b>. Moving this slider can never "
          + "change the ICL side, because ICL takes <b>no gradient step</b>.";
      },
      q: "A model answers 500 few-shot prompts, then you save it. What differs from before?",
      options: [
        "θ moved by 500 gradient steps, so the checkpoint differs",
        "Nothing in θ — only activations differ; the checkpoint is byte-identical, so no gradient step was taken",
        "Only the final classification layer adapted to the demos"
      ],
      answer: 1,
      why: "That is the marked answer: ICL conditions on context, forward pass only, 0 gradient steps, θ unchanged (Δθ = 0.000). Any option with updated weights or a tuned layer is fine-tuning."
    },
    {
      title: "It is fragile: order, balance, recency",
      body: "<p><b>Situation:</b> the same 4 demonstrations, shuffled, and the answer flips while θ stays 0.400 — <b>order matters more than the model</b>.</p><ul><li><b>Balanced 2+ / 2-</b> → majority is a <b>tie</b>, so the <b>last</b> demo decides. Below, 2 of the 4 orders answer \"positive\" and 2 answer \"negative\": same θ, same examples, <b>50% of shuffles flip the label</b>.</li><li><b>Skew to 3+ / 1-</b> → the tie vanishes: all 4 orders answer positive, order stops mattering. But now the model just echoes the majority label, so a tricky query loses.</li></ul><p>Real effect: reordering 8 demos has moved accuracy from <b>71% to 88%</b> with no retraining. <em>Trap: \"the model learned something between runs\" — it did not; θ never moved.</em></p>",
      sliders: [
        {key:"ord", label:"permutation of the same 4 demos", min:0, max:3, step:1, value:0},
        {key:"pos", label:"how many of the 4 demos are positive", min:0, max:4, step:1, value:2}
      ],
      draw: function(v){
        var orders = [[0,1,2,3],[0,1,3,2],[2,3,0,1],[1,2,3,0]];
        var txt = ['"great"', '"awful"', '"brilliant"', '"terrible"'];
        var pos = Math.max(0, Math.min(4, Math.round(v.pos)));
        var vals = [];
        for (var t = 0; t < 4; t++) vals.push(t < pos ? 1 : 0);
        function implied(o){
          var seq = [vals[o[0]], vals[o[1]], vals[o[2]], vals[o[3]]];
          var sum = seq[0] + seq[1] + seq[2] + seq[3];
          if (sum > 2) return 1;
          if (sum < 2) return 0;
          return seq[3];
        }
        var all = [], up = 0;
        for (var p = 0; p < 4; p++) { all.push(implied(orders[p])); if (all[p] === 1) up++; }
        var flips = Math.min(up, 4 - up);
        var cur = Math.round(v.ord) % 4;
        var o = orders[cur];
        var sum = pos, tie = (pos === 2);
        var majSay = pos > 2 ? 1 : (pos < 2 ? 0 : -1);
        var lastSay = vals[o[3]];
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="10" y="18" font-size="8" fill="#64748b">prompt, top to bottom</text>';
        for (var i = 0; i < 4; i++) {
          var vlabel = vals[o[i]], y = 24 + i * 30;
          var col = vlabel ? '#0f766e' : '#be123c';
          var bg = vlabel ? '#ecfdf5' : '#fff1f2';
          s += '<rect x="10" y="' + y + '" width="170" height="26" rx="5" fill="' + bg + '" stroke="' + col +
               '" stroke-width="' + (i === 3 ? 3 : 1) + '"/>';
          s += '<text x="18" y="' + (y + 17) + '" font-size="9" fill="#334155">' + txt[o[i]] + ' -&gt; ' +
               (vlabel ? 'positive' : 'negative') + '</text>';
          if (i === 3) s += '<text x="172" y="' + (y + 17) + '" font-size="8" fill="#be123c" text-anchor="end">last</text>';
        }
        s += '<rect x="10" y="146" width="170" height="26" rx="5" fill="#eff6ff" stroke="#2563eb"/>';
        s += '<text x="18" y="163" font-size="9" fill="#1d4ed8">"good" -&gt; ?</text>';
        /* readout panel */
        s += '<rect x="188" y="24" width="204" height="148" rx="8" fill="#ffffff" stroke="#cbd5e1"/>';
        s += '<text x="196" y="40" font-size="8" fill="#64748b">implied answer</text>';
        s += '<text x="290" y="72" font-size="20" fill="' + (all[cur] ? '#0f766e' : '#be123c') + '" text-anchor="middle">' +
             (all[cur] ? 'POSITIVE' : 'NEGATIVE') + '</text>';
        s += '<text x="196" y="92" font-size="9" fill="#334155">majority: ' + pos + ' / ' + (4 - pos) +
             (majSay === -1 ? ' = tie' : (majSay ? ' = positive' : ' = negative')) + '</text>';
        s += '<text x="196" y="106" font-size="9" fill="#334155">' + (tie ? 'tie, so the LAST demo decides' : 'majority outvotes the last demo') + '</text>';
        s += '<rect x="196" y="112" width="188" height="10" rx="5" fill="#fecdd3"/>';
        s += '<rect x="196" y="112" width="' + (pos * 47) + '" height="10" rx="5" fill="#0f766e"/>';
        s += '<text x="196" y="136" font-size="8" fill="#0f766e">positive ' + pos + '</text>';
        s += '<text x="384" y="136" font-size="8" fill="#be123c" text-anchor="end">negative ' + (4 - pos) + '</text>';
        s += '<text x="196" y="154" font-size="8" fill="' + (majSay === -1 || majSay === lastSay ? '#475569' : '#b91c1c') + '">' +
             (majSay === -1 ? 'no majority to anchor on' : (majSay === lastSay ? 'last demo agrees with majority' : 'last demo pulls the OTHER way (recency)')) + '</text>';
        s += '<text x="196" y="168" font-size="8" fill="#0f766e">theta identical in all 4 orders</text>';
        /* permutation strip */
        s += '<text x="10" y="192" font-size="8" fill="#64748b">same 4 demos, 4 orders -&gt; implied answer:</text>';
        for (var q = 0; q < 4; q++) {
          var bx = 10 + q * 46, on = (q === cur);
          s += '<rect x="' + bx + '" y="196" width="42" height="20" rx="4" fill="' + (all[q] ? '#ecfdf5' : '#fff1f2') +
               '" stroke="' + (on ? '#111827' : '#cbd5e1') + '" stroke-width="' + (on ? 2 : 1) + '"/>';
          s += '<text x="' + (bx + 21) + '" y="210" font-size="9" fill="' + (all[q] ? '#0f766e' : '#be123c') +
               '" text-anchor="middle">' + (all[q] ? 'pos' : 'neg') + '</text>';
        }
        s += '<text x="200" y="210" font-size="9" fill="' + (flips ? '#b91c1c' : '#475569') + '">order flips ' + flips + ' of 4 orders</text>';
        s += '<text x="10" y="232" font-size="9" fill="#334155">' + (flips ? '2+ / 2- tie: recency decides, so 50% of shuffles flip the label.' : 'no tie: every order agrees, order stops mattering.') + '</text>';
        return s + '</svg>';
      },
      note: function(v){
        var pos = Math.round(v.pos), ord = Math.round(v.ord) % 4;
        if (pos === 2) return "<b>Balanced 2+/2-</b>, permutation " + (ord + 1) + ": majority is a tie, so the last demo decides. Reordering the same four examples flips the answer in <b>2 of 4</b> orders — a 50% swing with θ frozen.";
        if (pos === 3 || pos === 1) return "<b>Skewed " + pos + "+/" + (4 - pos) + "-</b>: no tie, the majority label wins in all 4 orders. Order stops mattering, but the model is now just echoing the majority — 71% style accuracy hides that.";
        return "<b>Unanimous " + pos + "+/" + (4 - pos) + "-</b>: every order gives the same answer, so the prompt looks robust. Add one opposite label and that robustness disappears.";
      },
      q: "Same 8 demos, reordered: 71% vs 88% accuracy. Which line earns the marks?",
      options: [
        "The model was fine-tuned between runs, so θ changed",
        "θ is identical in both runs — few-shot prompts are order-, balance- and recency-sensitive",
        "A larger learning rate η was used in the second run"
      ],
      answer: 1,
      why: "ICL takes no gradient step, so θ cannot differ and η is irrelevant. The swing is prompt sensitivity: example order, label balance and the last-seen example dominating the prediction."
    }
  ]
});
