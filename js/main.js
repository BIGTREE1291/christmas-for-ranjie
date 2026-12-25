/* ══════════════════════════════════════════════════════════════════════
   A Christmas Letter for 然姐
   ─────────────────────────────────────────────────────────────────────
   ✏️ 最常需要改的地方就在下面：
      · WISHES：树上藏着的七个小愿望
      · 英文信里的名字、信件正文、署名：都在 index.html 里（搜索 ✏️）
══════════════════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReduced = () => reducedMotion.matches;
  const pad = (number) => String(number).padStart(2, "0");

  /* ───────────────────────────── 七个小愿望 ───────────────────────────── */
  const WISHES = [
    { title: "好梦", text: "愿你每天都能睡个好觉，醒来时，对新的一天有所期待。" },
    { title: "小确幸", text: "愿你想吃的东西都还冒着热气，想去的地方都有好天气。" },
    { title: "开花", text: "愿你的努力都慢慢开花结果，认真走过的每一步都算数。" },
    { title: "温柔", text: "愿你遇到的人都温柔，也永远有做自己的勇气。" },
    { title: "停靠", text: "愿你在疲惫的时候，总有一处可以安心停靠。" },
    { title: "明亮", text: "愿你眼里有光，心里有糖，笑容永远比烦恼多。" },
    { title: "平安", text: "愿你岁岁平安，身体健康，快乐不止圣诞这一天。" },
  ];

  /* ───────────────────────────── 开场雪花 ───────────────────────────── */
  function initSnow() {
    const container = document.querySelector("[data-snow]");
    if (!container || prefersReduced()) return;

    const snowflakeMask =
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cg fill='none' stroke='black' stroke-width='1.75' stroke-linecap='round'%3E%3Cpath d='M16 2v28M3.9 9l24.2 14M28.1 9 3.9 23'/%3E%3Cpath d='m16 6-3.4-3.4M16 6l3.4-3.4M16 26l-3.4 3.4M16 26l3.4 3.4M8.2 12.7l-4.9-.6M8.2 12.7 4.5 16M23.8 19.3l4.9.6M23.8 19.3l3.7-3.3M23.8 12.7l4.9-.6M23.8 12.7l3.7 3.3M8.2 19.3l-4.9.6M8.2 19.3l3.7 3.3'/%3E%3C/g%3E%3C/svg%3E\")";

    // 固定种子：每次打开时，雪花的落点都温柔地差不多
    let seed = 1225;
    const random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };

    const count = window.innerWidth < 480 ? 11 : window.innerWidth < 960 ? 15 : 19;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement("span");
      flake.className = "snow__flake";
      flake.style.setProperty("--x", `${(random() * 100).toFixed(1)}%`);
      flake.style.setProperty("--s", `${Math.round(8 + random() * 14)}px`);
      flake.style.setProperty("--o", (0.34 + random() * 0.5).toFixed(2));
      flake.style.setProperty("--t", `${(18 + random() * 19).toFixed(1)}s`);
      flake.style.setProperty("--d", `${(-random() * 34).toFixed(1)}s`);
      flake.style.setProperty("--drift", `${((random() - 0.5) * 130).toFixed(0)}px`);
      flake.style.setProperty("--spin", `${Math.round(130 + random() * 260)}deg`);
      flake.style.setProperty("--flake", snowflakeMask);
      fragment.appendChild(flake);
    }

    container.appendChild(fragment);
  }

  /* ───────────────────────────── 滚动显现 ───────────────────────────── */
  function initReveal() {
    const elements = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!elements.length) return;

    if (prefersReduced() || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.08 }
    );

    elements.forEach((element) => observer.observe(element));
  }

  /* ───────────────────────────── 拆信 ───────────────────────────── */
  function initEnvelope() {
    const envelope = document.getElementById("openEnvelope");
    const hero = document.querySelector(".hero");
    const hintText = envelope ? envelope.querySelector(".envelope__hint-text") : null;
    const letter = document.getElementById("letter");
    if (!envelope || !letter) return;

    let opening = false;
    let opened = false;

    const goToLetter = () => {
      letter.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "start" });
    };

    envelope.addEventListener("click", (event) => {
      // 允许用中键 / Ctrl+点击在新标签页打开
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      if (opening) return;
      if (opened) {
        goToLetter();
        return;
      }

      opening = true;
      envelope.classList.add("is-open");
      if (hero) hero.classList.add("is-open");
      if (hintText) hintText.textContent = "信已拆开，正在展开…";

      const delay = prefersReduced() ? 100 : 1880;
      window.setTimeout(() => {
        opening = false;
        opened = true;
        if (hintText) hintText.textContent = "信已拆开 · 再读一遍";
        goToLetter();
      }, delay);
    });
  }

  /* ───────────────────────────── 点亮圣诞树 ───────────────────────────── */
  function initTree() {
    const sheet = document.querySelector(".tree-sheet");
    const stage = document.getElementById("treeStage");
    const ornaments = Array.from(document.querySelectorAll(".ornament"));
    const wishCard = document.getElementById("wishCard");
    const wishContent = document.getElementById("wishContent");
    const wishFinale = document.getElementById("wishFinale");
    const wishLabel = document.getElementById("wishLabel");
    const wishText = document.getElementById("wishText");
    const litCount = document.getElementById("litCount");
    const meter = document.getElementById("treeMeter");
    const dots = Array.from(document.querySelectorAll(".tree-meter__dots i"));
    const resetButton = document.getElementById("resetTree");

    if (!sheet || !stage || !ornaments.length || !wishCard || !wishContent || !wishFinale) return;

    const total = ornaments.length;
    const lit = new Set();
    let complete = false;
    let finaleTimer = 0;

    const initialLabel = "七个小愿望";
    const initialText = "从第一颗小圆球开始吧——轻轻点一下，听听我藏起来的祝福。";

    const setOrnamentLabel = (button, index) => {
      const isLit = button.classList.contains("is-lit");
      button.setAttribute(
        "aria-label",
        isLit
          ? `第 ${index + 1} 颗圣诞球已经点亮，点击重读第 ${index + 1} 个愿望`
          : `点亮第 ${index + 1} 颗圣诞球，查看第 ${index + 1} 个愿望`
      );
    };

    const updateMeter = () => {
      if (litCount) litCount.textContent = String(lit.size);
      if (meter) {
        meter.setAttribute("aria-valuenow", String(lit.size));
        meter.setAttribute("aria-valuetext", `已点亮 ${lit.size} / ${total} 颗圣诞球`);
      }
      dots.forEach((dot, index) => dot.classList.toggle("is-on", index < lit.size));
    };

    const softAnimate = (element, keyframes, options) => {
      if (prefersReduced() || typeof element.animate !== "function") return;
      try {
        element.getAnimations().forEach((animation) => animation.cancel());
        element.animate(keyframes, options);
      } catch (_error) {
        // 动画失败不影响文字切换。
      }
    };

    const showWish = (index) => {
      if (complete) return;
      const wish = WISHES[index];
      if (!wish) return;

      wishContent.hidden = false;
      wishFinale.hidden = true;
      wishCard.classList.remove("is-finale");
      if (wishLabel) wishLabel.textContent = `WISH ${pad(index + 1)} · ${wish.title}`;
      if (wishText) wishText.textContent = wish.text;

      if (wishText) {
        softAnimate(
          wishText,
          [
            { opacity: 0, transform: "translateY(7px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 330, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
      }
      if (wishLabel) {
        softAnimate(wishLabel, [{ opacity: 0 }, { opacity: 1 }], {
          duration: 280,
          easing: "ease-out",
        });
      }
    };

    const colors = ["#f5d38a", "#f3b0a3", "#fdf2d7", "#e7b786", "#c04a58", "#8fb6a0"];

    const celebrate = () => {
      if (prefersReduced()) return;
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < 29; i += 1) {
        const piece = document.createElement("span");
        const isStar = i % 4 === 0;
        const isRing = i % 9 === 0;
        piece.className = `confetti${isStar ? " confetti--star" : ""}${isRing ? " confetti--ring" : ""}`;
        piece.setAttribute("aria-hidden", "true");
        piece.style.setProperty("--dx", `${((Math.random() * 2 - 1) * 170).toFixed(0)}px`);
        piece.style.setProperty("--dy", `${Math.round(135 + Math.random() * 250)}px`);
        piece.style.setProperty("--rot", `${Math.round((Math.random() * 2 - 1) * 360)}deg`);
        piece.style.setProperty("--dur", `${(1500 + Math.random() * 1000).toFixed(0)}ms`);
        piece.style.setProperty("--delay", `${(Math.random() * 180).toFixed(0)}ms`);
        piece.style.setProperty("--c", colors[i % colors.length]);
        piece.style.setProperty("--w", `${isStar ? 10 + Math.round(Math.random() * 5) : 5 + Math.round(Math.random() * 5)}px`);
        piece.style.setProperty("--h", `${isStar ? 12 + Math.round(Math.random() * 5) : 8 + Math.round(Math.random() * 8)}px`);
        piece.style.setProperty("--radius", i % 3 === 0 ? "50%" : "2px");
        piece.addEventListener("animationend", () => piece.remove(), { once: true });
        fragment.appendChild(piece);
      }
      stage.appendChild(fragment);
    };

    const completeTree = () => {
      complete = true;
      ornaments.forEach((button) => {
        button.disabled = true;
      });
      if (resetButton) resetButton.hidden = false;

      finaleTimer = window.setTimeout(
        () => {
          wishContent.hidden = true;
          wishFinale.hidden = false;
          sheet.classList.add("is-complete");
          wishCard.classList.add("is-finale");
          celebrate();
          if (resetButton) resetButton.focus({ preventScroll: true });
        },
        prefersReduced() ? 0 : 430
      );
    };

    ornaments.forEach((button, index) => {
      setOrnamentLabel(button, index);
      button.addEventListener("click", () => {
        if (complete) return;
        const wasLit = lit.has(index);

        if (!wasLit) {
          lit.add(index);
          button.classList.add("is-lit");
          updateMeter();
          setOrnamentLabel(button, index);

          const ball = button.querySelector(".ornament__ball");
          if (ball) {
            softAnimate(
              ball,
              [
                { transform: "scale(1)" },
                { transform: "scale(1.3)" },
                { transform: "scale(1)" },
              ],
              { duration: 480, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
            );
          }
        }

        showWish(index);

        if (lit.size === total) {
          completeTree();
        }
      });
    });

    if (resetButton) {
      resetButton.addEventListener("click", () => {
        window.clearTimeout(finaleTimer);
        complete = false;
        lit.clear();
        stage.querySelectorAll(".confetti").forEach((node) => node.remove());
        sheet.classList.remove("is-complete");
        wishCard.classList.remove("is-finale");
        wishFinale.hidden = true;
        wishContent.hidden = false;
        if (wishLabel) wishLabel.textContent = initialLabel;
        if (wishText) wishText.textContent = initialText;
        ornaments.forEach((button, index) => {
          button.disabled = false;
          button.classList.remove("is-lit");
          setOrnamentLabel(button, index);
        });
        updateMeter();
        resetButton.hidden = true;
        ornaments[0].focus({ preventScroll: true });
      });
    }

    updateMeter();
  }

  initSnow();
  initReveal();
  initEnvelope();
  initTree();
})();
