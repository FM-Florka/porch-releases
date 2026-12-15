(() => {
    // FAQ: tertutup = kartu biasa, terbuka = chat bubble (ekor tumbuh mengikuti tinggi jawaban)
    {
        const list = document.getElementById("faqlist");
        if (list) {
            const qs = [...list.querySelectorAll(".qa")];
            const TAIL = 18;
            const draw = (it, w, h, t) => {
                if (!w || !h) return;
                const tp = Math.max(
                        0,
                        Math.min(1, (t - 0.25) / 0.75),
                    ),
                    th = TAIL * tp * (2 - tp); // ekor muncul belakangan, halus
                const bb = h - th,
                    r = Math.min(22 + 6 * t, bb / 2);
                const x1 = 36,
                    x2 = 86,
                    xc = 58; // pangkal & ujung ekor (kiri bawah)
                const d = `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${bb - r}A${r} ${r} 0 0 1 ${w - r} ${bb}H${x2}Q${xc} ${bb} ${x1} ${bb + th}V${bb}H${r}A${r} ${r} 0 0 1 0 ${bb - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
                it.querySelector(".shape path").setAttribute(
                    "d",
                    d,
                );
            };
            const upd = (it) => {
                const a = it.querySelector(".a"),
                    full = a.firstElementChild.scrollHeight;
                const t = full
                    ? Math.max(
                          0,
                          Math.min(1, a.offsetHeight / full),
                      )
                    : 0;
                draw(it, it.offsetWidth, it.offsetHeight, t);
            };
            const fro = new ResizeObserver((es) =>
                es.forEach((e) => upd(e.target)),
            );
            qs.forEach((it) => fro.observe(it));
            qs.forEach((it) =>
                it
                    .querySelector(".q")
                    .addEventListener("click", () => {
                        const open = !it.classList.contains("open");
                        qs.forEach((o) => {
                            const on = o === it && open;
                            o.classList.toggle("open", on);
                            o.querySelector(".q").setAttribute(
                                "aria-expanded",
                                on,
                            );
                        });
                    }),
            );
        }
    }
})();
