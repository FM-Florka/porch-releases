(() => {
    // slider keamanan + bentuk card (tonjolan atas & bawah)
    const sl = document.getElementById("slider"),
        prev = document.getElementById("prev"),
        next = document.getElementById("next");
    // bungkus isi agar bisa diskalakan tanpa menggeser titik snap
    // loop tanpa ujung: 3 set slide (klon - asli - klon), lompat diam-diam ke set tengah
    const origin = [...sl.querySelectorAll(".slide")],
        n = origin.length;
    const clones = () =>
        origin.map((o) => {
            const c = o.cloneNode(true);
            c.setAttribute("aria-hidden", "true");
            return c;
        });
    sl.prepend(...clones());
    sl.append(...clones());
    const slides = [...sl.querySelectorAll(".slide")];
    slides.forEach((s) => {
        const p = document.createElement("div");
        p.className = "pane";
        p.append(...s.childNodes);
        s.append(p);
    });
    // yang sedang giliran membesar, yang lain mengecil, mengikuti geseran
    const zoom = () => {
        const step = slides[0].offsetWidth + 18;
        slides.forEach((s, i) => {
            const d = Math.min(
                    Math.abs(sl.scrollLeft - i * step) / step,
                    1,
                ),
                e = d * d * (3 - 2 * d);
            s.firstChild.style.transform = `scale(${1 - 0.14 * e})`;
            s.firstChild.style.opacity = 1 - 0.5 * e;
        });
    };
    sl.addEventListener("scroll", zoom, { passive: true });
    addEventListener("resize", zoom);
    zoom();
    const ro = new ResizeObserver((es) =>
        es.forEach((e) => drawPanelShape(e.target)),
    );
    sl.querySelectorAll(".slide").forEach((s) => ro.observe(s));
    const stepW = () => slides[0].offsetWidth + 18;
    const jump = (x) => {
        // pindah posisi tanpa animasi & tanpa snap
        sl.style.scrollSnapType = "none";
        sl.style.scrollBehavior = "auto";
        sl.scrollLeft = x;
        void sl.offsetWidth;
        sl.style.scrollSnapType = "";
        sl.style.scrollBehavior = "";
    };
    const state = () => {};
    let fix = 0;
    const wrapAround = () => {
        const w = stepW(),
            i = Math.round(sl.scrollLeft / w);
        if (i < n) jump(sl.scrollLeft + n * w);
        else if (i >= 2 * n) jump(sl.scrollLeft - n * w);
    };
    sl.addEventListener(
        "scroll",
        () => {
            clearTimeout(fix);
            fix = setTimeout(wrapAround, 120);
        },
        { passive: true },
    );
    addEventListener("resize", () =>
        jump(
            (Math.round(sl.scrollLeft / stepW()) % n) * stepW() +
                n * stepW(),
        ),
    );
    jump(n * stepW());
    const go = (d) =>
        sl.scrollBy({
            left: d * (sl.firstElementChild.offsetWidth + 18),
            behavior: "smooth",
        });
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    sl.addEventListener("scroll", state, { passive: true });
    addEventListener("resize", state);
    state();
})();
