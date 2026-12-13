/* k-means, one iteration at a time */
window.COURSES = window.COURSES || [];
(function(){
  /* 12 points, data coordinates 0..10 in both axes */
  var PTS = [[1.5,2.0],[2.0,3.2],[3.0,1.6],[3.4,2.8],[1.8,1.2],[2.7,2.2],
             [7.2,7.6],[8.0,6.8],[6.6,8.2],[7.6,8.4],[8.6,7.4],[6.9,6.9]];
  var COL = ["#0f766e","#b45309"];
  var X = function(x){ return Math.round(28 + x*34); };
  var Y = function(y){ return Math.round(214 - y*19); };

  function d2(a,b){ var dx=a[0]-b[0], dy=a[1]-b[1]; return dx*dx+dy*dy; }
  function nearest(C){
    var A=[], i;
    for(i=0;i<PTS.length;i++) A.push(d2(PTS[i],C[0]) <= d2(PTS[i],C[1]) ? 0 : 1);
    return A;
  }
  function reMean(A){
    var n=[0,0], sx=[0,0], sy=[0,0], i, k, C=[];
    for(i=0;i<PTS.length;i++){ k=A[i]; n[k]++; sx[k]+=PTS[i][0]; sy[k]+=PTS[i][1]; }
    for(k=0;k<2;k++) C.push(n[k] ? [sx[k]/n[k], sy[k]/n[k]] : [0,0]);
    return C;
  }
  function counts(A){ var n=[0,0], i; for(i=0;i<A.length;i++) n[A[i]]++; return n; }
  function sseOf(A,C){
    var s=0, i;
    for(i=0;i<PTS.length;i++) s += d2(PTS[i], C[A[i]]);
    return s;
  }
  function dots(st, muted){
    var s="", i, k, c, cx, cy;
    for(i=0;i<PTS.length;i++)
      s += '<circle cx="'+X(PTS[i][0])+'" cy="'+Y(PTS[i][1])+'" r="6" fill="'+
           (muted ? "#94a3b8" : COL[st.A[i]]) + '"/>';
    for(k=0;k<2;k++){
      c = muted ? "#334155" : COL[k];
      cx = X(st.C[k][0]); cy = Y(st.C[k][1]);
      s += '<circle cx="'+cx+'" cy="'+cy+'" r="9" fill="none" stroke="'+c+'" stroke-width="3"/>'+
           '<line x1="'+(cx-15)+'" y1="'+cy+'" x2="'+(cx+15)+'" y2="'+cy+'" stroke="'+c+'" stroke-width="2"/>'+
           '<line x1="'+cx+'" y1="'+(cy-15)+'" x2="'+cx+'" y2="'+(cy+15)+'" stroke="'+c+'" stroke-width="2"/>';
    }
    return s;
  }
  /* one half-size panel of 6 points; groups = [[pts of cluster 1],[pts of cluster 2]] */
  function panes(groups, ox){
    var s="", g, i, mx, my, px, py;
    for(g=0;g<2;g++){
      mx=0; my=0;
      for(i=0;i<groups[g].length;i++){ mx+=groups[g][i][0]; my+=groups[g][i][1]; }
      mx=mx/groups[g].length; my=my/groups[g].length;
      for(i=0;i<groups[g].length;i++)
        s += '<circle cx="'+Math.round(ox+(groups[g][i][0]-2)*17)+'" cy="'+Math.round(196-(groups[g][i][1]-2)*17)+'" r="5" fill="'+COL[g]+'"/>';
      px=Math.round(ox+(mx-2)*17); py=Math.round(196-(my-2)*17);
      s += '<line x1="'+(px-8)+'" y1="'+py+'" x2="'+(px+8)+'" y2="'+py+'" stroke="'+COL[g]+'" stroke-width="2"/>'+
           '<line x1="'+px+'" y1="'+(py-8)+'" x2="'+px+'" y2="'+(py+8)+'" stroke="'+COL[g]+'" stroke-width="2"/>';
    }
    return s;
  }

  window.COURSES.push({
    id: "cluster-kmeans",
    topic: "cluster",
    order: 1, prio: 9,
    title: "k-means, one iteration at a time",
    steps: [
      {
        title: "Two moves, repeated",
        body: "<p><b>Situation:</b> 12 customers, plotted as (spend, visits). Nobody has labelled them, but you must hand back <b>k = 2</b> groups. k-means is the default answer: you decide how many groups there are, the points sort themselves.</p><p>What you literally do, in this order:</p><ol><li>Choose k and drop k centres (✕) anywhere — here two, at (2, 7.2) and (8, 2.8).</li><li><b>Assign:</b> send every point to its nearest ✕ by straight-line distance.</li><li><b>Update:</b> move each ✕ to the mean of the points that just joined it.</li><li><b>Repeat</b> 2–3 until no point changes group — 3 passes on this data.</li></ol><p>Hook: <b>pick k · assign · average · stop when nothing moves.</b></p>",
        init: function(){ var st = { C: [[2.0,7.2],[8.0,2.8]], A: [] }; st.A = nearest(st.C); return st; },
        draw: function(v, st){
          return '<svg viewBox="0 0 400 240">'+
            '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+ dots(st, true) +
            '<text x="14" y="22" font-size="11" fill="#334155">k = 2 · 12 points (grey = not yet assigned) · ✕ = centre</text>'+
            '<text x="14" y="234" font-size="10" fill="#64748b">both centres start in the empty gap, where you chose to put them</text>'+
            '</svg>';
        },
        note: function(){ return "The starting centres are the only free choice; every pass after that is forced. That is why the choice matters (step 4)."; },
        q: "One k-means iteration performs its two half-steps in which order?",
        options: [
          "Assign points to the nearest centre, then move each centre to its cluster mean",
          "Move each centre to its cluster mean, then assign points to the new centres",
          "Assign points to the nearest centre, then move each centre to the median of its points",
          "Recompute k from the data, then assign points"
        ],
        answer: 0,
        why: "You cannot average a cluster before its members are known. Median would make it k-medians; k is your choice and is never re-estimated inside the loop."
      },
      {
        title: "Step through it",
        body: "<p>Press <b>Run one iteration</b> once and watch both halves happen: each point takes the colour of its nearest ✕ (<em>assign</em>), then both ✕ jump to the middle of their coloured points (<em>update</em>).</p><p>The two centres start badly placed, so assigning the 12 points to them already gives a <b>5 / 7</b> split at <b>SSE 285.32</b>. Press 1: centres jump to their means, SSE <b>120.60</b>. Press 2: the colours rearrange 6 / 6 and SSE falls to <b>10.42</b>. Press 3: <b>0 points</b> switch — stop rule reached.</p><p>Rule: keep looping while at least one point switches group.</p>",
        init: function(){
          var st = { it: 0, done: false, C: [[2.0,7.2],[8.0,2.8]], A: [], hist: [] };
          st.A = nearest(st.C);
          st.hist.push(sseOf(st.A, st.C));
          return st;
        },
        actions: [ { label: "Run one iteration", run: function(st){
          if (st.done) return;
          var old = st.C;
          st.A = nearest(st.C);            /* assign */
          st.C = reMean(st.A);             /* update */
          st.it++;
          st.done = d2(st.C[0], old[0]) + d2(st.C[1], old[1]) < 1e-9;
          st.hist.push(sseOf(st.A, st.C));
        } } ],
        draw: function(v, st){
          var trail = [], i;
          for(i=0;i<st.hist.length;i++) trail.push(st.hist[i].toFixed(2));
          return '<svg viewBox="0 0 400 240">'+
            '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+ dots(st, false) +
            '<text x="14" y="16" font-size="10" fill="#334155">SSE ' + trail.join(" → ") + '</text>'+
            '</svg>';
        },
        note: function(v, st){
          var n = counts(st.A);
          return "<b>after " + st.it + " iteration" + (st.it === 1 ? "" : "s") + "</b> · SSE = " +
            sseOf(st.A, st.C).toFixed(2) + " · cluster sizes " + n[0] + " and " + n[1] +
            (st.done
              ? " · <b>converged</b>: 0 points switched colour, so another press changes nothing."
              : " · press again — the SSE above only ever falls.");
        },
        q: "Only two points are assigned to centre A: (0, 0) and (4, 0). Where does A move?",
        options: ["(0, 0) — it snaps to one of the points", "(2, 0) — the mean of the two points", "(4, 0) — it snaps to the last point", "(4, 0) if k = 1, otherwise (2, 0)"],
        answer: 1,
        why: "The update is the coordinate-wise mean: ((0+4)/2, (0+0)/2) = (2, 0). k plays no part — for two points the new centre is always their midpoint."
      },
      {
        title: "SSE: the one number it minimises",
        body: "<p><b>Situation:</b> two candidate splits of the same 12 points — which one wins? You need a single number, so k-means scores a split by the total squared distance from every point to its own centre: the <b>SSE</b> (also called inertia).</p><p><code>SSE = Σ<sub>clusters</sub> Σ<sub>points</sub> ||x − c||²</code></p><p>Worked on the cluster {0, 2, 4}: c = (0+2+4)/3 = 2, so SSE = (0−2)² + (2−2)² + (4−2)² = 4 + 0 + 4 = <b>8</b>. Cut it as {0, 2} and {4} instead: (0−1)² + (2−1)² + 0 = <b>2</b>. Same three points, smaller SSE — the score always rewards more groups, which is exactly step 4's problem.</p>",
        draw: function(){
          var A1 = function(t){ return Math.round(90 + t*62); };
          return '<svg viewBox="0 0 400 240">'+
            '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
            '<text x="14" y="22" font-size="11" fill="#334155">one cluster {0, 2, 4}: centre at the mean 2, residuals 2, 0, 2</text>'+
            '<line x1="60" y1="110" x2="350" y2="110" stroke="#cbd5e1"/>'+
            '<line x1="'+(90+62)+'" y1="70" x2="'+(90+62)+'" y2="150" stroke="#b45309" stroke-width="3"/>'+
            '<text x="'+(90+62-16)+'" y="62" font-size="11" fill="#b45309">c = 2</text>'+
            '<circle cx="'+A1(0)+'" cy="110" r="7" fill="#0f766e"/>'+
            '<circle cx="'+A1(2)+'" cy="110" r="7" fill="#0f766e"/>'+
            '<circle cx="'+A1(4)+'" cy="110" r="7" fill="#0f766e"/>'+
            '<text x="'+(A1(0)-4)+'" y="132" font-size="11" fill="#334155">0</text>'+
            '<text x="'+(A1(2)-4)+'" y="132" font-size="11" fill="#334155">2</text>'+
            '<text x="'+(A1(4)-4)+'" y="132" font-size="11" fill="#334155">4</text>'+
            '<line x1="'+A1(0)+'" y1="170" x2="'+A1(2)+'" y2="170" stroke="#0f766e" stroke-width="2"/>'+
            '<line x1="'+A1(2)+'" y1="170" x2="'+A1(4)+'" y2="170" stroke="#0f766e" stroke-width="2"/>'+
            '<text x="'+A1(0)+'" y="188" font-size="10" fill="#0f766e">2² = 4</text>'+
            '<text x="'+(A1(2)-4)+'" y="188" font-size="10" fill="#0f766e">0² = 0</text>'+
            '<text x="'+(A1(4)-12)+'" y="188" font-size="10" fill="#0f766e">2² = 4</text>'+
            '<text x="60" y="218" font-size="12" fill="#334155">SSE = 4 + 0 + 4 = 8</text>'+
            '</svg>';
        },
        q: "Points {0, 1, 2, 8, 9, 10}, k = 2, split as {0,1,2} and {8,9,10}. What is the SSE?",
        options: ["4", "2", "8", "100"],
        answer: 0,
        why: "Means are 1 and 9, so each side contributes 1 + 0 + 1 = 2 and the total is 4. Option 2 counts one side only; 8 double-counts; 100 is the k = 1 answer (all six points around the single mean 5)."
      },
      {
        title: "It converges — just not always rightly",
        body: "<p><b>Situation:</b> you run k-means twice on the same data and get two different 'converged' answers. Nothing is broken — the loop only promises a <b>local</b> optimum of SSE.</p><ul><li><b>Trap 1, local optimum.</b> Six points in two triangles, k = 2, centres started on the two inner points (3, 4) and (4, 3): it settles on a split that mixes the triangles and stalls at <b>SSE 57.5</b>, while the right split is <b>2.67</b>. Fix: 10 random starts (k-means++) and keep the lowest SSE.</li><li><b>Trap 2, empty cluster.</b> k = 3 on {0, 2, 4, 10, 12, 14} from centres 4, 6, 8 leaves the middle centre with <b>0 points</b>, so its mean is 0/0 — undefined. Fix: re-seed it on the point farthest from any centre.</li><li><b>Still need elbow or silhouette.</b> SSE keeps shrinking with k: <b>174.88 → 10.42 → 7.77 → 5.16 → 3.61</b> for k = 1…5, so k = n would win. Read the elbow (here k = 2) or a scale-free score such as the <b>silhouette</b>.</li></ul><p>Exam: run one iteration from given centres, give the new centres and the SSE, and say why a different initialisation changes the answer.</p>",
        draw: function(){
          var bad = [[[7,8],[3,4],[3,3],[8,8]], [[8,7],[4,3]]];
          var good = [[[3,4],[3,3],[4,3]], [[7,8],[8,7],[8,8]]];
          return '<svg viewBox="0 0 400 240">'+
            '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
            '<text x="14" y="20" font-size="11" fill="#334155">same 6 points, k = 2, two starting pairs, both "converged"</text>'+
            panes(bad, 30) + panes(good, 225) +
            '<text x="30" y="212" font-size="10" fill="#334155">start (3,4) with (4,3) → SSE 57.5</text>'+
            '<text x="225" y="212" font-size="10" fill="#334155">start (3,3) with (8,8) → SSE 2.67</text>'+
            '<text x="30" y="232" font-size="10" fill="#b45309">the wrong split is stable: 0 points switch, SSE never recovers</text>'+
            '</svg>';
        },
        note: function(){ return "Hook: k-means never walks uphill, so a wrong valley is a comfortable place to stop — restart it (10 runs) instead of trusting one run."; },
        q: "Two random starts give two stable k-means partitions with SSE 41 and 27. What is the right response?",
        options: ["Average the two partitions and take the average centre", "Keep the SSE 27 one — both are local optima, so restart several times and keep the lowest SSE", "Raise k until the two partitions agree", "Nothing — k-means is deterministic, so one of the runs must be a bug"],
        answer: 1,
        why: "k-means only guarantees a local optimum, so different starts land in different basins and both look stable. The lower SSE is the better clustering; that is exactly what n_init restarts with k-means++ seeding are for."
      }
    ]
  });
})();
