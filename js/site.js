/* ---- SETTINGS: safe to change ---- */
/* To get messages straight to your inbox, make a free form at formspree.io and paste its
   link here, e.g. "https://formspree.io/f/abcdwxyz". While it is empty, the Submit button
   opens the visitor's own email app with the message filled in. */
var FORM_LINK = "";
/* ---------------------------------- */

/* Phone menu */
(function () {
  var bar = document.querySelector(".bar"), burger = document.querySelector(".burger");
  if (!burger) return;
  function set(open) { bar.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); }
  burger.addEventListener("click", function () { set(!bar.classList.contains("open")); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".burger")) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
})();

/* Contact form */
(function () {
  var form = document.querySelector("form");
  if (!form) return;
  var note = form.querySelector(".note"), button = form.querySelector("button");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.website.value) return; /* filled in by spam robots only */
    var name = form.elements.name.value, email = form.elements.email.value, text = form.elements.message.value;
    if (!FORM_LINK) {
      var to = document.querySelector(".email").getAttribute("href");
      location.href = to + "?subject=" + encodeURIComponent("Message from your website" + (name ? ": " + name : "")) +
        "&body=" + encodeURIComponent(text + "\n\n" + name + "\n" + email);
      note.textContent = "Your email app should open with the message ready to send. If it doesn't, please email me at the address above.";
      return;
    }
    button.disabled = true;
    fetch(FORM_LINK, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
      .then(function (r) { if (!r.ok) throw 0; form.reset(); note.textContent = "Thank you! Your message has been sent."; })
      .catch(function () { note.textContent = "Sorry, that didn't send. Please email me at the address above."; })
      .then(function () { button.disabled = false; });
  });
})();

/* The star rolls down the page as you scroll (computers only). The path is worked out from
   the real shapes on the page, so it still fits when you add or remove a project. */
(function () {
  var star = document.querySelector(".star");
  if (!star || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var wide = matchMedia("(min-width: 992px)"), path = null, now = 0, raf = 0, last = 0;
  function box(s) { var r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, top: r.top + scrollY, bottom: r.bottom + scrollY, r: r.width / 2 }; }
  function build() {
    path = null; star.style.transform = "";
    if (!wide.matches) return;
    var r = star.offsetWidth / 2, a1 = box(".a1"), a2 = box(".a2"), s2 = box(".s2"), ring = box(".ring"), pts = [], i;
    var c1 = { y: a1.top, r: a1.r - r }, c2 = { y: a2.bottom, r: a2.r - r }, c3 = { y: s2.top, r: s2.r - r }, c4 = { y: ring.top + ring.r, r: ring.r - 2 - r };
    function arc(c, from, to) { var n = Math.ceil(Math.abs(to - from) / .05); for (i = 0; i <= n; i++) { var a = from + (to - from) * i / n; pts.push([Math.cos(a) * c.r, c.y + Math.sin(a) * c.r]); } }
    /* height where two neighbouring curves meet */
    function meet(a, b) { return (b.y + a.y) / 2 + (a.r * a.r - b.r * b.r) / (2 * (b.y - a.y)); }
    function at(c, y) { return Math.asin(Math.max(-1, Math.min(1, (y - c.y) / c.r))); }
    var m1 = meet(c1, c2), m2 = meet(c3, c4);
    arc(c1, Math.PI, at(c1, m1));                            /* first block: left side, bottom, right */
    arc(c2, at(c2, m1), 0);                                  /* arch: down its right side */
    arc(c3, 0, Math.PI - at(c3, m2));                        /* past the portfolio list, then round the services block */
    arc(c4, -Math.PI - at(c4, m2), -1.5 * Math.PI);          /* into the ring, down the left side to rest */
    var dist = 0, step = 0, D = [0], T = [0];
    for (i = 1; i < pts.length; i++) {
      var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], d = Math.sqrt(dx * dx + dy * dy);
      dist += d; step += Math.max(dy, .45 * d); D.push(dist); T.push(step);
    }
    var end = pts[pts.length - 1], most = document.documentElement.scrollHeight - innerHeight;
    var s0 = Math.max(0, pts[0][1] - innerHeight / 2), s1 = Math.min(most, end[1] - innerHeight / 2);
    path = { pts: pts, D: D, T: T, r: r, end: end, s0: s0, s1: Math.max(s0 + 1, s1) };
    now = goal(); draw();
  }
  function goal() { return Math.max(0, Math.min(1, (scrollY - path.s0) / (path.s1 - path.s0))); }
  function draw() {
    var T = path.T, D = path.D, t = now * T[T.length - 1], lo = 0, hi = T.length - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; }
    var f = (t - T[lo]) / (T[hi] - T[lo] || 1), a = path.pts[lo], b = path.pts[hi];
    var x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, d = D[lo] + (D[hi] - D[lo]) * f;
    star.style.transform = "translate(" + (x - path.end[0]).toFixed(1) + "px," + (y - path.end[1]).toFixed(1) + "px) rotate(" + ((d - D[D.length - 1]) / path.r * 57.2958).toFixed(1) + "deg)";
  }
  function tick(time) {
    raf = 0; if (!path) return;
    var dt = last ? Math.min(.05, (time - last) / 1000) : .016, g = goal(); last = time;
    now += (g - now) * (1 - Math.exp(-dt / .16));
    if (Math.abs(g - now) < .00005) { now = g; last = 0; } else raf = requestAnimationFrame(tick);
    draw();
  }
  function wake() { if (path && !raf) raf = requestAnimationFrame(tick); }
  addEventListener("scroll", wake, { passive: true });
  var wait; function later() { clearTimeout(wait); wait = setTimeout(build, 120); }
  if ("ResizeObserver" in window) new ResizeObserver(later).observe(document.body);
  addEventListener("resize", later); wide.addEventListener("change", later);
  build();
})();
