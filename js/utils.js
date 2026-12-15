const prefersReducedMotion = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches;

const drawPanelShape = (s) => {
    const w = s.clientWidth,
        h = s.clientHeight,
        t = 22,
        r = 20,
        a = w * 0.27,
        b = w * 0.73,
        c = 24;
    const d =
        `M${r} ${t}H${a - c}C${a - c / 2} ${t} ${a - c / 2} 1 ${a} 1H${b}C${b + c / 2} 1 ${b + c / 2} ${t} ${b + c} ${t}H${w - r}Q${w - 1} ${t} ${w - 1} ${t + r}` +
        `V${h - t - r}Q${w - 1} ${h - t} ${w - r} ${h - t}H${b + c}C${b + c / 2} ${h - t} ${b + c / 2} ${h - 1} ${b} ${h - 1}H${a}C${a - c / 2} ${h - 1} ${a - c / 2} ${h - t} ${a - c} ${h - t}` +
        `H${r}Q1 ${h - t} 1 ${h - t - r}V${t + r}Q1 ${t} ${r} ${t}Z`;
    s.querySelectorAll(".shape path").forEach((p) =>
        p.setAttribute("d", d),
    );
};
