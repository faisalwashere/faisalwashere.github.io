(() => {
    const root = document.documentElement;
    const eyes = document.querySelector(".eyes");
    const screen = document.querySelector(".screen");
    const slides = [...document.querySelectorAll(".slides li")];
    const swatchWrap = document.querySelector(".swatches");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;
    let inView = false;
    let timer = null;

    const swatches = slides.map((slide, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.style.setProperty("--c", slide.dataset.swatch);
        b.setAttribute("aria-label", `Show ${slide.dataset.name}`);
        b.title = slide.dataset.name;
        b.addEventListener("click", () => {
            show(i);
            restart();
        });
        swatchWrap.appendChild(b);
        return b;
    });

    function tint() {
        if (inView) {
            const s = slides[current].dataset;
            root.style.setProperty("--bg", s.bg);
            root.style.setProperty("--tree", `color-mix(in srgb, ${s.tree} 45%, transparent)`);
            root.style.setProperty("--tree-far", "transparent");
            root.style.setProperty("--atmo", "0");
        } else {
            root.style.removeProperty("--bg");
            root.style.removeProperty("--tree");
            root.style.removeProperty("--tree-far");
            root.style.removeProperty("--atmo");
        }
    }

    function show(i) {
        current = (i + slides.length) % slides.length;
        slides.forEach((s, j) => {
            const on = j === current;
            s.classList.toggle("on", on);
            s.setAttribute("aria-hidden", on ? "false" : "true");
            swatches[j].setAttribute("aria-current", on ? "true" : "false");
        });
        const next = slides[(current + 1) % slides.length].querySelector("img");
        next.loading = "eager";
        root.style.setProperty("--slide-bg", slides[current].dataset.bg);
        tint();
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    function restart() {
        stop();
        if (inView && !reduced.matches && !document.hidden) {
            timer = setInterval(() => show(current + 1), 5200);
        }
    }

    document.querySelector(".prev").addEventListener("click", () => {
        show(current - 1);
        restart();
    });

    document.querySelector(".next").addEventListener("click", () => {
        show(current + 1);
        restart();
    });

    screen.tabIndex = 0;
    screen.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
            show(current + 1);
            restart();
        } else if (e.key === "ArrowLeft") {
            show(current - 1);
            restart();
        }
    });

    let startX = null;
    screen.addEventListener("touchstart", (e) => {
        startX = e.touches[0].clientX;
    }, { passive: true });
    screen.addEventListener("touchend", (e) => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        startX = null;
        if (Math.abs(dx) > 40) {
            show(current + (dx < 0 ? 1 : -1));
            restart();
        }
    }, { passive: true });

    screen.addEventListener("mouseenter", stop);
    screen.addEventListener("mouseleave", restart);
    screen.addEventListener("focusin", stop);
    screen.addEventListener("focusout", restart);
    document.addEventListener("visibilitychange", restart);
    reduced.addEventListener("change", restart);

    new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        tint();
        restart();
    }, { rootMargin: "-35% 0px -35% 0px" }).observe(eyes);

    show(0);

    const hand = document.querySelector(".handle-hand");
    const faces = [
        ["Permanent Marker", 1],
        ["Monoton", 0.78],
        ["UnifrakturMaguntia", 1.08],
        ["Bungee", 0.82],
        ["Pacifico", 0.9],
        ["Press Start 2P", 0.5],
        ["Abril Fatface", 1],
        ["Rubik Glitch", 0.92],
        ["Rock Salt", 0.72],
        ["Shrikhand", 0.92],
        ["Major Mono Display", 0.8]
    ];
    let face = 0;
    let handTimer = null;
    let handVisible = false;

    function setFace(i) {
        face = i % faces.length;
        hand.style.fontFamily = `"${faces[face][0]}", "Permanent Marker", cursive`;
        hand.style.setProperty("--s", faces[face][1]);
    }

    function handLoop() {
        clearInterval(handTimer);
        handTimer = null;
        if (handVisible && !reduced.matches && !document.hidden) {
            handTimer = setInterval(() => setFace(face + 1), 480);
        } else if (reduced.matches) {
            setFace(0);
        }
    }

    Promise.allSettled(faces.map(([f]) => document.fonts.load(`1em "${f}"`, "faisal"))).then(() => {
        new IntersectionObserver((entries) => {
            handVisible = entries[0].isIntersecting;
            handLoop();
        }).observe(hand);
        document.addEventListener("visibilitychange", handLoop);
        reduced.addEventListener("change", handLoop);
    });
})();
