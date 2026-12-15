(() => {
    (async () => {
        const repo = "FM-Florka/porch-releases";
        try {
            const response = await fetch(
                `https://api.github.com/repos/${repo}/releases/latest`,
            );
            if (!response.ok) return;
            const release = await response.json();
            const tag = release.tag_name;
            if (release.draft || release.prerelease || !tag) return;

            const assetBase = `https://github.com/${repo}/releases/download/`;
            const apks = release.assets.filter(
                (asset) =>
                    asset.state === "uploaded" &&
                    /\.apk$/i.test(asset.name) &&
                    asset.browser_download_url?.startsWith(assetBase),
            );
            const apk =
                apks.find(
                    (asset) => asset.name === `porch-${tag}.apk`,
                ) ?? (apks.length === 1 ? apks[0] : null);
            if (!apk) return;

            document
                .querySelectorAll("[data-apk-download]")
                .forEach((link) => {
                    link.href = apk.browser_download_url;
                });
            document.querySelector("[data-apk-version]").textContent =
                tag;
        } catch {
            // Keep the direct APK links when GitHub's API is unavailable.
        }
    })();

    const cards = document.getElementById("cards");
    new IntersectionObserver(
        (es, o) =>
            es.forEach((e) => {
                if (e.isIntersecting) {
                    cards.classList.add("in");
                    o.disconnect();
                }
            }),
        { threshold: 0.15 },
    ).observe(cards);

    // cahaya pindah ke card yang disorot / disentuh
    const items = [...cards.querySelectorAll(".card")];
    const duo = cards.querySelector(".duo");
    const light = (c) => {
        if (matchMedia("(max-width:860px)").matches) {
            if (duo.contains(c)) c = duo;
        } // card gabungan menyala utuh
        else if (c === duo) return;
        items.forEach((x) => x.classList.toggle("lit", x === c));
    };
    items.forEach((c) => {
        c.addEventListener("pointerenter", () => light(c));
        c.addEventListener("click", () => light(c));
        // sumber cahaya ikut kursor dengan jeda halus
        let x = 50,
            to = 50,
            raf = 0;
        const step = () => {
            x += (to - x) * 0.08;
            c.style.setProperty("--mx", x + "%");
            raf =
                Math.abs(to - x) > 0.1
                    ? requestAnimationFrame(step)
                    : 0;
        };
        const aim = (v) => {
            to = v;
            if (!raf) raf = requestAnimationFrame(step);
        };
        c.addEventListener("pointermove", (e) => {
            const r = c.getBoundingClientRect();
            aim(25 + (50 * (e.clientX - r.left)) / r.width);
        });
        c.addEventListener("pointerleave", () => aim(50));
    });

    // search bar: placeholder mengetik sendiri, berhenti saat dipakai
    const q = document.getElementById("q"),
        base = q.placeholder;
    if (!prefersReducedMotion()) {
        const words = ["Cari lagu…", "Cari artis…", "Cari album…"];
        let w = 0,
            n = 0,
            dir = 1;
        const type = () => {
            let wait = dir > 0 ? 90 : 45;
            if (document.activeElement === q || q.value) {
                q.placeholder = base;
                n = 0;
                dir = 1;
                wait = 600;
            } else {
                n += dir;
                q.placeholder = words[w].slice(0, n) || "\u200b";
                if (n >= words[w].length) {
                    dir = -1;
                    wait = 1600;
                } else if (n <= 0) {
                    dir = 1;
                    w = (w + 1) % words.length;
                    wait = 300;
                }
            }
            setTimeout(type, wait);
        };
        setTimeout(type, 1200);
    }

    const yr = document.getElementById("yr");
    if (yr) yr.textContent = new Date().getFullYear();

    const releaseCard = document.querySelector(".kartu");
    if (releaseCard) {
        new ResizeObserver(() => drawPanelShape(releaseCard)).observe(releaseCard);
    }
})();
