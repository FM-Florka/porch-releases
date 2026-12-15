(() => {
    // lirik contoh yang bergulir tanpa putus
    const ul = document.getElementById("lirik");
    const teks = [
        "Lampu kota mulai menyala",
        "Kuputar lagu yang sama",
        "Pelan-pelan malam datang",
        "Di teras kita bercerita",
        "Angin membawa nadanya",
        "Tinggallah sebentar lagi",
    ];
    teks.concat(teks, teks).forEach(
        (t) =>
            (ul.appendChild(
                document.createElement("li"),
            ).textContent = t),
    );
    let at = teks.length;
    const scroll = () => {
        [...ul.children].forEach((li, i) =>
            li.classList.toggle("on", i === at),
        );
        ul.style.transform = `translateY(${168 / 2 - 21 - at * 42}px)`;
    };
    scroll();
    if (!prefersReducedMotion())
        setInterval(() => {
            if (document.hidden) return;
            if (at >= teks.length * 2) {
                // lompat balik tanpa terlihat
                const all = [ul, ...ul.children];
                all.forEach((el) => (el.style.transition = "none"));
                at -= teks.length;
                scroll();
                void ul.offsetHeight;
                all.forEach((el) => (el.style.transition = ""));
            }
            at++;
            scroll();
        }, 2200);
})();
