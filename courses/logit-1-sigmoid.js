/* Reference course — also the template for every other file. */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "logit-sigmoid",
  topic: "logit",
  order: 1, prio: 9,
  title: "Sigmoid and the decision boundary",
  steps: [
    {
      title: "A score becomes a probability",
      body: "<p>A logistic regression first computes a raw score <code>z = w·x + b</code>. That score can be any number, so it cannot be a probability. The <b>sigmoid</b> squashes it into 0–1.</p><p>Drag the weight and watch the S-curve get steeper.</p>",
      sliders: [ {key:"w", label:"weight w", min:0.2, max:3, step:0.1, value:1} ],
      draw: function(v){
        var X=function(z){ return 40 + (z+6)/12*320; };
        var Y=function(p){ return 210 - p*180; };
        var d="";
        for(var i=0;i<=72;i++){
          var z=-6+12*i/72, p=1/(1+Math.exp(-v.w*z));
          d += (i?"L":"M") + X(z).toFixed(1) + " " + Y(p).toFixed(1) + " ";
        }
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<line x1="40" y1="210" x2="370" y2="210" stroke="#94a3b8"/>'+
          '<line x1="40" y1="210" x2="40" y2="25" stroke="#94a3b8"/>'+
          '<line x1="40" y1="120" x2="370" y2="120" stroke="#e2e8f0" stroke-dasharray="4 4"/>'+
          '<path d="'+d+'" fill="none" stroke="#0f766e" stroke-width="3"/>'+
          '<text x="352" y="228" font-size="10" fill="#64748b">z</text>'+
          '<text x="14" y="34" font-size="10" fill="#64748b">1</text>'+
          '<text x="8" y="124" font-size="10" fill="#64748b">.5</text>'+
          '<text x="16" y="214" font-size="10" fill="#64748b">0</text>'+
          '</svg>';
      },
      note: function(v){
        return "<b>w = " + v.w.toFixed(1) + "</b> · σ(0) is always 0.5, so the boundary never moves — only the sharpness changes.";
      },
      q: "At z = 0 the sigmoid always outputs…",
      options: ["0", "0.5", "1", "it depends on w"],
      answer: 1,
      why: "σ(0) = 1/(1+e⁰) = 1/2. The weight changes how fast you get there, not where the middle sits."
    },
    {
      title: "Worked prediction",
      body: "<p>Take <code>x = (1, 0)</code>, <code>w = (0.4, 0.1)</code>, <code>b = 0.3</code>.</p><p>z = 0.4×1 + 0.1×0 + 0.3 = <b>0.7</b>, and σ(0.7) = 1/(1+e<sup>−0.7</sup>) = <b>0.668</b>. Since 0.668 ≥ 0.5 we predict class <b>1</b>.</p>",
      draw: function(){
        var z=0.7, p=1/(1+Math.exp(-z));
        var Y=function(val){ return 200 - val*160; };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="20" y="28" font-size="12" fill="#334155">z = 0.4(1) + 0.1(0) + 0.3 = 0.70</text>'+
          '<text x="20" y="50" font-size="12" fill="#334155">ŷ = σ(0.70) = 0.668</text>'+
          '<rect x="40" y="90" width="320" height="26" rx="13" fill="#e2e8f0"/>'+
          '<rect x="40" y="90" width="'+(p*320).toFixed(1)+'" height="26" rx="13" fill="#0f766e"/>'+
          '<line x1="'+(40+0.5*320)+'" y1="82" x2="'+(40+0.5*320)+'" y2="124" stroke="#b45309" stroke-width="2"/>'+
          '<text x="'+(40+0.5*320-16)+'" y="140" font-size="10" fill="#b45309">0.5 cut</text>'+
          '<text x="'+(40+p*320+6)+'" y="108" font-size="11" fill="#fff">'+(p*100).toFixed(1)+'%</text>'+
          '<text x="40" y="170" font-size="12" fill="#0f766e">prediction: class 1</text>'+
          '</svg>';
      },
      q: "With the same weights but x = (0, 1), is the prediction still class 1?",
      options: [
        "Yes — z falls from 0.70 to 0.40, but σ(0.40) = 0.599 is still above 0.5, so still class 1",
        "No — the score drops from 0.70 to 0.40, a large fall, so the class must flip",
        "No — z = 0.40 is below the 0.5 threshold, so the class becomes 0"
      ],
      answer: 0,
      why: "Yes, still class 1. Swapping the features gives z = 0.4(0) + 0.1(1) + 0.3 = 0.40, and σ(0.40) = 0.599 ≥ 0.5. Two traps: option 2 mistakes a falling score for a change of class — only the probability decides, and it stays above 0.5; option 3 compares z = 0.40 against the 0.5 cut, but the threshold applies to ŷ, not to z."
    },
    {
      title: "Where the boundary lives",
      body: "<p>The rule “predict 1 if ŷ ≥ 0.5” is the same as “z ≥ 0”, which is the line <code>w·x + b = 0</code>. Logistic regression is a <b>linear</b> classifier: it can only cut the plane with a straight line.</p>",
      sliders: [ {key:"b", label:"bias b", min:-2, max:2, step:0.1, value:0} ],
      draw: function(v){
        var X=function(x){ return 40 + (x+3)/6*320; };
        var Y=function(y){ return 210 - (y+3)/6*180; };
        var shift=v.b*40;
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<line x1="40" y1="120" x2="360" y2="120" stroke="#e2e8f0"/>'+
          '<line x1="200" y1="30" x2="200" y2="210" stroke="#e2e8f0"/>'+
          '<line x1="40" y1="'+(120-shift)+'" x2="360" y2="'+(120-shift)+'" stroke="#0f766e" stroke-width="3"/>'+
          '<text x="300" y="'+(112-shift)+'" font-size="10" fill="#0f766e">w·x+b=0</text>'+
          '<text x="45" y="42" font-size="11" fill="#0f766e">predict 1</text>'+
          '<text x="45" y="200" font-size="11" fill="#94a3b8">predict 0</text>'+
          '</svg>';
      },
      note: function(v){
        return "b = " + v.b.toFixed(1) + " shifts the line " + (v.b>=0?"up":"down") + "; the slope is set by the weights.";
      },
      q: "Can a single logistic regression separate a circle of positives from everything outside it?",
      options: ["Yes, if the learning rate is small enough", "No — its boundary is a straight line", "Yes, because the sigmoid is non-linear"],
      answer: 1,
      why: "The sigmoid is non-linear in z, but the boundary z = 0 is linear in x. Circles need feature engineering (e.g. x₁², x₂²) or a non-linear model."
    }
  ]
});
