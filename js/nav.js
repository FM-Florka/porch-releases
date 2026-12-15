(() => {
    const nav = document.getElementById("nav");
    const burger = document.getElementById("burger");
    const wrap = document.getElementById("links");
    const ind = wrap.querySelector(".ind");
    const links = [...wrap.querySelectorAll("a.link")];
    const mq = matchMedia("(max-width:760px)");

    // indikator pink berpindah ke menu aktif (shared element)
    const place = (el) => {
        if (mq.matches) {
            // mobile: garis bawah tipis
            ind.style.width = el.offsetWidth + 10 + "px";
            ind.style.height = "14px";
            ind.style.transform = `translate(${el.offsetLeft - 5}px,${el.offsetTop + el.offsetHeight - 15}px)`;
        } else {
            // desktop: pill
            ind.style.width = el.offsetWidth + "px";
            ind.style.height = el.offsetHeight + "px";
            ind.style.transform = `translate(${el.offsetLeft}px,${el.offsetTop}px)`;
        }
    };
    const current = () =>
        links.find((a) => a.classList.contains("active")) ||
        links[0];
    const snap = () => {
        // tanpa animasi (awal / resize)
        ind.style.transition = "none";
        place(current());
        void ind.offsetWidth;
        ind.style.transition = "";
    };
    const setActive = (href) => {
        const el = links.find(
            (a) => a.getAttribute("href") === href,
        );
        if (!el || el === current()) return;
        links.forEach((a) =>
            a.classList.toggle("active", a === el),
        );
        place(el);
        ind.classList.remove("draw");
        void ind.offsetWidth;
        ind.classList.add("draw");
    };

    const measure = () =>
        nav.style.setProperty("--open-h", wrap.offsetHeight + "px");
    const setOpen = (open) => {
        nav.classList.toggle("open", open);
        document.documentElement.style.overflow = open
            ? "hidden"
            : "";
        burger.setAttribute("aria-expanded", open);
        burger.setAttribute(
            "aria-label",
            open ? "Tutup menu" : "Buka menu",
        );
    };

    burger.addEventListener("click", (e) => {
        e.stopPropagation();
        measure();
        snap();
        setOpen(!nav.classList.contains("open"));
    });
    document.addEventListener("click", (e) => {
        if (!nav.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setOpen(false);
    });

    links.forEach((a) =>
        a.addEventListener("click", () => {
            setActive(a.getAttribute("href"));
            if (mq.matches) setTimeout(() => setOpen(false), 380);
        }),
    );

    // scroll-spy: aktif otomatis kalau section-nya ada
    const io = new IntersectionObserver(
        (es) =>
            es.forEach((e) => {
                if (e.isIntersecting) setActive("#" + e.target.id);
            }),
        { rootMargin: "-45% 0px -50% 0px" },
    );
    links.forEach((a) => {
        const t = document.querySelector(a.getAttribute("href"));
        if (t) io.observe(t);
    });

    const init = () => {
        measure();
        snap();
    };
    addEventListener("resize", () => {
        if (!mq.matches) setOpen(false);
        init();
    });
    (document.fonts
        ? document.fonts.ready
        : Promise.resolve()
    ).then(init);
    init();
})();
