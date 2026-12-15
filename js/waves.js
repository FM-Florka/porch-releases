(() => {
    // gelombang musik di dalam card Mix playlist
    const cv = document.getElementById("waves"),
        cx = cv.getContext("2d");
    // [amplitudo, jumlah gelombang, kecepatan, fase, opasitas, tebal]
    const lines = [
        [62, 1.3, 0.55, 0, 0.85, 3],
        [48, 1.9, -0.4, 1.7, 0.6, 2.4],
        [74, 1, 0.3, 3.1, 0.45, 2],
        [34, 2.6, 0.65, 4.4, 0.4, 1.7],
        [56, 1.6, -0.25, 5.2, 0.3, 1.6],
    ];
    let W = 0,
        H = 0,
        run = 0;
    const draw = (ms) => {
        const t = ms / 1000,
            mid = H / 2,
            k = H / 190;
        cx.clearRect(0, 0, W, H);
        cx.lineCap = "round";
        cx.lineJoin = "round";
        lines.forEach(([amp, n, sp, ph, op, lw], i) => {
            const path = new Path2D();
            for (let x = 0; x <= W + 6; x += 6) {
                const u = x / W,
                    env = Math.sin(Math.PI * Math.min(u, 1)) ** 1.1; // menipis di ujung
                const beat =
                    1 + 0.16 * Math.sin(t * 1.6 + ph + u * 5); // denyut pelan seperti musik
                const y =
                    mid +
                    Math.sin(
                        u * n * Math.PI * 2 + t * sp * 1.4 + ph,
                    ) *
                        amp *
                        k *
                        env *
                        beat;
                x ? path.lineTo(x, y) : path.moveTo(x, y);
            }
            const stroke = (style, width) => {
                cx.strokeStyle = style;
                cx.lineWidth = width;
                cx.stroke(path);
            };
            stroke(`rgba(201,88,127,${op * 0.18})`, lw * 2.8); // pendar
            stroke(`rgba(214,98,139,${op})`, lw); // garis utama
            // beam: kilatan cahaya yang meluncur di sepanjang garis
            const pos =
                    ((t * (0.13 + i * 0.018) + i * 0.29) % 1) *
                        1.6 -
                    0.3,
                len = W * 0.22 + 60;
            const x0 = pos * W - len / 2,
                beam = (a) => {
                    const g = cx.createLinearGradient(
                        x0,
                        0,
                        x0 + len,
                        0,
                    );
                    for (let s = 0; s <= 10; s++)
                        g.addColorStop(
                            s / 10,
                            `rgba(${a[0]},${(a[1] * Math.sin((Math.PI * s) / 10) ** 2).toFixed(3)})`,
                        );
                    return g;
                };
            stroke(beam(["255,130,175", 0.16]), lw * 4.5);
            stroke(beam(["255,150,190", 0.35]), lw * 2.8);
            stroke(beam(["255,232,240", 0.95]), lw);
        });
    };
    const loop = (ms) => {
        draw(ms);
        run = requestAnimationFrame(loop);
    };
    const size = () => {
        const d = Math.min(devicePixelRatio || 1, 2);
        W = cv.clientWidth;
        H = cv.clientHeight;
        cv.width = W * d;
        cv.height = H * d;
        cx.setTransform(d, 0, 0, d, 0, 0);
        draw(performance.now());
    };
    addEventListener("resize", size);
    size();
    new IntersectionObserver(([e]) => {
        // animasi hanya jalan saat terlihat
        cancelAnimationFrame(run);
        run = 0;
        if (e.isIntersecting && !prefersReducedMotion())
            run = requestAnimationFrame(loop);
    }).observe(cv);

    // cara mulai: muncul saat terlihat
    const lg = document.getElementById("langkah");
    if (lg && "IntersectionObserver" in window) {
        lg.classList.add("rv");
        new IntersectionObserver(
            (es, o) =>
                es.forEach((e) => {
                    if (e.isIntersecting) {
                        lg.classList.add("in");
                        o.disconnect();
                    }
                }),
            { threshold: 0.25 },
        ).observe(lg);
    }

    // gelombang jadi bulat & lebar saat kursor mendekat
    {
        const gs = [...lg.querySelectorAll(".gel")],
            gSvg = () => gs.find((v) => v.getClientRects().length);
        const bx = (c) => ({
            a: [
                [c - 150, 120],
                [c - 100, 120],
                [c - 120, 30],
                [c - 70, 30],
                [c + 70, 30],
                [c + 120, 30],
                [c + 100, 120],
                [c + 150, 120],
            ],
            b: [
                [c - 170, 120],
                [c - 170, 60],
                [c - 110, 22],
                [c - 30, 22],
                [c + 30, 22],
                [c + 110, 22],
                [c + 170, 60],
                [c + 170, 120],
            ],
        });
        const bv = (t) => ({
            a: [
                [2, t + 10],
                [2, t + 20],
                [90, t + 20],
                [90, t + 30],
                [90, t + 70],
                [90, t + 80],
                [2, t + 80],
                [2, t + 90],
            ],
            b: [
                [2, t + 4],
                [58, t + 4],
                [95, t + 20],
                [95, t + 42],
                [95, t + 58],
                [95, t + 80],
                [58, t + 96],
                [2, t + 96],
            ],
        });
        const R = [0, 0, 0],
            T = [0, 0, 0];
        let gr = 0;
        const mix = (h, k) =>
            h.a.map((p, i) => [
                p[0] + (h.b[i][0] - p[0]) * k,
                p[1] + (h.b[i][1] - p[1]) * k,
            ]);
        const f = (p) => p[0].toFixed(1) + " " + p[1].toFixed(1);
        const seg = (q) =>
            `C${f(q[1])} ${f(q[2])} ${f(q[3])} L${f(q[4])} C${f(q[5])} ${f(q[6])} ${f(q[7])}`;
        const draw = () => {
            const sv = gSvg();
            if (!sv) return;
            const vert = sv.classList.contains("gel-v");
            const hq = R.map((k, i) =>
                mix(vert ? bv(i * 100) : bx(200 + i * 400), k),
            );
            let m = "";
            hq.forEach((q, i) => {
                const n = hq[i + 1];
                m +=
                    seg(q) +
                    (n
                        ? vert
                            ? "V" + n[0][1]
                            : "H" + n[0][0]
                        : "");
            });
            const a0 = vert ? hq[0][0][1] : hq[0][0][0];
            const orig =
                (vert ? "M2 0 V" : "M0 120 H") +
                a0 +
                m +
                (vert ? "V300" : "H1200"); // jalur beam
            const ext =
                (vert ? "M2 0 V" : "M-3000 120 H") +
                a0 +
                m +
                (vert ? "V300" : "H4200"); // garis & cahaya sampai tepi layar
            const close = vert ? " H0 V0 Z" : " V150 H-3000 Z";
            sv.querySelectorAll("path").forEach((p) =>
                p.setAttribute(
                    "d",
                    p.classList.contains("glow")
                        ? ext + close
                        : p.classList.contains("base")
                          ? ext
                          : orig,
                ),
            );
        };
        const loop = () => {
            let moving = false;
            R.forEach((r, i) => {
                const dl = T[i] - r;
                if (Math.abs(dl) > 0.002) {
                    R[i] = r + dl * 0.14;
                    moving = true;
                } else R[i] = T[i];
            });
            draw();
            gr = moving ? requestAnimationFrame(loop) : 0;
        };
        const kick = () => {
            if (!gr) gr = requestAnimationFrame(loop);
        };
        addEventListener(
            "pointermove",
            (e) => {
                if (e.pointerType === "touch") return;
                const sv = gSvg();
                if (!sv) return;
                const r = sv.getBoundingClientRect(),
                    vert = sv.classList.contains("gel-v"),
                    S = (vert ? r.height : r.width) / 3;
                for (let i = 0; i < 3; i++) {
                    const cx = vert
                        ? r.left + r.width * 0.5
                        : r.left +
                          (r.width * (200 + i * 400)) / 1200;
                    const cy = vert
                        ? r.top + (r.height * (50 + i * 100)) / 300
                        : r.top + r.height * 0.5;
                    T[i] = Math.min(
                        1,
                        Math.max(
                            0,
                            1 -
                                (Math.hypot(
                                    e.clientX - cx,
                                    e.clientY - cy,
                                ) -
                                    0.3 * S) /
                                    (0.5 * S),
                        ),
                    );
                }
                kick();
            },
            { passive: true },
        );
        document.documentElement.addEventListener(
            "mouseleave",
            () => {
                T.fill(0);
                kick();
            },
        );
        addEventListener("resize", draw);
        draw();
    }
})();
