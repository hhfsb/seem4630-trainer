/* Course: neural networks, order 3 — backpropagation (δ and the updates). */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "nn-backprop",
  topic: "nn",
  order: 3, prio: 10,
  title: "Backpropagation: δ and the updates",
  steps: [
    /* ---------------------------------------------------------------- 1 */
    {
      title: "Blame one unit: the output δ",
      body: "<p><b>Situation:</b> a row goes through the net and the true label is 1, but one output unit answers <b>0.90</b>. How much is that unit to blame?</p><ul><li>Its bare error is T − o = 0.10.</li><li>But a unit sitting near 1 can barely move: its slope is o(1 − o) = 0.09.</li><li>So its blame is 0.90 × 0.09 = <b>0.009</b>. A unit at o = 0.50 has slope 0.25, so 0.125 — <b>14× more blame for a 5× smaller error</b>.</li></ul><p>That is the whole rule: <code>δ = o(1 − o)(T − o)</code> — slope × error. Drag o to trace it.</p><p><b>Counter-intuitive:</b> the most-wrong unit (o = 0.02, error 0.98) sends only 0.019. Saturation, not correctness, sets the pace — <em>a flat slope shouts nothing</em>.</p>",
      sliders: [ {key:"o", label:"output o", min:0.02, max:0.98, step:0.01, value:0.5} ],
      draw: function(v){
        var o=v.o, d=o*(1-o)*(1-o);
        var X=function(x){ return 55+x*315; };
        var Y=function(y){ return 190-y/0.16*150; };
        var p="";
        for(var i=0;i<=60;i++){
          var x=i/60, y=x*(1-x)*(1-x);
          p += (i?"L":"M") + X(x).toFixed(1) + " " + Y(y).toFixed(1) + " ";
        }
        var px=X(1/3), py=Y(0.1481);
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<line x1="55" y1="190" x2="378" y2="190" stroke="#94a3b8"/>'+
          '<line x1="55" y1="190" x2="55" y2="30" stroke="#94a3b8"/>'+
          '<line x1="'+px.toFixed(1)+'" y1="'+py.toFixed(1)+'" x2="'+px.toFixed(1)+'" y2="190" stroke="#cbd5e1" stroke-dasharray="4 4"/>'+
          '<path d="'+p+'" fill="none" stroke="#0f766e" stroke-width="3"/>'+
          '<circle cx="'+X(0.5).toFixed(1)+'" cy="'+Y(0.125).toFixed(1)+'" r="3" fill="#ffffff" stroke="#0f766e" stroke-width="2"/>'+
          '<text x="'+(X(0.5)+7).toFixed(1)+'" y="'+(Y(0.125)-5).toFixed(1)+'" font-size="8.5" fill="#0f766e">0.125 at o = 0.5</text>'+
          '<circle cx="'+X(0.9).toFixed(1)+'" cy="'+Y(0.009).toFixed(1)+'" r="3" fill="#ffffff" stroke="#0f766e" stroke-width="2"/>'+
          '<text x="'+(X(0.9)-7).toFixed(1)+'" y="'+(Y(0.009)-7).toFixed(1)+'" font-size="8.5" fill="#0f766e" text-anchor="end">0.009 at o = 0.9</text>'+
          '<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="3.5" fill="#0f766e"/>'+
          '<text x="'+(px+8).toFixed(1)+'" y="'+(py-9).toFixed(1)+'" font-size="8.5" fill="#0f766e">peak 0.148 at o = 1/3</text>'+
          '<line x1="'+X(o).toFixed(1)+'" y1="'+Y(d).toFixed(1)+'" x2="'+X(o).toFixed(1)+'" y2="190" stroke="#b45309" stroke-dasharray="3 3"/>'+
          '<circle cx="'+X(o).toFixed(1)+'" cy="'+Y(d).toFixed(1)+'" r="5" fill="#b45309"/>'+
          '<text x="6" y="54" font-size="9" fill="#64748b">0.148</text>'+
          '<text x="30" y="195" font-size="9" fill="#64748b">0</text>'+
          '<text x="20" y="26" font-size="10" fill="#334155">δ</text>'+
          '<text x="336" y="206" font-size="9" fill="#64748b">o</text>'+
          '<text x="50" y="228" font-size="9" fill="#94a3b8">o = 0 · dead wrong, δ = 0</text>'+
          '<text x="256" y="228" font-size="9" fill="#94a3b8">o = 1 · perfect, δ = 0</text>'+
          '</svg>';
      },
      note: function(v){
        var o=v.o, t=1-o, d=o*t*t, half=0.125;
        var cmp = d>0.00005 ? (half/d) : 0;
        return "<b>o = " + o.toFixed(2) + ", T = 1</b> → δ = " + o.toFixed(2) + " × " + t.toFixed(2) + " × " + t.toFixed(2) +
          " = <b>" + d.toFixed(4) + "</b>. " + (cmp>=1
            ? "A unit parked at o = 0.50 would send 0.125 — " + cmp.toFixed(1) + "× more blame."
            : "That is " + (half>0?(d/half):0).toFixed(1) + "× the 0.125 of a unit at o = 0.50 — this one is pushing hard, so its slope has already flattened.");
      },
      q: "Target is 1. Unit A outputs 0.90, unit B outputs 0.50. Which gets more blame, and roughly how much?",
      options: ["A, because its error 0.10 sits on a confident unit", "B — about 14× A's blame (0.125 vs 0.009)", "B, about 5× A's blame (0.125 vs 0.025)", "They tie, because only |T − o| counts"],
      answer: 1,
      why: "δ = o(1 − o)(T − o). A: 0.90 × 0.10 × 0.10 = 0.009. B: 0.50 × 0.50 × 0.50 = 0.125 — 14× bigger. Option 3 is the trap: 0.025 comes from forgetting one of the two o(1 − o) factors. Blame = slope × error, and a saturated unit has almost no slope."
    },
    /* ---------------------------------------------------------------- 2 */
    {
      title: "Hidden δ: the mistakes it caused downstream",
      body: "<p><b>Situation:</b> hidden units have no target column. Nothing says what unit j <em>should</em> have output, so how do you blame it?</p><p><b>By the damage it did downstream.</b> j feeds two outputs, so walk each output's error back along the wire joining them — <b>weight × δ</b> — and add:</p><ul><li>Output 1 trusted j through w = 1.00 and was off by δ = 0.20 → j caused <b>+0.200</b>.</li><li>Output 2 through w = −0.50 with δ = −0.10 → <b>+0.050</b> (two negatives cancel).</li><li>Total <b>0.250</b>; scale by j's own slope 0.24 → δ_j = 0.24 × 0.250 = <b>0.060</b>.</li></ul><p>In symbols: <code>δ_j = o_j(1 − o_j) Σ_k w_jk δ_k</code>.</p><p><b>The lost mark:</b> writing Σ_k δ_k and dropping the w_jk. A heavy wire means j caused more of that output's error, so every δ must be <em>weighted</em> before the sum.</p>",
      sliders: [
        {key:"w1", label:"w_j1 to output 1", min:-2, max:2, step:0.1, value:1},
        {key:"w2", label:"w_j2 to output 2", min:-2, max:2, step:0.1, value:-0.5}
      ],
      draw: function(v){
        var w1=v.w1, w2=v.w2;
        var oj=0.60, sl=oj*(1-oj);
        var d1=0.20, d2=-0.10;
        var c1=w1*d1, c2=w2*d2, s=c1+c2, dj=sl*s;
        var k1=w1>=0?"#0f766e":"#b91c1c", k2=w2>=0?"#0f766e":"#b91c1c";
        var t1=(1+Math.abs(w1)*1.5).toFixed(1), t2=(1+Math.abs(w2)*1.5).toFixed(1);
        var neg=function(x){ return x<0 ? "(−"+Math.abs(x).toFixed(2)+")" : x.toFixed(2); };
        var sgn=function(x){ return (x<0?"−":"+")+Math.abs(x).toFixed(3); };
        var head=function(cx,cy,ox,oy,col){
          var a=Math.atan2(oy-cy,ox-cx);
          var tx=cx+Math.cos(a)*30, ty=cy+Math.sin(a)*30;
          var bxx=tx-Math.cos(a)*9, byy=ty-Math.sin(a)*9;
          var px=-Math.sin(a)*4.5, py=Math.cos(a)*4.5;
          return '<polygon points="'+tx.toFixed(1)+','+ty.toFixed(1)+' '+(bxx+px).toFixed(1)+','+(byy+py).toFixed(1)+' '+(bxx-px).toFixed(1)+','+(byy-py).toFixed(1)+'" fill="'+col+'"/>';
        };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="12" y="16" font-size="9.5" fill="#64748b">arrowheads point back at j: each output pushes weight × its own δ up the wire</text>'+
          '<line x1="290" y1="72" x2="78" y2="118" stroke="'+k1+'" stroke-width="'+t1+'" stroke-linecap="round"/>'+
          '<line x1="290" y1="168" x2="78" y2="122" stroke="'+k2+'" stroke-width="'+t2+'" stroke-linecap="round"/>'+
          head(78,120,290,72,k1)+head(78,120,290,168,k2)+
          '<circle cx="292" cy="72" r="26" fill="#ffffff" stroke="#94a3b8"/>'+
          '<text x="292" y="68" font-size="9" fill="#334155" text-anchor="middle">k = 1</text>'+
          '<text x="292" y="82" font-size="9" fill="#0f766e" text-anchor="middle">δ = 0.20</text>'+
          '<circle cx="292" cy="168" r="26" fill="#ffffff" stroke="#94a3b8"/>'+
          '<text x="292" y="164" font-size="9" fill="#334155" text-anchor="middle">k = 2</text>'+
          '<text x="292" y="178" font-size="9" fill="#b91c1c" text-anchor="middle">δ = −0.10</text>'+
          '<circle cx="78" cy="120" r="26" fill="#0f766e"/>'+
          '<text x="78" y="118" font-size="12" fill="#ffffff" text-anchor="middle">j</text>'+
          '<text x="78" y="132" font-size="8" fill="#d1fae5" text-anchor="middle">o = 0.60</text>'+
          '<text x="150" y="74" font-size="9" fill="'+k1+'">w_j1 = '+w1.toFixed(2)+' → '+sgn(c1)+'</text>'+
          '<text x="150" y="172" font-size="9" fill="'+k2+'">w_j2 = '+w2.toFixed(2)+' → '+sgn(c2)+'</text>'+
          '<text x="12" y="206" font-size="9.5" fill="#334155">Σ_k w_jk δ_k = '+w1.toFixed(2)+' × 0.20 + '+neg(w2)+' × (−0.10) = '+sgn(s)+'</text>'+
          '<text x="12" y="226" font-size="10" fill="#0f766e">δ_j = o_j(1 − o_j) × '+sgn(s)+' = 0.60 × 0.40 × '+sgn(s)+' = '+sgn(dj)+'</text>'+
          '</svg>';
      },
      note: function(v){
        var c1=v.w1*0.20, c2=v.w2*(-0.10), s=c1+c2, dj=0.24*s, naive=0.24*(0.20-0.10);
        var sg=function(x,d){ return (x<0?"−":"")+Math.abs(x).toFixed(d); };
        return "<b>δ_j = 0.24 × " + sg(s,3) + " = " + sg(dj,4) + "</b>. " +
          (c1*c2<0 ? "Here the two wires push opposite ways — a negative weight or a negative δ flips that output's blame, and both are added with their signs. " : "") +
          "Drop the weights (just add the δs) and you would answer " + naive.toFixed(4) + " instead of " + sg(dj,4) + ": that is the mark lost.";
      },
      q: "Unit j feeds two outputs: w_j1 = 2, δ1 = 0.1; w_j2 = −1, δ2 = −0.1. With o_j(1 − o_j) = 0.25, what is δ_j?",
      options: ["0.075", "0.025", "0.30", "0.00"],
      answer: 0,
      why: "Weight each δ first: 2 × 0.1 = 0.2 and (−1) × (−0.1) = 0.1, sum 0.3, then × 0.25 = 0.075. Option 0.025 is the sign slip (0.2 − 0.1); 0.30 forgets the slope; 0.00 is Σ_k δ_k = 0.1 − 0.1 with the weights dropped — the classic lost mark."
    },
    /* ---------------------------------------------------------------- 3 */
    {
      title: "Move the weights: the two update rules",
      body: "<p>Every δ is now known, so learning is two lines applied to every weight and bias: <code>w_ij ← w_ij + η δ_j o_i</code> and <code>b_j ← b_j + η δ_j</code>.</p><p><b>What you literally do:</b> for each weight, read the input o_i that flowed through it and the δ_j of the unit it feeds, multiply by η, add to w.</p><p><b>Worked:</b> η = 0.50, δ_j = 0.12, o_i = 0.40, w = 0.30, b = −0.20 → Δw = 0.50 × 0.12 × 0.40 = <b>0.024</b>, so w becomes 0.324; Δb = 0.50 × 0.12 = <b>0.060</b>, so b becomes −0.140.</p><p><b>Failure modes:</b> the bias takes the full δ (its input is a constant 1) while a weight takes δ × o_i; and the sign is <b>plus</b>, because δ already carries (T − o). Drag η and δ_j.</p>",
      sliders: [
        {key:"eta", label:"learning rate η", min:0.1, max:1, step:0.05, value:0.5},
        {key:"delta", label:"error signal δ_j", min:0.02, max:0.30, step:0.01, value:0.12}
      ],
      draw: function(v){
        var eta=v.eta, dj=v.delta, oi=0.40, w=0.30, b=-0.20;
        var dw=eta*dj*oi, db=eta*dj, wn=w+dw, bn=b+db;
        var dSat=0.009, dwSat=eta*dSat*oi;
        var BX=function(val){ return 130+Math.max(0,Math.min(1,(val-0.25)/0.15))*230; };
        var nx=function(x){ return (x<0?"−":"")+Math.abs(x).toFixed(4); };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="12" y="18" font-size="10" fill="#64748b">η = '+eta.toFixed(2)+' · δ_j = '+dj.toFixed(3)+' · input o_i = 0.40 (fixed)</text>'+
          '<text x="12" y="42" font-size="11" fill="#334155">Δw = η δ_j o_i = '+eta.toFixed(2)+' × '+dj.toFixed(3)+' × 0.40 = '+dw.toFixed(4)+'</text>'+
          '<text x="100" y="72" font-size="10" fill="#334155">w</text>'+
          '<rect x="130" y="60" width="230" height="16" rx="8" fill="#e2e8f0"/>'+
          '<rect x="130" y="60" width="'+(BX(wn)-130).toFixed(1)+'" height="16" rx="8" fill="#0f766e"/>'+
          '<line x1="'+BX(w).toFixed(1)+'" y1="52" x2="'+BX(w).toFixed(1)+'" y2="84" stroke="#b45309" stroke-width="2" stroke-dasharray="3 2"/>'+
          '<text x="'+BX(w).toFixed(1)+'" y="98" font-size="8.5" fill="#b45309" text-anchor="middle">old w</text>'+
          '<text x="12" y="120" font-size="10.5" fill="#334155">w: '+nx(w)+' → '+nx(wn)+'   (+'+dw.toFixed(4)+', scaled by o_i = 0.40)</text>'+
          '<text x="12" y="148" font-size="11" fill="#334155">Δb = η δ_j = '+eta.toFixed(2)+' × '+dj.toFixed(3)+' = '+db.toFixed(4)+'</text>'+
          '<text x="12" y="172" font-size="10.5" fill="#334155">b: '+nx(b)+' → '+nx(bn)+'   (full δ, no o_i)</text>'+
          '<text x="12" y="200" font-size="9" fill="#475569">same η, saturated twin (o = 0.90, δ = 0.009): Δw = '+dwSat.toFixed(4)+' — '+(dwSat>0?(dw/dwSat).toFixed(1):"0")+'× smaller step</text>'+
          '<text x="12" y="222" font-size="9" fill="#475569">δ already holds the sign of (T − o), so the rule is + ηδo_i, never − ηδo_i.</text>'+
          '</svg>';
      },
      note: function(v){
        var dw=v.eta*v.delta*0.40, db=v.eta*v.delta, wn=0.30+dw, bn=-0.20+db;
        var nx=function(x){ return (x<0?"−":"")+Math.abs(x).toFixed(4); };
        return "δ_j = " + v.delta.toFixed(3) + " at η = " + v.eta.toFixed(2) + " gives Δw = " + dw.toFixed(4) +
          " (w → " + nx(wn) + ") and Δb = " + db.toFixed(4) + " (b → " + nx(bn) +
          "). Doubling η doubles both steps but the reason for the step is still δ, not η — a saturated unit's δ = 0.009 gives Δw = " + (v.eta*0.009*0.40).toFixed(4) + " even at this η.";
      },
      q: "A hidden unit has δ_j = 0.4, the input arriving on w_ij is o_i = 0.5, and η = 0.2. What is Δw_ij?",
      options: ["+0.04", "+0.08", "+0.02", "−0.04"],
      answer: 0,
      why: "Δw_ij = η δ_j o_i = 0.2 × 0.4 × 0.5 = 0.04. Option +0.08 is Δb_j = ηδ_j — the bias's rule, not the weight's. +0.02 uses o_i twice, and −0.04 flips the sign although δ is already positive."
    },
    /* ---------------------------------------------------------------- 4 */
    {
      title: "Complete the pseudocode (2025 Q3, 15 marks)",
      body: "<p><b>Situation:</b> the exam hands you a loop skeleton with four blanks and asks you to finish the backward pass — 15 marks.</p><p><b>Fill them in dependency order, not reading order:</b></p><ul><li>① output δ = o(1 − o)(T − o) — the only place a target appears.</li><li>② hidden δ = o(1 − o)Σ_k w_jk δ_k, running layers <b>last → first</b>, because ② needs ①.</li><li>③ w_ij ← w_ij + ηδ_j o_i and ④ b_j ← b_j + ηδ_j — both <b>after</b> every δ exists.</li></ul><p><b>Failure mode:</b> update inside the loop and the layer below backpropagates with weights that already moved (w_jk 0.50 → 0.60 puts its δ 20% out), so you no longer descend the real gradient. Press the buttons.</p><p><em>Rule: all δs first, all weights second.</em></p>",
      init: function(){ return {gap:0, trap:false}; },
      actions: [
        {label:"Fill next gap", run:function(st){ st.gap = Math.min(4, (st.gap||0)+1); }},
        {label:"Show the trap", run:function(st){ st.trap = !st.trap; }},
        {label:"Reset", run:function(st){ st.gap = 0; st.trap = false; }}
      ],
      draw: function(v, st){
        var n=(st && st.gap) || 0, trap=(st && st.trap) || false;
        var cir="①②③④";
        var cut=function(i, txt){
          if(n>=i) return '<span style="color:#6ee7b7">'+txt+'</span>';
          return '<span style="color:#fcd34d">▢  gap '+cir.charAt(i-1)+'  ____</span>';
        };
        var ind="&nbsp;&nbsp;&nbsp;&nbsp;";
        var blue=function(t){ return '<span style="color:#93c5fd">'+t+'</span>'; };
        var rows=[
          blue("# phase 1  forward:  for l = 1..L:  a_l = σ(W_l · a_(l−1) + b_l)"),
          blue("# phase 2  backward, output layer"),
          "for each output unit k:",
          ind+cut(1,"δk = ok(1 − ok)(Tk − ok)    ← only place T appears"),
          blue("# phase 2  backward, hidden layers, last → first"),
          "for each hidden unit j:",
          ind+cut(2,"δj = oj(1 − oj) · Σk wjk δk    ← needs δk above"),
          blue("# phase 3  updates — only after every δ is known"),
          "for each weight i → j:",
          ind+cut(3,"w_ij ← w_ij + η δj o_i"),
          ind+cut(4,"b_j  ← b_j  + η δj")
        ];
        if(trap) rows.splice(7, 0, '<span style="color:#fca5a5">'+
          ind+'✗ w_ij ← w_ij + η δj o_i  (placed here it reads half-updated weights)</span>');
        return '<div style="font-family:ui-monospace,Consolas,Menlo,monospace;font-size:11px;line-height:1.75;background:#0f172a;color:#e2e8f0;padding:10px 12px;border-radius:8px">'+
          rows.join('<br>')+'</div>';
      },
      note: function(v, st){
        var n=(st && st.gap) || 0, trap=(st && st.trap) || false;
        if(trap) return "The red line is the trap: an update inside the loop means the layer below multiplies its δ by a w_jk that has already changed, so the backward pass no longer matches the forward pass it is correcting.";
        if(n<4) return "Gaps filled: " + n + " / 4. Before each fill, ask what that line is allowed to know at that point in the loop.";
        return "All four lines in place. The two boundaries: every δ must be finished before the first weight moves, and the hidden loop runs last → first.";
      },
      q: "Those updates sit after the whole backward pass. What goes wrong if you move ③ ④ inside the loops and update each layer as soon as its δ_j is ready?",
      options: [
        "Nothing — the layers are independent, so the order does not matter",
        "The lower layers' δs are then computed with weights that already moved, so the backward pass no longer matches the forward pass it is correcting",
        "The output δs collapse to exactly zero",
        "Only the biases end up wrong; the weights stay correct"
      ],
      answer: 1,
      why: "δ_j = o_j(1 − o_j)Σ_k w_jk δ_k reads the same w_jk that produced the forward pass. Update w first and every layer below backpropagates through a different network — w_jk 0.50 → 0.60 makes its δ 20% off — so you are no longer descending the true gradient. Compute all δs, then update."
    }
  ]
});
