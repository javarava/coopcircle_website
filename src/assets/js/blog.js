// Blog posts: "Copy link" (hidden in browsers that can't copy), and the section
// being read, highlighted in "In this post".
(() => {
  document.querySelectorAll("[data-copy-link]").forEach((button) => {
    if (!navigator.clipboard) return;
    button.hidden = false;
    const label = button.querySelector("span");
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copyLink);
        label.textContent = "Link copied";
      } catch {
        label.textContent = "Couldn’t copy";
      }
      setTimeout(() => (label.textContent = "Copy link"), 2500);
    });
  });
})();

(() => {
  const links = [...document.querySelectorAll(".post-toc a, .post-toc-small a")];
  const headings = [...document.querySelectorAll(".prose h2[id]")];
  if (!links.length || !headings.length) return;

  // A section starts once its heading is near the top: a little lower than
  // where a click on its link stops, which the CSS decides.
  const px = (el, prop) => parseFloat(getComputedStyle(el)[prop]) || 0;
  const LINE = px(document.documentElement, "scrollPaddingTop") + px(headings[0], "scrollMarginTop") + 24;
  let current;
  let waiting = false;
  function mark() {
    waiting = false;
    const id = headings.filter((h) => h.getBoundingClientRect().top <= LINE).pop()?.id;
    if (id === current) return;
    current = id;
    for (const a of links) {
      if (id && a.hash === `#${id}`) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  }
  function soon() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(mark);
  }
  window.addEventListener("scroll", soon, { passive: true });
  window.addEventListener("resize", soon);
  mark();
})();
