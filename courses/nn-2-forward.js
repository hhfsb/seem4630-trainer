/* nn-forward — the forward pass, number by number */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "nn-forward",
  topic: "nn",
  order: 2, prio: 8,
  title: "The forward pass, number by number",
  steps: [
    {
      title: "Four moves per unit",
      body: "<p><b>Situation:</b> the exam hands you a trained network and asks what it outputs for x = (1, 0). Nothing is learned here \u2014 the answer is arithmetic, the same 4 moves on every unit.</p><ul><li><b>Multiply</b> each incoming output by its weight: 0.5\u00D71 = 0.50 and 0.2\u00D70 = 0.00</li><li><b>Add the bias</b>: 0.50 + 0.00 + 0.10 = <b>z = 0.60</b></li><li><b>Apply \u03C3</b>: \u03C3(0.60) = 1/(1+e<sup>\u22120.60</sup>) = <b>0.646</b></li><li><b>Carry it forward</b>: 0.646 is this unit's output, so it becomes an input of the next layer</li></ul><p>In symbols that is <code>o<sub>j</sub> = f(\u03A3 w<sub>ij</sub> o<sub>i</sub> + b<sub>j</sub>)</code>: <code>o<sub>i</sub></code> is what unit i already produced (1 and 0), <code>w<sub>ij</sub></code> the weight on the i\u2192j connection (0.5 and 0.2), <code>b<sub>j</sub></code> unit j's bias (0.1), f the activation (\u03C3).</p>",
      draw: function(){
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="24" font-size="13" fill="#0f172a">o\u2C7C = f( \u03A3 w\u1D62\u2C7C o\u1D62 + b\u2C7C )</text>'+
          '<text x="14" y="40" font-size="9" fill="#64748b">the same thing with the numbers filled in:</text>'+
          '<rect x="14" y="52" width="80" height="100" rx="6" fill="#e2e8f0" stroke="#94a3b8"/>'+
          '<text x="54" y="68" font-size="9" fill="#64748b" text-anchor="middle">inputs o\u1D62</text>'+
          '<text x="54" y="94" font-size="11" fill="#334155" text-anchor="middle">o\u2081 = 1</text>'+
          '<text x="54" y="116" font-size="11" fill="#334155" text-anchor="middle">o\u2082 = 0</text>'+
          '<line x1="94" y1="102" x2="106" y2="102" stroke="#94a3b8"/>'+
          '<polygon points="106,97 114,102 106,107" fill="#94a3b8"/>'+
          '<rect x="114" y="52" width="86" height="100" rx="6" fill="#fef3c7" stroke="#b45309"/>'+
          '<text x="157" y="68" font-size="9" fill="#b45309" text-anchor="middle">\u00D7 weights</text>'+
          '<text x="157" y="94" font-size="10" fill="#78350f" text-anchor="middle">0.5\u00D71=0.50</text>'+
          '<text x="157" y="116" font-size="10" fill="#78350f" text-anchor="middle">0.2\u00D70=0.00</text>'+
          '<line x1="200" y1="102" x2="212" y2="102" stroke="#94a3b8"/>'+
          '<polygon points="212,97 220,102 212,107" fill="#94a3b8"/>'+
          '<rect x="220" y="52" width="86" height="100" rx="6" fill="#ecfeff" stroke="#0f766e"/>'+
          '<text x="263" y="68" font-size="9" fill="#0f766e" text-anchor="middle">+ bias 0.10</text>'+
          '<text x="263" y="92" font-size="10" fill="#0f766e" text-anchor="middle">0.50+0.00</text>'+
          '<text x="263" y="110" font-size="10" fill="#0f766e" text-anchor="middle">+0.10</text>'+
          '<text x="263" y="134" font-size="11" fill="#b45309" text-anchor="middle">z = 0.60</text>'+
          '<line x1="306" y1="102" x2="318" y2="102" stroke="#94a3b8"/>'+
          '<polygon points="318,97 326,102 318,107" fill="#94a3b8"/>'+
          '<rect x="326" y="52" width="60" height="100" rx="6" fill="#dcfce7" stroke="#15803d"/>'+
          '<text x="356" y="68" font-size="9" fill="#15803d" text-anchor="middle">apply \u03C3</text>'+
          '<text x="356" y="94" font-size="10" fill="#15803d" text-anchor="middle">\u03C3(0.60)</text>'+
          '<text x="356" y="118" font-size="11" fill="#0f766e" text-anchor="middle">0.646</text>'+
          '<text x="14" y="174" font-size="11" fill="#0f172a">o = 0.646 is carried forward \u2014 it is the next unit\u2019s input.</text>'+
          '<text x="14" y="198" font-size="9" fill="#475569">o\u1D62 = output of unit i in the previous layer (here 1 and 0)</text>'+
          '<text x="14" y="214" font-size="9" fill="#b45309">w\u1D62\u2C7C = weight on the i\u2192j connection (0.5, 0.2) \u00B7 b\u2C7C = bias of unit j (0.1)</text>'+
          '<text x="14" y="230" font-size="9" fill="#0f766e">f = activation, here \u03C3 \u00B7 \u03A3 = add up every incoming term \u00B7 z = the score before \u03C3</text>'+
          '</svg>';
      },
      q: "A unit receives previous-layer outputs (1, 0.5) through weights (0.4, \u22120.2), with bias 0.3. What is its pre-activation z?",
      options: ["0.6", "0.3", "0.8", "1.1"],
      answer: 0,
      why: "Multiply, then add the bias: 0.4(1) + (\u22120.2)(0.5) + 0.3 = 0.4 \u2212 0.1 + 0.3 = 0.6. The 0.3 option dropped the bias; 0.8 flipped the sign of the \u22120.2 term (0.4 + 0.1 + 0.3)."
    },
    {
      title: "What the bias alone does",
      body: "<p><b>Situation:</b> the same unit \u2014 weights 0.5 and 0.2, input x = (1, 0) \u2014 but now you may only turn its bias knob. The input part is frozen: 0.5\u00D71 + 0.2\u00D70 = <b>0.50</b>.</p><p>So z = 0.50 + b, then o = \u03C3(z). Three settings:</p><ul><li>b = \u22121.5 \u2192 z = \u22121.00 \u2192 o = <b>0.269</b></li><li>b = 0 \u2192 z = 0.50 \u2192 o = <b>0.622</b></li><li>b = 0.1 \u2192 z = 0.60 \u2192 o = <b>0.646</b> (the answer to check against)</li></ul><p>\u03C3 saturates: the last 0.5 of z buys only 0.043 of o at the top (0.881 \u2192 0.924) but 0.109 in the middle (0.622 \u2192 0.731).</p>",
      sliders: [ {key:"b", label:"bias b", min:-2, max:2, step:0.1, value:0.1} ],
      draw: function(v){
        var z = 0.5 + v.b;
        var o = 1/(1+Math.exp(-z));
        var Xz = 40 + (z+2)/5*320;
        var X0 = 200;
        var t = "";
        for(var k=-2;k<=3;k++){
          var xk = 40 + (k+2)/5*320;
          t += '<line x1="'+xk.toFixed(1)+'" y1="161" x2="'+xk.toFixed(1)+'" y2="171" stroke="#94a3b8"/>'+
               '<text x="'+xk.toFixed(1)+'" y="186" font-size="9" fill="#64748b" text-anchor="middle">'+k+'</text>';
        }
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="24" font-size="11" fill="#475569">frozen from the inputs: 0.5\u00D71 + 0.2\u00D70 = 0.50</text>'+
          '<text x="14" y="48" font-size="13" fill="#0f172a">z = 0.50 + <tspan fill="#b45309">('+v.b.toFixed(1)+')</tspan> = <tspan fill="#b45309">'+z.toFixed(2)+'</tspan>'+
            '   \u2192   o = \u03C3(z) = <tspan fill="#0f766e">'+o.toFixed(3)+'</tspan></text>'+
          '<text x="386" y="72" font-size="10" fill="#0f766e" text-anchor="end">o</text>'+
          '<rect x="40" y="76" width="320" height="24" rx="12" fill="#e2e8f0"/>'+
          '<rect x="40" y="76" width="'+(o*320).toFixed(1)+'" height="24" rx="12" fill="#0f766e"/>'+
          '<text x="14" y="118" font-size="9" fill="#64748b">o is squashed into 0\u20131: z = \u22122 gives 0.119, z = +2 gives 0.881.</text>'+
          '<line x1="40" y1="166" x2="360" y2="166" stroke="#94a3b8"/>'+ t +
          '<line x1="'+X0+'" y1="166" x2="'+Xz.toFixed(1)+'" y2="166" stroke="#b45309" stroke-width="6" opacity="0.45"/>'+
          '<circle cx="'+X0+'" cy="166" r="5" fill="#0f766e"/>'+
          '<circle cx="'+Xz.toFixed(1)+'" cy="166" r="6" fill="#b45309"/>'+
          '<text x="'+((X0+Xz)/2).toFixed(1)+'" y="146" font-size="10" fill="#b45309" text-anchor="middle">b</text>'+
          '<text x="'+X0+'" y="196" font-size="9" fill="#0f766e" text-anchor="middle">0.50 fixed</text>'+
          '<text x="14" y="216" font-size="11" fill="#334155">b = '+v.b.toFixed(1)+' \u2192 z = 0.50 + ('+v.b.toFixed(1)+') = '+z.toFixed(2)+' \u2192 \u03C3 = '+o.toFixed(3)+'</text>'+
          '<text x="14" y="232" font-size="9" fill="#64748b">\u03C3 is steeper near z = 0 and flattens past |z| = 2, so b matters most in the middle.</text>'+
          '</svg>';
      },
      note: function(v){
        var z = 0.5 + v.b, o = 1/(1+Math.exp(-z));
        return "<b>z = 0.50 + " + v.b.toFixed(1) + " = " + z.toFixed(2) + "</b> \u00B7 <b>\u03C3(z) = " + o.toFixed(3) + "</b> \u00B7 at b = 0.1 read z = 0.60, o = 0.646.";
      },
      q: "Same unit (weights 0.5 and 0.2, input (1,0)). At b = 1.5 the score is z = 2.0 and \u03C3(2.0) = 0.881. What is o when b = \u22121.5?",
      options: ["0.269", "0.119", "0.500", "0.881"],
      answer: 0,
      why: "b = \u22121.5 gives z = 0.50 \u2212 1.50 = \u22121.00, so o = 1/(1+e<sup>+1</sup>) = 1/3.718 = 0.269. The 0.119 option misapplies the mirror rule \u03C3(\u2212z) = 1 \u2212 \u03C3(z): 1 \u2212 0.881 = 0.119 is the value at z = \u22122, not z = \u22121."
    },
    {
      title: "A full 2-2-1 pass",
      body: "<p><b>Situation:</b> two inputs x = (1, 0.5), two hidden units, one output. The exam gives you nine numbers and asks for the prediction.</p><ul><li>h\u2081: weights (0.5, 0.2), bias 0.1</li><li>h\u2082: weights (\u22120.3, 0.4), bias \u22120.1</li><li>output: weights (1.5, \u22121.0), bias 0.1</li></ul><p>Same 4 moves on every unit, left to right: <b>multiply, add the bias, apply \u03C3, carry it forward</b>. The output unit feeds on <b>h = (0.668, 0.450)</b>, never on the raw x. One pass costs 6 multiplications, 3 additions, 3 sigmoids \u2014 12 numbers and one answer.</p><p>Press the button to reveal one line at a time.</p>",
      init: function(){ return {n:0}; },
      actions: [ {label:"Next computation \u25B8", run:function(st){ var n = (st && st.n) || 0; st.n = n >= 6 ? 0 : n+1; }} ],
      draw: function(v, st){
        var n = (st && st.n) || 0;
        var row = function(y, name, zs, os, a){
          return '<rect x="14" y="'+y+'" width="372" height="18" fill="'+(a?"#f1f5f9":"#f8fafc")+'"/>'+
            '<text x="22" y="'+(y+13)+'" font-size="11" fill="#334155">'+name+'</text>'+
            '<text x="150" y="'+(y+13)+'" font-size="11" fill="'+(zs?"#b45309":"#cbd5e1")+'">'+(zs?zs:"?")+'</text>'+
            '<text x="280" y="'+(y+13)+'" font-size="11" fill="'+(os?"#0f766e":"#cbd5e1")+'">'+(os?os:"?")+'</text>';
        };
        var z1 = n>=1 ? "0.70" : "", h1 = n>=2 ? "0.668" : "";
        var z2 = n>=3 ? "-0.20" : "", h2 = n>=4 ? "0.450" : "";
        var z3 = n>=5 ? "0.652" : "", o3 = n>=6 ? "0.657" : "";
        var msg = [
          "press the button: the chain runs z\u2081 \u2192 h\u2081 \u2192 z\u2082 \u2192 h\u2082 \u2192 z\u2083 \u2192 o",
          "z\u2081 = 0.5(1) + 0.2(0.5) + 0.1 = 0.70",
          "h\u2081 = \u03C3(0.70) = 0.668  \u2192 carried to the output unit",
          "z\u2082 = -0.3(1) + 0.4(0.5) - 0.1 = -0.20",
          "h\u2082 = \u03C3(-0.20) = 0.450  \u2192 carried to the output unit",
          "z\u2083 = 1.5(0.668) - 1.0(0.450) + 0.1 = 0.652",
          "o = \u03C3(0.652) = 0.657 \u2192 0.657 \u2265 0.5, predict class 1"
        ][n];
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="14" font-size="10" fill="#64748b">inputs x\u2081 = 1, x\u2082 = 0.5</text>'+
          '<line x1="68" y1="30" x2="167" y2="30" stroke="#cbd5e1"/>'+
          '<line x1="68" y1="30" x2="167" y2="95" stroke="#cbd5e1"/>'+
          '<line x1="68" y1="95" x2="167" y2="30" stroke="#cbd5e1"/>'+
          '<line x1="68" y1="95" x2="167" y2="95" stroke="#cbd5e1"/>'+
          '<line x1="203" y1="30" x2="297" y2="62" stroke="#cbd5e1"/>'+
          '<line x1="203" y1="95" x2="297" y2="62" stroke="#cbd5e1"/>'+
          '<circle cx="50" cy="30" r="18" fill="#e2e8f0" stroke="#94a3b8"/>'+
          '<text x="50" y="34" font-size="10" fill="#334155" text-anchor="middle">1</text>'+
          '<circle cx="50" cy="95" r="18" fill="#e2e8f0" stroke="#94a3b8"/>'+
          '<text x="50" y="99" font-size="10" fill="#334155" text-anchor="middle">0.5</text>'+
          '<circle cx="185" cy="30" r="18" fill="'+(h1?"#ccfbf1":"#f1f5f9")+'" stroke="#0f766e"/>'+
          '<text x="185" y="34" font-size="9" fill="#0f766e" text-anchor="middle">'+(h1?h1:"h\u2081")+'</text>'+
          '<circle cx="185" cy="95" r="18" fill="'+(h2?"#ccfbf1":"#f1f5f9")+'" stroke="#0f766e"/>'+
          '<text x="185" y="99" font-size="9" fill="#0f766e" text-anchor="middle">'+(h2?h2:"h\u2082")+'</text>'+
          '<circle cx="315" cy="62" r="18" fill="'+(o3?"#dcfce7":"#f1f5f9")+'" stroke="#15803d"/>'+
          '<text x="315" y="66" font-size="9" fill="#15803d" text-anchor="middle">'+(o3?o3:"o")+'</text>'+
          '<rect x="14" y="126" width="372" height="18" fill="#e2e8f0"/>'+
          '<text x="22" y="139" font-size="10" fill="#475569">unit</text>'+
          '<text x="150" y="139" font-size="10" fill="#475569">z = \u03A3 w\u00B7o + b</text>'+
          '<text x="280" y="139" font-size="10" fill="#475569">o = \u03C3(z)</text>'+
          row(144, "hidden 1", z1, h1, false)+
          row(162, "hidden 2", z2, h2, true)+
          row(180, "output", z3, o3, false)+
          '<text x="22" y="216" font-size="11" fill="#0f172a">'+msg+'</text>'+
          '<text x="22" y="232" font-size="9" fill="#64748b">stage '+n+' of 6 \u00B7 the button wraps back to the start</text>'+
          '</svg>';
      },
      note: function(v, st){
        var n = (st && st.n) || 0;
        return n === 0 ? "<b>Ready.</b> Press \u201CNext computation\u201D to reveal z\u2081."
          : "<b>" + n + " of 6 stages shown.</b> The next press continues the chain from the last number.";
      },
      q: "In this network the output unit has weights (1.5, \u22121.0) and bias 0.1. If h\u2081 rose from 0.668 to 0.700 with h\u2082 unchanged at 0.450, what is the new z\u2083?",
      options: ["0.70", "0.65", "0.75", "0.60"],
      answer: 0,
      why: "z\u2083 = 1.5(0.700) \u2212 1.0(0.450) + 0.1 = 1.05 \u2212 0.45 + 0.1 = 0.70. Shortcut: the 0.032 rise in h\u2081 is multiplied by its weight, 1.5 \u00D7 0.032 = 0.048, so 0.652 + 0.048 = 0.70 \u2014 the weight is the sensitivity."
    }
  ]
});
