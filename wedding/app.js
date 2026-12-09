(function () {
  "use strict";
  var W = window.WEDDING, E = W.event;
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (x, a, b) { a = a || 0; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, x)); };
  var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
  };

  /* ================= content from config ================= */
  $("n1").textContent = W.couple.one.first;
  $("n2").textContent = W.couple.two.first;
  $("evTitle").textContent = E.title;

  var start = new Date(E.date + "T" + E.start + ":00" + E.utcOffset);
  var end = new Date(E.date + "T" + E.end + ":00" + E.utcOffset);
  $("dDate").textContent = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: E.timeZone }).format(start);
  $("dTime").textContent = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: E.timeZone, timeZoneName: "short" }).format(start) + " onwards";
  var localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (localZone && localZone !== E.timeZone) {
    $("dTime").textContent += " (" + new Intl.DateTimeFormat(undefined, { weekday: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(start) + " your time)";
  }
  $("dVenue").textContent = E.venue || "Venue details to follow";
  $("dAddr").textContent = E.address || (E.venue ? "" : "We'll share the venue with you soon");
  if (E.mapsUrl || E.address) {
    $("mapRow").hidden = false;
    $("mapBtn").href = E.mapsUrl || ("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent((E.venue ? E.venue + ", " : "") + E.address));
  }
  if (W.dressCode) { $("dDressRow").hidden = false; $("dDress").textContent = W.dressCode; }

  var title = W.couple.one.first + " & " + W.couple.two.first + " · " + E.title;
  var loc = [E.venue, E.address].filter(Boolean).join(", ");
  var z = function (d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); };
  $("gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + "&text=" + encodeURIComponent(title)
    + "&dates=" + z(start) + "/" + z(end)
    + "&ctz=" + encodeURIComponent(E.timeZone)
    + "&details=" + encodeURIComponent("The wedding of " + W.couple.one.full + " & " + W.couple.two.full + ". Details: " + location.origin + location.pathname)
    + (loc ? "&location=" + encodeURIComponent(loc) : "");

  function tick() {
    var ms = start - Date.now(), box = $("countdown");
    box.textContent = "";
    if (ms <= 0) return;
    [[Math.floor(ms / 864e5), "days"], [Math.floor(ms / 36e5) % 24, "hours"], [Math.floor(ms / 6e4) % 60, "minutes"]].forEach(function (p) {
      var d = document.createElement("div"), b = document.createElement("b"), s = document.createElement("span");
      b.textContent = p[0]; s.textContent = p[1];
      d.appendChild(b); d.appendChild(s); box.appendChild(d);
    });
  }
  tick(); setInterval(tick, 30000);

  /* ================= illustrations ================= */

  function onion(cx, base, w, h) {
    var x0 = cx - w / 2, x1 = cx + w / 2;
    return "M" + x0 + " " + base +
      " C" + (x0 - w * .06) + " " + (base - h * .42) + " " + (cx - w * .42) + " " + (base - h * .7) + " " + (cx - w * .14) + " " + (base - h * .88) +
      " C" + (cx - w * .05) + " " + (base - h * .94) + " " + cx + " " + (base - h * .97) + " " + cx + " " + (base - h) +
      " C" + cx + " " + (base - h * .97) + " " + (cx + w * .05) + " " + (base - h * .94) + " " + (cx + w * .14) + " " + (base - h * .88) +
      " C" + (cx + w * .42) + " " + (base - h * .7) + " " + (x1 + w * .06) + " " + (base - h * .42) + " " + x1 + " " + base + "Z";
  }
  function archWin(x, y, w, h) {
    var r = w / 2;
    return "M" + x + " " + (y + h) + " V" + (y + r * .9) + " Q" + x + " " + y + " " + (x + r) + " " + (y - r * .35) + " Q" + (x + w) + " " + y + " " + (x + w) + " " + (y + r * .9) + " V" + (y + h) + "Z";
  }
  function finial(g, cx, top, s, color) {
    el("path", { d: "M" + cx + " " + top + " V" + (top - 18 * s), stroke: color, "stroke-width": 2 * s }, g);
    el("circle", { cx: cx, cy: top - 6 * s, r: 3.2 * s, fill: color }, g);
    el("circle", { cx: cx, cy: top - 13 * s, r: 2.4 * s, fill: color }, g);
  }

  (function far() {
    var s = $("far");
    el("path", { d: "M0 250 C140 190 260 220 400 200 C560 176 640 236 800 210 C940 186 1060 170 1200 214 V400 H0Z", fill: "#d9a77c", opacity: ".55" }, s);
    var g = el("g", { fill: "#c98d64", opacity: ".55" }, s);
    el("path", { d: "M90 260 V226 H120 V214 H150 V226 H190 V260Z" }, g);
    el("path", { d: onion(135, 214, 30, 26) }, g);
    el("path", { d: "M960 250 V200 H990 V186 H1030 V200 H1070 V250Z" }, g);
    el("path", { d: onion(1010, 186, 40, 34) }, g);
    el("path", { d: "M0 300 C180 250 320 290 480 270 C660 248 780 300 940 280 C1060 266 1130 256 1200 270 V400 H0Z", fill: "#c57f56", opacity: ".55" }, s);
  })();

  (function palace() {
    var s = $("palace");
    var defs = el("defs", {}, s);
    var wg = el("linearGradient", { id: "water", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#c98256" }, wg);
    el("stop", { offset: 1, "stop-color": "#8c4b2e" }, wg);
    var lg = el("radialGradient", { id: "portal", cx: .5, cy: .8, r: .8 }, defs);
    el("stop", { offset: 0, "stop-color": "#ffe1a0" }, lg);
    el("stop", { offset: 1, "stop-color": "#d88a4e" }, lg);
    var mg = el("linearGradient", { id: "fadeM", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": .55 }, mg);
    el("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0 }, mg);
    var mask = el("mask", { id: "refl" }, defs);
    el("rect", { x: -2400, y: 430, width: 6000, height: 130, fill: "url(#fadeM)" }, mask);

    var body = "#9b5737", shade = "#87482c", lit = "#f6c57c";
    var pal = el("g", { id: "pal" }, s);
    var b = el("g", { fill: body }, pal);

    el("rect", { x: 120, y: 398, width: 960, height: 32 }, b);
    el("rect", { x: 100, y: 416, width: 1000, height: 14 }, b);

    [[160, 380], [820, 1040]].forEach(function (r) {
      el("rect", { x: r[0], y: 300, width: r[1] - r[0], height: 100 }, b);
      for (var x = r[0]; x < r[1]; x += 20) el("rect", { x: x + 4, y: 292, width: 12, height: 10 }, b);
    });
    [200, 345, 855, 1000].forEach(function (cx) {
      el("rect", { x: cx - 26, y: 286, width: 52, height: 6 }, b);
      el("rect", { x: cx - 22, y: 262, width: 5, height: 26 }, b);
      el("rect", { x: cx + 17, y: 262, width: 5, height: 26 }, b);
      el("rect", { x: cx - 26, y: 256, width: 52, height: 7 }, b);
      el("path", { d: onion(cx, 257, 44, 38) }, b);
      finial(b, cx, 219, .7, body);
    });
    [150, 1050].forEach(function (cx) {
      el("rect", { x: cx - 13, y: 150, width: 26, height: 250 }, b);
      el("rect", { x: cx - 20, y: 300, width: 40, height: 8 }, b);
      el("rect", { x: cx - 20, y: 226, width: 40, height: 8 }, b);
      el("rect", { x: cx - 18, y: 146, width: 36, height: 7 }, b);
      el("path", { d: onion(cx, 147, 34, 34) }, b);
      finial(b, cx, 113, .7, body);
    });

    el("rect", { x: 380, y: 250, width: 440, height: 150 }, b);
    for (var mx = 380; mx < 820; mx += 22) el("rect", { x: mx + 5, y: 242, width: 12, height: 10 }, b);
    el("rect", { x: 470, y: 212, width: 260, height: 40 }, b);
    el("path", { d: onion(600, 214, 250, 176) }, b);
    finial(b, 600, 38, 1.2, body);
    [425, 775].forEach(function (cx) {
      el("rect", { x: cx - 36, y: 226, width: 72, height: 26 }, b);
      el("path", { d: onion(cx, 228, 76, 66) }, b);
      finial(b, cx, 162, .8, body);
    });

    var ribs = el("g", { fill: "none", stroke: "#b8714a", "stroke-width": 1.2, opacity: .45 }, pal);
    el("path", { d: "M600 44 C560 90 540 160 548 214 M600 44 C640 90 660 160 652 214 M600 44 C590 110 588 170 592 214" }, ribs);
    el("path", { d: "M480 232 H720 M392 268 H808" }, ribs);

    var shadeG = el("g", { fill: shade }, pal);
    el("path", { d: "M540 400 V312 Q540 272 600 262 Q660 272 660 312 V400Z" }, shadeG);
    var lights = el("g", {}, pal);
    el("path", { d: "M552 400 V318 Q552 284 600 276 Q648 284 648 318 V400Z", fill: "url(#portal)", class: "lit" }, lights);
    [[404, 300], [452, 300], [700, 300], [748, 300], [404, 350], [452, 350], [700, 350], [748, 350]].forEach(function (p) {
      el("path", { d: archWin(p[0], p[1], 26, 36), fill: lit, class: "lit", opacity: .9 }, lights);
    });
    [178, 212, 246, 280, 314, 348, 838, 872, 906, 940, 974, 1008].forEach(function (x, i) {
      el("path", { d: archWin(x, 330, 14, 22), fill: lit, class: "lit", opacity: i % 3 ? .75 : .95 }, lights);
      el("path", { d: archWin(x, 366, 14, 22), fill: shade }, lights);
    });
    for (var k = 0; k < 8; k++) el("path", { d: archWin(494 + k * 28, 222, 12, 20), fill: k % 2 ? lit : shade, class: k % 2 ? "lit" : "" }, lights);

    el("rect", { x: -2400, y: 430, width: 6000, height: 400, fill: "url(#water)" }, s);
    var r = el("use", { href: "#pal", transform: "translate(0 860) scale(1 -1)", mask: "url(#refl)", opacity: .7 }, s);
    r.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", "#pal");
    var sh = el("g", { class: "shimmer", stroke: "#ffe3b0", "stroke-width": 2, "stroke-linecap": "round" }, s);
    [[560, 448, 80], [520, 470, 50], [610, 492, 110], [470, 515, 40], [680, 530, 60], [300, 460, 40], [860, 480, 50]].forEach(function (l) {
      el("line", { x1: l[0], y1: l[1], x2: l[0] + l[2], y2: l[1] }, sh);
    });
    var lotus = el("g", { fill: "#6f7d3c", opacity: .8 }, s);
    [[140, 520, 26], [230, 540, 18], [990, 528, 24], [1080, 546, 16]].forEach(function (p) {
      el("ellipse", { cx: p[0], cy: p[1], rx: p[2], ry: p[2] * .28 }, lotus);
    });
    [[148, 512], [996, 520]].forEach(function (p) {
      el("path", { d: "M" + p[0] + " " + p[1] + " c-6 -6 -4 -14 0 -18 c4 4 6 12 0 18z M" + p[0] + " " + p[1] + " c-10 -2 -14 -8 -14 -12 c6 0 12 4 14 12z M" + p[0] + " " + p[1] + " c10 -2 14 -8 14 -12 c-6 0 -12 4 -14 12z", fill: "#e8a98a" }, s);
    });
  })();

  (function birds() {
    var host = $("birds");
    for (var i = 0; i < 5; i++) {
      var b = document.createElement("div");
      b.className = "bird";
      b.style.top = (10 + Math.random() * 70) + "%";
      b.style.animationDuration = (22 + Math.random() * 16) + "s";
      b.style.animationDelay = (-Math.random() * 30) + "s";
      b.style.width = (14 + Math.random() * 10) + "px";
      var s = el("svg", { viewBox: "0 0 24 10" });
      el("path", { d: "M0 6 Q6 0 12 6 Q18 0 24 6", fill: "none", stroke: "#6f3b22", "stroke-width": 1.6, "stroke-linecap": "round" }, s);
      s.querySelector("path");
      b.appendChild(s);
      s.style.animationDelay = (-Math.random()) + "s";
      host.appendChild(b);
    }
  })();

  (function toran() {
    var t = $("toran");
    var defs = el("defs", {}, t);
    [["mgO", "#ffad48", "#c9561a"], ["mgY", "#ffd463", "#d48c18"]].forEach(function (c) {
      var g = el("radialGradient", { id: c[0], cx: ".4", cy: ".35", r: ".75" }, defs);
      el("stop", { offset: "0", "stop-color": c[1] }, g);
      el("stop", { offset: "1", "stop-color": c[2] }, g);
    });
    var bell = el("linearGradient", { id: "brass", x1: 0, x2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#8a5d22" }, bell);
    el("stop", { offset: .45, "stop-color": "#f4dc9c" }, bell);
    el("stop", { offset: 1, "stop-color": "#9b6c2a" }, bell);

    function flower(g, x, y, r, i) {
      var f = i % 2 ? "url(#mgY)" : "url(#mgO)";
      for (var k = 0; k < 9; k++) {
        var a = k / 9 * Math.PI * 2 + i;
        el("circle", { cx: x + Math.cos(a) * r * .62, cy: y + Math.sin(a) * r * .62, r: r * .48, fill: f }, g);
      }
      el("circle", { cx: x, cy: y, r: r * .55, fill: f }, g);
      el("circle", { cx: x, cy: y, r: r * .22, fill: i % 2 ? "#c47a12" : "#a8420f", opacity: .7 }, g);
    }
    function leaf(g, x, y, rot, len) {
      var tr = "translate(" + x + " " + y + ") rotate(" + rot + ")";
      el("path", { d: "M0 0 C7 " + len * .25 + " 7 " + len * .7 + " 0 " + len + " C-7 " + len * .7 + " -7 " + len * .25 + " 0 0Z", fill: "#647236", transform: tr }, g);
      el("path", { d: "M0 2 V" + (len - 3), stroke: "#46521f", "stroke-width": .9, transform: tr }, g);
    }
    var top = el("g", {}, t);
    el("path", { d: "M0 6 H1000", stroke: "#8a5d22", "stroke-width": 2 }, top);
    for (var lx = 8, n = 0; lx < 1000; lx += 26, n++) leaf(top, lx, 6, (n % 2 ? 1 : -1) * 7, 30 + (n % 3) * 4);
    var hooks = [0, 125, 250, 375, 500, 625, 750, 875, 1000];
    for (var h = 0; h < hooks.length - 1; h++) {
      var x0 = hooks[h], x1 = hooks[h + 1], steps = 9;
      for (var i = 0; i <= steps; i++) {
        var u = i / steps, x = x0 + (x1 - x0) * u, y = 12 + 4 * 22 * u * (1 - u);
        flower(top, x, y, 8.5, i + h);
      }
    }
    [125, 250, 375, 625, 750, 875].forEach(function (sx, j) {
      var g = el("g", { class: "strand" }, t);
      g.style.transformOrigin = sx + "px 12px";
      var n = [4, 3, 2, 2, 3, 4][j];
      for (var m = 0; m < n; m++) flower(g, sx, 26 + m * 15, 7, m + j);
      var by = 26 + n * 15;
      el("path", { d: "M" + sx + " " + (by - 6) + " V" + by, stroke: "#8a5d22", "stroke-width": 1.4 }, g);
      el("path", { d: "M" + (sx - 3) + " " + by + " C" + (sx - 4) + " " + (by + 8) + " " + (sx - 9) + " " + (by + 14) + " " + (sx - 10) + " " + (by + 17) + " H" + (sx + 10) + " C" + (sx + 9) + " " + (by + 14) + " " + (sx + 4) + " " + (by + 8) + " " + (sx + 3) + " " + by + "Z", fill: "url(#brass)" }, g);
      el("circle", { cx: sx, cy: by + 19, r: 2.4, fill: "#8a5d22" }, g);
    });
  })();

  (function mandala() {
    var g = $("mandalaG");
    [[8, 22, 70, 18], [16, 80, 140, 20], [24, 150, 205, 15], [32, 215, 255, 10], [48, 262, 292, 6]].forEach(function (r, ri) {
      var ring = el("g", {}, g);
      for (var i = 0; i < r[0]; i++) {
        var a = 360 / r[0] * i, w = r[3];
        el("path", { d: "M0 " + -r[1] + " C" + w + " " + -(r[1] + r[2]) / 2 + " " + w * .6 + " " + (-r[2] + 8) + " 0 " + -r[2] + " C" + -w * .6 + " " + (-r[2] + 8) + " " + -w + " " + -(r[1] + r[2]) / 2 + " 0 " + -r[1] + "Z", transform: "rotate(" + a + ")" }, ring);
        if (ri < 4) el("circle", { cx: 0, cy: -r[2] - 5, r: 1.8, transform: "rotate(" + (a + 180 / r[0]) + ")" }, ring);
        if (ri === 1 || ri === 2) el("path", { d: "M0 " + -(r[1] + 6) + " V" + -(r[2] - 14), transform: "rotate(" + a + ")", opacity: .6 }, ring);
      }
      el("circle", { cx: 0, cy: 0, r: r[2] + 2 }, ring);
    });
    el("circle", { cx: 0, cy: 0, r: 12 }, g);
    el("circle", { cx: 0, cy: 0, r: 4 }, g);
  })();

  var winEl = $("window"), archArt = $("archArt");
  function drawArch() {
    var w = winEl.clientWidth, h = winEl.clientHeight;
    var W2 = w * 1.44, H2 = h * 1.21, ox = w * .22, oy = h * .21;
    archArt.setAttribute("viewBox", "0 0 " + W2 + " " + H2);
    archArt.textContent = "";
    var ry = h * .32, base = oy + ry, bottom = oy + h, cx = ox + w / 2;
    function round(d) {
      return "M" + (ox - d) + " " + bottom + " V" + base + " A" + (w / 2 + d) + " " + (ry + d) + " 0 0 1 " + (ox + w + d) + " " + base + " V" + bottom;
    }
    function pointed(d, lift) {
      var x0 = ox - d, x1 = ox + w + d, tipY = oy - d - lift;
      return "M" + x0 + " " + bottom + " V" + base +
        " C" + x0 + " " + (base - ry * .7) + " " + (cx - w * .3) + " " + (oy - d * .4) + " " + cx + " " + tipY +
        " C" + (cx + w * .3) + " " + (oy - d * .4) + " " + x1 + " " + (base - ry * .7) + " " + x1 + " " + base + " V" + bottom;
    }
    function cusped(d) {
      var pts = [], n = 9, rx = w / 2 + d, rr = ry + d, out = "";
      for (var i = 0; i <= n; i++) {
        var a = Math.PI - Math.PI * i / n;
        pts.push([cx + Math.cos(a) * rx, base - Math.sin(a) * rr]);
      }
      out = "M" + (ox - d) + " " + bottom + " V" + base;
      for (var j = 1; j < pts.length; j++) {
        var p0 = pts[j - 1], p1 = pts[j];
        var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
        var nx = cx - mx, ny = base - my, nl = Math.sqrt(nx * nx + ny * ny) || 1;
        out += " Q" + (mx + nx / nl * 9) + " " + (my + ny / nl * 9) + " " + p1[0] + " " + p1[1];
      }
      return out + " V" + bottom;
    }
    var g = el("g", { fill: "none", "stroke-linecap": "round" }, archArt);
    el("path", { d: cusped(9), stroke: "#c08a2c", "stroke-width": 1.2 }, g);
    el("path", { d: round(20), stroke: "#a95a37", "stroke-width": 1.8 }, g);
    el("path", { d: pointed(32, h * .05), stroke: "#a95a37", "stroke-width": 1 }, g);
    el("path", { d: pointed(44, h * .07), stroke: "#c08a2c", "stroke-width": .9 }, g);
    var fx = ox - 62, fx2 = ox + w + 62, fy = oy - h * .07 - 62;
    el("path", { d: "M" + fx + " " + bottom + " V" + fy + " H" + fx2 + " V" + bottom, stroke: "#a95a37", "stroke-width": 1.2 }, g);
    el("path", { d: "M" + (fx + 8) + " " + bottom + " V" + (fy + 8) + " H" + (fx2 - 8) + " V" + bottom, stroke: "#c08a2c", "stroke-width": .8 }, g);
    [[fx + 34, fy + 40], [fx2 - 34, fy + 40]].forEach(function (p) {
      var rg = el("g", { transform: "translate(" + p[0] + " " + p[1] + ")", stroke: "#a95a37", "stroke-width": 1 }, g);
      el("circle", { r: 14 }, rg); el("circle", { r: 4, fill: "#c08a2c", stroke: "none" }, rg);
      for (var k = 0; k < 8; k++) el("path", { d: "M0 -5 C4 -9 4 -12 0 -14 C-4 -12 -4 -9 0 -5Z", transform: "rotate(" + k * 45 + ")" }, rg);
    });
    var tip = oy - 44 - h * .07;
    var kg = el("g", { stroke: "#a95a37", "stroke-width": 1.3, fill: "#e6cf9f" }, g);
    el("path", { d: "M" + (cx - 12) + " " + (tip - 2) + " C" + (cx - 16) + " " + (tip - 16) + " " + cx + " " + (tip - 20) + " " + cx + " " + (tip - 30) + " C" + cx + " " + (tip - 20) + " " + (cx + 16) + " " + (tip - 16) + " " + (cx + 12) + " " + (tip - 2) + "Z" }, kg);
    el("path", { d: "M" + cx + " " + (tip - 30) + " V" + (tip - 40), fill: "none" }, kg);
    el("circle", { cx: cx, cy: tip - 43, r: 3 }, kg);
  }
  drawArch();

  var palaceSvg = $("palace");
  function fitScenes() {
    var wide = window.innerWidth / window.innerHeight > 1.15;
    palaceSvg.setAttribute("preserveAspectRatio", wide ? "xMidYMax meet" : "xMidYMax slice");
    palaceSvg.style.height = wide ? "56%" : "";
  }
  fitScenes();

  /* lede words */
  var lede = $("lede");
  var words = lede.textContent.trim().split(/\s+/);
  lede.textContent = "";
  words.forEach(function (w, i) {
    var s = document.createElement("span"); s.className = "w"; s.textContent = w;
    lede.appendChild(s);
    if (i < words.length - 1) lede.appendChild(document.createTextNode(" "));
  });
  var wordEls = lede.querySelectorAll(".w");

  /* line-drawing setup */
  function prepDraw(svg) {
    var list = [];
    svg.querySelectorAll("path, circle").forEach(function (p) {
      if (p.closest(".bloom")) return;
      var len = 0;
      try { len = p.getTotalLength(); } catch (_) {}
      if (!len) return;
      p.style.strokeDasharray = len + " " + len;
      p.style.strokeDashoffset = reduce ? 0 : len;
      list.push({ p: p, len: len });
    });
    return list;
  }
  var mandap = $("mandap"), mandapPaths = prepDraw(mandap);
  var lotusArt = $("lotusArt"), lotusPaths = prepDraw(lotusArt);
  if (reduce) mandap.classList.add("done");
  function drawTo(list, p) {
    var n = list.length;
    for (var i = 0; i < n; i++) {
      var local = clamp(p * 1.35 - (i / n) * .35);
      list[i].p.style.strokeDashoffset = (list[i].len * (1 - ease(local))).toFixed(1);
    }
  }

  /* reveal on enter */
  var rvs = document.querySelectorAll(".rv, .flourish, .mask, .numeral");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    rvs.forEach(function (n) { io.observe(n); });
  } else {
    rvs.forEach(function (n) { n.classList.add("in"); });
  }

  /* ================= petals ================= */
  var cv = $("petals"), cx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1);
  function sizeCanvas() {
    cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  var cols = ["#e8902b", "#f0b43c", "#c4602f", "#ecc98e", "#b65b33", "#d9784a"];
  var petals = [];
  for (var i = 0; i < 30; i++) petals.push({ x: Math.random(), y: Math.random(), s: 5 + Math.random() * 8, v: .018 + Math.random() * .03, a: Math.random() * 6.28, r: (Math.random() - .5) * 1.8, c: cols[i % cols.length], sw: 12 + Math.random() * 30, d: .6 + Math.random() * .6 });

  /* ================= scroll engine ================= */
  var hero = $("hero"), frame = $("frame"), doorL = $("doorL"), doorR = $("doorR"), names = $("names"),
      hint = $("hint"), sun = $("sun"), palace = $("palace"), far = $("far"), toran = $("toran"),
      mandala = $("mandala"), prog = $("progress");
  var vh = window.innerHeight, target = 0, cur = reduce ? 1 : 0, mandapCur = 0, lotusCur = 0, last = performance.now();

  function sectionProgress(node, startFrac, span) {
    var r = node.getBoundingClientRect();
    return clamp((vh * startFrac - r.top) / (r.height * span + 1));
  }

  function frameLoop(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    vh = window.innerHeight;
    var sy = window.scrollY || window.pageYOffset;
    var docH = document.documentElement.scrollHeight - vh;
    prog.style.transform = "scaleX(" + (docH > 0 ? sy / docH : 0).toFixed(4) + ")";

    var hr = hero.getBoundingClientRect();
    target = reduce ? 1 : clamp(-hr.top / Math.max(1, hr.height - vh));
    cur += (target - cur) * Math.min(1, dt * 7);
    if (Math.abs(target - cur) < .0005) cur = target;
    var p = cur;
    var heroVisible = hr.bottom > 0;

    if (heroVisible) {
      var open = ease(clamp(p / .42));
      var zoomP = ease(clamp((p - .38) / .47));
      var nameP = ease(clamp((p - .22) / .38));
      doorL.style.transform = "rotateY(" + (-110 * open).toFixed(2) + "deg)";
      doorR.style.transform = "rotateY(" + (110 * open).toFixed(2) + "deg)";
      frame.style.transform = "scale(" + (1 + zoomP * 2.6).toFixed(4) + ")";
      frame.style.opacity = (1 - clamp((p - .66) / .22)).toFixed(3);
      toran.style.transform = "translateX(-50%) translateY(" + (-zoomP * 180).toFixed(1) + "px)";
      toran.style.opacity = (1 - zoomP).toFixed(3);
      hint.style.opacity = (1 - clamp(p / .06)).toFixed(3);
      names.style.opacity = nameP.toFixed(3);
      names.style.transform = "translateY(" + ((1 - nameP) * 40 - zoomP * 24).toFixed(1) + "px) scale(" + (.62 + .38 * zoomP).toFixed(4) + ")";
      sun.style.transform = "translateY(" + (p * 16).toFixed(2) + "vh) scale(" + (1 + p * .15).toFixed(3) + ")";
      palace.style.transform = "translateY(" + (p * -5).toFixed(2) + "vh) scale(" + (1 + zoomP * .05).toFixed(4) + ")";
      far.style.transform = "translateY(" + (p * -1.5).toFixed(2) + "vh)";

      var w = cv.clientWidth, h = cv.clientHeight;
      cx.clearRect(0, 0, w, h);
      if (p > .12 && !reduce) {
        cx.globalAlpha = Math.min(1, (p - .12) / .2) * (1 - clamp((p - .9) / .1));
        for (var k = 0; k < petals.length; k++) {
          var pt = petals[k];
          pt.y += pt.v * dt * 5 * pt.d; if (pt.y > 1.05) { pt.y = -.05; pt.x = Math.random(); }
          pt.a += pt.r * dt;
          var x = pt.x * w + Math.sin(pt.a * 1.3) * pt.sw, y = pt.y * h, s = pt.s * pt.d;
          cx.save(); cx.translate(x, y); cx.rotate(pt.a); cx.scale(1, .45 + .55 * Math.abs(Math.sin(pt.a * 2)));
          cx.fillStyle = pt.c; cx.beginPath();
          cx.moveTo(0, -s); cx.bezierCurveTo(s * .9, -s * .5, s * .6, s * .7, 0, s); cx.bezierCurveTo(-s * .6, s * .7, -s * .9, -s * .5, 0, -s);
          cx.fill(); cx.restore();
        }
        cx.globalAlpha = 1;
      }
    }

    if (!reduce) {
      var lr = lede.getBoundingClientRect();
      if (lr.top < vh && lr.bottom > 0) {
        var lp = clamp((vh * .85 - lr.top) / (lr.height + vh * .3));
        var on = Math.round(lp * wordEls.length);
        for (var wi = 0; wi < wordEls.length; wi++) wordEls[wi].classList.toggle("on", wi < on);
        lotusCur += (clamp((vh * .95 - lotusArt.getBoundingClientRect().top) / (vh * .4)) - lotusCur) * Math.min(1, dt * 6);
        drawTo(lotusPaths, lotusCur);
      }
      var mr = mandap.getBoundingClientRect();
      if (mr.top < vh && mr.bottom > 0) {
        var mt = clamp((vh * .95 - mr.top) / (mr.height + vh * .25));
        mandapCur += (mt - mandapCur) * Math.min(1, dt * 5);
        drawTo(mandapPaths, mandapCur);
        mandap.classList.toggle("done", mandapCur > .82);
      }
      var dr = mandala.parentNode.getBoundingClientRect();
      if (dr.bottom > 0 && dr.top < vh) {
        var mp = (vh - dr.top) / (vh + dr.height);
        mandala.style.transform = "rotate(" + (mp * 120).toFixed(2) + "deg) scale(" + (.85 + mp * .3).toFixed(4) + ")";
      }
    }
    requestAnimationFrame(frameLoop);
  }
  window.addEventListener("resize", function () { sizeCanvas(); drawArch(); fitScenes(); });
  sizeCanvas();
  requestAnimationFrame(frameLoop);

  function openDoors() {
    var y = hero.offsetTop + (hero.offsetHeight - vh) * .6;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }
  winEl.addEventListener("click", openDoors);
  winEl.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDoors(); } });

  /* ================= music ================= */
  var audio = $("audio"), btn = $("music"), wantMusic = store.get("music") !== "off", playing = false, fadeTimer = null;
  audio.volume = 0;
  function fadeTo(v, ms, done) {
    clearInterval(fadeTimer);
    var from = audio.volume, t0 = performance.now();
    fadeTimer = setInterval(function () {
      var k = clamp((performance.now() - t0) / ms);
      audio.volume = clamp(from + (v - from) * k);
      if (k >= 1) { clearInterval(fadeTimer); if (done) done(); }
    }, 40);
  }
  function setUI() {
    btn.classList.toggle("on", playing);
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    btn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  }
  function play() {
    if (playing) return;
    if (audio.preload === "none") { audio.preload = "auto"; audio.load(); }
    var pr = audio.play();
    playing = true; setUI(); btn.classList.remove("ask");
    fadeTo(.55, 2500);
    if (pr && pr.catch) pr.catch(function () { playing = false; setUI(); });
  }
  function pause() {
    if (!playing) return;
    playing = false; setUI();
    fadeTo(0, 600, function () { audio.pause(); });
  }
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (playing) { pause(); wantMusic = false; store.set("music", "off"); }
    else { wantMusic = true; store.set("music", "on"); play(); }
  });
  function firstGesture(e) {
    if (e && e.target && e.target.closest && e.target.closest("#music")) return;
    window.removeEventListener("pointerdown", firstGesture, true);
    window.removeEventListener("keydown", firstGesture, true);
    if (wantMusic) play();
  }
  window.addEventListener("pointerdown", firstGesture, true);
  window.addEventListener("keydown", firstGesture, true);
  setTimeout(function () { if (!playing) btn.classList.add("ask"); }, 2200);
  setTimeout(function () { btn.classList.remove("ask"); }, 9000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && playing) { audio.pause(); }
    else if (!document.hidden && playing) { audio.play().catch(function () {}); }
  });

  /* ================= RSVP ================= */
  var code = (new URLSearchParams(location.search).get("g") || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(code)) code = "";
  var api = W.scriptUrl;
  var maxParty = 6, count = 1, guest = null;

  function setCount(n) {
    count = Math.max(1, Math.min(maxParty, n));
    $("count").textContent = count;
    $("minus").disabled = count <= 1;
    $("plus").disabled = count >= maxParty;
  }
  $("minus").onclick = function () { setCount(count - 1); };
  $("plus").onclick = function () { setCount(count + 1); };
  setCount(1);

  function onAttend() { $("ifYes").hidden = !$("yes").checked; }
  $("yes").onchange = onAttend; $("no").onchange = onAttend;

  function needCode() { $("form").hidden = true; $("needCode").hidden = false; }

  function applyGuest(g) {
    guest = g;
    $("greet").hidden = false;
    $("greet").textContent = "Dear " + g.name + ",";
    maxParty = Math.max(1, Math.min(20, Number(g.party) || 1));
    $("countHint").textContent = maxParty > 1 ? "We've reserved " + maxParty + " seats for you." : "We've reserved a seat for you.";
    setCount(Number(g.count) || maxParty);
    if (g.diet) $("diet").value = g.diet;
    if (g.note) $("note").value = g.note;
    if (g.rsvp === "yes" || g.rsvp === "no") {
      $(g.rsvp).checked = true; onAttend();
      showThanks(g.rsvp === "yes", true);
    }
  }

  if (!api) {
    $("previewNote").hidden = false;
  } else if (!code) {
    needCode();
  } else {
    $("form").hidden = true;
    $("form").parentNode.insertBefore($("status"), $("form"));
    $("status").textContent = "Finding your invitation…";
    fetch(api + "?code=" + encodeURIComponent(code), { credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        $("status").textContent = "";
        if (j && j.ok && j.guest) { $("form").hidden = false; applyGuest(j.guest); }
        else needCode();
      })
      .catch(function () { $("status").className = "status err"; $("status").textContent = "We couldn't load your invitation. Please refresh to try again."; });
  }

  function showThanks(yes, returning) {
    $("form").hidden = true;
    $("thanks").hidden = false;
    $("thanksBig").textContent = yes ? "See you there!" : "You'll be missed";
    $("thanksMsg").textContent = returning
      ? (yes ? "We have you down for " + count + (count > 1 ? " guests" : " guest") + ". Thank you!" : "We've noted that you can't make it. Thank you for letting us know.")
      : (yes ? "Your RSVP for " + count + (count > 1 ? " guests" : " guest") + " is in. Don't forget to add the date to your calendar." : "Thank you for letting us know. We'll be thinking of you.");
  }
  $("edit").onclick = function () { $("thanks").hidden = true; $("form").hidden = false; };

  var errors = {
    "too many": "You've updated your RSVP several times in the last hour. Please try again a little later.",
    "busy": "Lots of replies coming in right now. Please try again in a minute.",
    "unknown invite": "We couldn't find your invitation. Please use the link we sent you."
  };

  $("form").onsubmit = function (e) {
    e.preventDefault();
    var st = $("status"); st.className = "status";
    var att = $("yes").checked ? "yes" : $("no").checked ? "no" : "";
    if (!att) { st.className = "status err"; st.textContent = "Please let us know if you can join."; return; }
    if (!api) { showThanks(att === "yes", false); return; }
    if (!guest) { needCode(); return; }

    var payload = {
      code: code,
      rsvp: att,
      count: att === "yes" ? count : 0,
      diet: att === "yes" ? $("diet").value : "",
      note: $("note").value.trim().slice(0, 500)
    };
    $("submit").disabled = true; st.textContent = "Sending…";
    fetch(api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        $("submit").disabled = false;
        if (!j || !j.ok) throw new Error(errors[j && j.error] || "");
        st.textContent = "";
        showThanks(att === "yes", false);
      })
      .catch(function (er) {
        $("submit").disabled = false;
        st.className = "status err";
        st.textContent = (er && er.message) || "That didn't go through. Please check your connection and try again.";
      });
  };
})();
