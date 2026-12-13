/* nn-arch — units, layers and why nonlinearity matters */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "nn-arch",
  topic: "nn",
  order: 1, prio: 6,
  title: "Units, layers and why nonlinearity matters",
  steps: [
    {
      title: "One application through a 2-2-1 net",
      body: "<p><b>Situation.</b> A bank decides a loan from two numbers: income x₁ and existing debt x₂. One unit can only draw one straight line (the next step shows why that fails), so we stack a small net: 2 inputs → 2 hidden units → 1 output. Follow one applicant — income 1.0, debt 0.0 — through it.</p><ul><li><b>Every arrow multiplies.</b> Hidden unit 1 gets w₁₁x₁ + w₂₁x₂ + b. Six arrows into the net, so six weights.</li><li><b>Every node adds, then bends.</b> It sums its arrows, adds one bias, and passes the total through an activation: tanh in the hidden layer, σ at the output so the answer reads as a probability.</li><li><b>Count the knobs you must learn:</b> 6 weights + 3 biases (one per unit) = <b>9 numbers</b>. Adding a node in the middle adds 3 of them, not 1.</li></ul><p>Drag w₁₁: thick green edge = big positive weight, thin red edge = negative. The readout does the arithmetic arrow by arrow.</p>",
      sliders: [ {key:"w", label:"weight w₁₁ (income → h₁)", min:-2, max:2, step:0.1, value:1} ],
      draw: function(v){
        var w = v.w;
        var edw = (1 + Math.abs(w) * 0.9).toFixed(1);
        var ecl = w >= 0 ? "#0f766e" : "#b91c1c";
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<line x1="55" y1="75" x2="190" y2="70" stroke="' + ecl + '" stroke-width="' + edw + '"/>';
        s += '<line x1="55" y1="75" x2="190" y2="170" stroke="' + ecl + '" stroke-width="' + edw + '"/>';
        s += '<line x1="55" y1="165" x2="190" y2="70" stroke="' + ecl + '" stroke-width="' + edw + '"/>';
        s += '<line x1="55" y1="165" x2="190" y2="170" stroke="' + ecl + '" stroke-width="' + edw + '"/>';
        s += '<line x1="190" y1="70" x2="320" y2="120" stroke="#94a3b8" stroke-width="1.6"/>';
        s += '<line x1="190" y1="170" x2="320" y2="120" stroke="#94a3b8" stroke-width="1.6"/>';
        s += '<text x="98" y="62" font-size="9" fill="#334155">w₁₁ = ' + w.toFixed(1) + '</text>';
        s += '<text x="70" y="118" font-size="9" fill="#334155">w₁₂ = 0.5</text>';
        s += '<text x="104" y="152" font-size="9" fill="#334155">w₂₁ = −0.8</text>';
        s += '<text x="98" y="192" font-size="9" fill="#334155">w₂₂ = 1.2</text>';
        s += '<text x="240" y="86" font-size="9" fill="#334155">v₁ = 0.9</text>';
        s += '<text x="240" y="164" font-size="9" fill="#334155">v₂ = −0.6</text>';
        s += '<circle cx="55" cy="75" r="15" fill="#e0f2fe" stroke="#0369a1"/>';
        s += '<circle cx="55" cy="165" r="15" fill="#e0f2fe" stroke="#0369a1"/>';
        s += '<text x="51" y="79" font-size="11" fill="#0c4a6e">x₁</text>';
        s += '<text x="51" y="169" font-size="11" fill="#0c4a6e">x₂</text>';
        s += '<circle cx="190" cy="70" r="15" fill="#dcfce7" stroke="#15803d"/>';
        s += '<circle cx="190" cy="170" r="15" fill="#dcfce7" stroke="#15803d"/>';
        s += '<text x="186" y="74" font-size="11" fill="#14532d">h₁</text>';
        s += '<text x="186" y="174" font-size="11" fill="#14532d">h₂</text>';
        s += '<circle cx="320" cy="120" r="16" fill="#fef3c7" stroke="#b45309"/>';
        s += '<text x="315" y="124" font-size="11" fill="#78350f">ŷ</text>';
        s += '<text x="22" y="226" font-size="9" fill="#64748b">2 inputs (+3 biases)</text>';
        s += '<text x="164" y="226" font-size="9" fill="#64748b">tanh</text>';
        s += '<text x="300" y="226" font-size="9" fill="#64748b">σ</text>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var w = v.w;
        var h1 = Math.tanh(w + 0.2), h2 = Math.tanh(0.5 + 0.2);
        var zo = 0.9 * h1 - 0.6 * h2;
        var p = 1 / (1 + Math.exp(-zo));
        return "applicant (1.0, 0.0): <b>h₁</b> = tanh(1.0×(" + w.toFixed(1) + ") + 0.0×(−0.8) + 0.2) = tanh(" + (w + 0.2).toFixed(1) + ") = " + h1.toFixed(3) +
          " · <b>h₂</b> = tanh(1.0×0.5 + 0.0×1.2 + 0.2) = tanh(0.7) = " + h2.toFixed(3) +
          " · <b>output z</b> = 0.9(" + h1.toFixed(3) + ") − 0.6(" + h2.toFixed(3) + ") = " + zo.toFixed(3) +
          " → σ = <b>" + p.toFixed(3) + "</b>, " + (p >= 0.5 ? "approve." : "reject.");
      },
      q: "Same net (2-2-1, 6 weights). How many free parameters must be learned, biases included?",
      options: ["9", "6", "7", "12"],
      answer: 0,
      why: "Layer 1 has 4 weights, the output has 2 → 6 weights. One bias per unit (2 hidden + 1 output) → 3. Total 9. Markers deduct when biases are forgotten."
    },
    {
      title: "The perceptron draws one line, XOR needs two",
      body: "<p><b>Situation.</b> A bank approves only when <em>exactly one</em> of two flags is on: first-time borrower x₁, high deposit x₂. That is XOR, and the four customers are (0,0) reject, (0,1) approve, (1,0) approve, (1,1) reject.</p><p>A single unit — the <b>perceptron</b> — scores <code>z = w₁x₁ + w₂x₂ + b</code> and fires when z ≥ 0. The line z = 0 <em>is</em> the model; the weights rotate it, the bias slides it.</p><p>Slide that line and count the red rings:</p><ul><li>no line puts more than <b>3 of the 4</b> corners on the correct side — here is the honest maximum;</li><li>of the <b>16</b> possible truth tables on two binary inputs, a perceptron can express only <b>14</b>; XOR is one of the two it cannot;</li><li>the cure is not more training or a different threshold — it is a second line, i.e. a hidden layer that lets the output unit take an <b>OR</b> of two lines.</li></ul>",
      sliders: [ {key:"s", label:"boundary slope s", min:-1.5, max:1.5, step:0.1, value:1} ],
      draw: function(v){
        var s = v.s;
        var PX = function(a){ return 100 + a * 230; };
        var PY = function(b){ return 200 - b * 140; };
        /* clip the boundary to the plotting box so it never runs off-canvas */
        var first = null, last = null;
        for (var j = 0; j <= 60; j++){
          var xa = -0.2 + 1.4 * j / 60, xb = s * xa + 0.5;
          if (xb < -0.02 || xb > 1.02) continue;
          if (!first) first = {a:xa, b:xb};
          last = {a:xa, b:xb};
        }
        if (!first) { first = {a:0, b:0}; last = first; }
        var pts = [
          {a:0, b:0, t:0}, {a:1, b:1, t:0}, {a:0, b:1, t:1}, {a:1, b:0, t:1}
        ];
        var ok = 0, dots = "";
        for (var i = 0; i < 4; i++){
          var p = pts[i];
          var pred = (p.b > s * p.a + 0.5) ? 1 : 0;
          var right = (pred === p.t);
          if (right) ok++;
          var col = p.t === 1 ? "#0f766e" : "#475569";
          if (!right)
            dots += '<circle cx="' + PX(p.a).toFixed(1) + '" cy="' + PY(p.b).toFixed(1) + '" r="10" fill="none" stroke="#b91c1c" stroke-width="2.5"/>';
          dots += '<circle cx="' + PX(p.a).toFixed(1) + '" cy="' + PY(p.b).toFixed(1) + '" r="6" fill="' + col + '"/>';
        }
        var out = '<svg viewBox="0 0 400 240">';
        out += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        out += '<line x1="100" y1="200" x2="330" y2="200" stroke="#94a3b8"/>';
        out += '<line x1="100" y1="200" x2="100" y2="50" stroke="#94a3b8"/>';
        out += '<text x="334" y="204" font-size="10" fill="#64748b">x₁</text>';
        out += '<text x="86" y="54" font-size="10" fill="#64748b">x₂</text>';
        out += '<text x="104" y="196" font-size="9" fill="#64748b">(0,0) reject</text>';
        out += '<text x="284" y="196" font-size="9" fill="#64748b">(1,0) ok</text>';
        out += '<text x="104" y="76" font-size="9" fill="#64748b">(0,1) ok</text>';
        out += '<text x="284" y="76" font-size="9" fill="#64748b">(1,1) reject</text>';
        out += '<line x1="' + PX(first.a).toFixed(1) + '" y1="' + PY(first.b).toFixed(1) + '" x2="' + PX(last.a).toFixed(1) + '" y2="' + PY(last.b).toFixed(1) + '" stroke="#b45309" stroke-width="2.5"/>';
        out += dots;
        out += '<text x="16" y="26" font-size="11" fill="#334155">predict 1 if x₂ &gt; ' + s.toFixed(1) + '·x₁ + 0.5</text>';
        out += '<text x="16" y="232" font-size="10" fill="#b91c1c">correct: ' + ok + ' / 4 — the best line still misses one</text>';
        out += '</svg>';
        return out;
      },
      note: function(v){
        var s = v.s, ok = 0;
        var pts = [[0,0,0],[1,1,0],[0,1,1],[1,0,1]];
        for (var i = 0; i < 4; i++){
          var pred = (pts[i][1] > s * pts[i][0] + 0.5) ? 1 : 0;
          if (pred === pts[i][2]) ok++;
        }
        return "<b>" + ok + " of 4 correct</b> at slope " + s.toFixed(1) + ". Sweep the slider: the count tops out at 3/4 and the last red ring never disappears — one line, one blind spot.";
      },
      q: "Two binary inputs, a perceptron with a step activation. What can it NOT represent?",
      options: [
        "XOR — and one other of the 16 truth tables",
        "Nothing: enough training reaches all 16",
        "Only AND and OR, so 4 of the 16"
      ],
      answer: 0,
      why: "The 16 truth tables split into 14 linearly separable ones and 2 not (XOR and its negation). Training cannot fix it; only an extra layer can."
    },
    {
      title: "Two linear layers are one layer — here is the arithmetic",
      body: "<p><b>Situation.</b> A colleague adds a hidden layer and expects a jump: “two layers now, so it can bend more.” Do not trust it — check with two lines of arithmetic.</p><p>Keep both layers linear (no activation) and feed x = (1, 2).</p><ul><li><b>Route A</b> — what the picture suggests: h = W₁x, then ŷ = W₂h.</li><li><b>Route B</b> — multiply the matrices first, then ŷ = (W₂W₁)x.</li></ul><p>With a = 2: h = W₁x = (2·1 − 1·2, 1·1 + 3·2) = <b>(0.0, 7.0)</b>, so ŷ = (h₁ + h₂, −h₁) = <b>(7.0, 0.0)</b>. Route B: W₂W₁ = [[3.0, 2.0], [−2.0, 1.0]], and ((3)(1) + (2)(2), (−2)(1) + (1)(2)) = <b>(7.0, 0.0)</b>. Identical.</p><p>So a stack of three 2×2 layers — <b>12 weights</b> — always equals one 2×2 matrix of <b>4 numbers</b>. Depth without a bend buys nothing, and the slide shows it for every a.</p>",
      sliders: [ {key:"a", label:"W₁[1,1] = a", min:-2, max:3, step:0.5, value:2} ],
      draw: function(v){
        var a = v.a;
        var u = a - 2;
        var o1 = a + 5, o2 = 2 - a;
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="16" y="22" font-size="11" fill="#0f172a">no activation · x = (1, 2)</text>';
        s += '<text x="16" y="50" font-size="10" fill="#0c4a6e">A1  h = W₁x = (a−2, 7) = (' + u.toFixed(1) + ', 7.0)</text>';
        s += '<text x="16" y="72" font-size="10" fill="#0c4a6e">A2  ŷ = W₂h = (h₁+h₂, −h₁) = (' + o1.toFixed(1) + ', ' + o2.toFixed(1) + ')</text>';
        s += '<text x="16" y="100" font-size="10" fill="#0f766e">B1  W₂W₁ = [[' + (a + 1).toFixed(1) + ', 2.0], [' + (-a).toFixed(1) + ', 1.0]]</text>';
        s += '<text x="16" y="122" font-size="10" fill="#0f766e">B2  W₂W₁x = (' + o1.toFixed(1) + ', ' + o2.toFixed(1) + ')  — same</text>';
        s += '<text x="16" y="150" font-size="11" fill="#b45309">3 layers = 12 weights ≡ 1 matrix = 4 numbers</text>';
        s += '<rect x="16" y="166" width="118" height="26" rx="5" fill="#e0f2fe" stroke="#0369a1"/>';
        s += '<text x="34" y="183" font-size="10" fill="#0c4a6e">layer 1: W₁</text>';
        s += '<rect x="16" y="200" width="118" height="26" rx="5" fill="#e0f2fe" stroke="#0369a1"/>';
        s += '<text x="34" y="217" font-size="10" fill="#0c4a6e">layer 2: W₂</text>';
        s += '<line x1="142" y1="196" x2="216" y2="196" stroke="#15803d" stroke-width="2"/>';
        s += '<polygon points="216,196 206,192 206,200" fill="#15803d"/>';
        s += '<rect x="222" y="178" width="162" height="36" rx="5" fill="#dcfce7" stroke="#15803d"/>';
        s += '<text x="236" y="200" font-size="10" fill="#14532d">one map: W₂W₁ (4 numbers)</text>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var a = v.a;
        return "a = " + a.toFixed(1) + ": W₁x = (" + (a - 2).toFixed(1) + ", 7.0), W₂ of that = (" + (a + 5).toFixed(1) + ", " + (2 - a).toFixed(1) + "). " +
          "The single matrix [[" + (a + 1).toFixed(1) + ", 2.0], [" + (-a).toFixed(1) + ", 1.0]] on x = (1, 2) gives exactly the same pair — the hidden layer costs 4 weights and adds 0 power.";
      },
      q: "Three linear layers, every matrix 2×2. How many independent numbers can the whole stack express?",
      options: [
        "4 — the product is still one 2×2 matrix",
        "12 — one per weight",
        "9 — three layers of weights plus biases"
      ],
      answer: 0,
      why: "W₃(W₂W₁x) = (W₃W₂W₁)x, and that product is a single 2×2 matrix: 4 numbers. Twelve weights that can only behave like four. Swap the activations for tanh and the excuse disappears."
    },
    {
      title: "σ, tanh, ReLU: the bend that stops responding",
      body: "<p><b>Situation.</b> Ten stacked layers, each ending in σ. The gradient that reaches layer 1 is a product of ten derivatives. At z = 2, σ′(2) = 0.105, so the product is 0.105¹⁰ ≈ <b>1.6×10⁻¹⁰</b> — layer 1 barely moves, however long you train. That is the vanishing gradient, and it is just the slope of the curve going flat.</p><ul><li><b>σ</b> maps to (0, 1); slope 0.25 at z = 0, → 0 as |z| grows.</li><li><b>tanh</b> maps to (−1, 1); same saturation, twice as steep near 0 (slope 1), and centred on 0.</li><li><b>ReLU</b> = max(0, z): slope exactly 1 on the whole positive side, 0 on the negative side — no squeeze where it matters.</li></ul><p>Widen the range: the squashing curves flatten, ReLU keeps climbing, and the slope bar underneath shrinks toward nothing.</p>",
      sliders: [ {key:"R", label:"input range ±R", min:1, max:8, step:0.5, value:3} ],
      draw: function(v){
        var R = v.R;
        var X = function(z){ return 50 + (z + R) / (2 * R) * 320; };
        var Y = function(p){ return 112 - p * 44; };
        var SIG = function(z){ return 1 / (1 + Math.exp(-z)); };
        var path = function(fn){
          var d = "", open = false;
          for (var i = 0; i <= 160; i++){
            var z = -R + 2 * R * i / 160, y = Y(fn(z));
            if (y < 42 || y > 178) { open = false; continue; }
            d += (open ? "L" : "M") + X(z).toFixed(1) + " " + y.toFixed(1) + " ";
            open = true;
          }
          return d;
        };
        var sg = 1 / (1 + Math.exp(-R));
        var slope = sg * (1 - sg);
        var bw = 320 * Math.min(1, slope / 0.25);
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<line x1="50" y1="178" x2="370" y2="178" stroke="#94a3b8"/>';
        s += '<line x1="210" y1="42" x2="210" y2="178" stroke="#cbd5e1"/>';
        s += '<line x1="50" y1="112" x2="370" y2="112" stroke="#e2e8f0" stroke-dasharray="4 4"/>';
        s += '<line x1="50" y1="68" x2="370" y2="68" stroke="#f1f5f9"/>';
        s += '<path d="' + path(function(z){ return z > 0 ? z : 0; }) + '" fill="none" stroke="#7c3aed" stroke-width="2.5"/>';
        s += '<path d="' + path(Math.tanh) + '" fill="none" stroke="#b45309" stroke-width="2.5"/>';
        s += '<path d="' + path(SIG) + '" fill="none" stroke="#0f766e" stroke-width="2.5"/>';
        s += '<text x="54" y="30" font-size="10" fill="#0f766e">σ</text>';
        s += '<text x="84" y="30" font-size="10" fill="#b45309">tanh</text>';
        s += '<text x="134" y="30" font-size="10" fill="#7c3aed">ReLU</text>';
        s += '<text x="54" y="64" font-size="9" fill="#94a3b8">1</text>';
        s += '<text x="374" y="116" font-size="10" fill="#64748b">z</text>';
        s += '<text x="50" y="192" font-size="9" fill="#64748b">−' + R.toFixed(1) + '</text>';
        s += '<text x="344" y="192" font-size="9" fill="#64748b">+' + R.toFixed(1) + '</text>';
        s += '<text x="50" y="210" font-size="9" fill="#0f766e">σ′(z) at z = R: ' + slope.toFixed(3) + '</text>';
        s += '<rect x="50" y="216" width="320" height="12" rx="6" fill="#e2e8f0"/>';
        s += '<rect x="50" y="216" width="' + bw.toFixed(1) + '" height="12" rx="6" fill="#0f766e"/>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var R = v.R;
        var sg = 1 / (1 + Math.exp(-R)), tn = Math.tanh(R), sl = sg * (1 - sg);
        var g = Math.pow(sl, 10);
        var e = g.toExponential(1).split("e");
        var sup = function(t){
          var m = {"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","-":"⁻"};
          var o = "";
          for (var i = 0; i < t.length; i++) o += (m[t.charAt(i)] || "");
          return o;
        };
        return "At z = " + R.toFixed(1) + ": σ = <b>" + sg.toFixed(3) + "</b>, tanh = <b>" + tn.toFixed(3) + "</b>, ReLU = <b>" + R.toFixed(1) + "</b>. " +
          "Slope σ′ = " + sl.toFixed(3) + ", so ten layers of it pass " + sl.toFixed(3) + "¹⁰ = <b>" + e[0] + "×10" + sup(e[1].replace("+", "")) + "</b> of the gradient. " +
          "Squashed activations stop answering; ReLU's slope stays 1.";
      },
      q: "Why does σ hurt a ten-layer network?",
      options: [
        "For large |z|, σ′(z) → 0 and the chain rule multiplies those factors, so the gradient reaching layer 1 vanishes",
        "σ output is bounded by 1, so the loss cannot go below 1",
        "σ is linear for large z, so the extra layers merge into one"
      ],
      answer: 0,
      why: "σ′ = σ(1 − σ): 0.25 at z = 0, 0.105 at z = 2, 0.0003 at z = 8. Ten of those multiplied together is ~10⁻¹⁰ at z = 2 — the early layers get no signal. tanh shares the disease; ReLU keeps slope 1."
    }
  ]
});
