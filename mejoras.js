// Todo es opcional: si una librería no carga, la página sigue funcionando.
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const CDN = "https://cdn.jsdelivr.net/npm/";
const intenta = (nombre, fn) => fn().catch((e) => console.warn(`${nombre} no cargó`, e));

/* GSAP: título, profundidad, enfoque del microscopio y camino de pasos */
if (window.SplitText && window.ScrollTrigger && !quieto) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  document.documentElement.classList.add("con-gsap");

  document.fonts.ready.then(() => {
    SplitText.create(".portada h1", {
      type: "lines", mask: "lines", linesClass: "renglon", autoSplit: true,
      onSplit: (s) => {
        gsap.set(".portada h1", { visibility: "visible" });
        return gsap.from(s.lines, { yPercent: 115, duration: 0.9, stagger: 0.09, ease: "power3.out" });
      },
    });
  });

  gsap.fromTo(".portada img", { scale: 1.14, yPercent: 0 }, {
    scale: 1.04, yPercent: 10, ease: "none",
    scrollTrigger: { trigger: ".portada", start: "top top", end: "bottom top", scrub: true },
  });

  const enfoque = { trigger: ".visor", start: "top 95%", end: "center 70%", scrub: 0.4 };
  gsap.fromTo(".visor", { scale: 0.74 }, { scale: 1, ease: "none", scrollTrigger: enfoque });
  gsap.fromTo(".visor canvas", { filter: "blur(9px)" }, { filter: "blur(0px)", ease: "none", scrollTrigger: enfoque });

  gsap.fromTo(".riel b", { scaleY: 0 }, {
    scaleY: 1, ease: "none",
    scrollTrigger: { trigger: ".camino", start: "top 75%", end: "bottom 55%", scrub: true },
  });
}

/* NumberFlow: cifras que ruedan */
intenta("NumberFlow", async () => {
  await import(CDN + "number-flow@0.6.2/+esm");
  for (const el of document.querySelectorAll("number-flow")) el.update(Number(el.dataset.valor));
});

/* auto-animate: la lista se acomoda al filtrar */
intenta("auto-animate", async () => {
  const { default: autoAnimate } = await import(CDN + "@formkit/auto-animate@0.11.0/+esm");
  autoAnimate(document.querySelector("#lista-sementales"), { duration: 260 });
});

/* PhotoSwipe: galería con zoom */
intenta("PhotoSwipe", async () => {
  const { default: Lightbox } = await import(CDN + "photoswipe@5.4.4/dist/photoswipe-lightbox.esm.min.js");
  const galeria = new Lightbox({
    gallery: "#galeria", children: "a",
    pswpModule: () => import(CDN + "photoswipe@5.4.4/dist/photoswipe.esm.min.js"),
  });
  galeria.addFilter("domItemData", (datos, enlace) => {
    const img = enlace.querySelector("img");
    datos.width = 1600;
    datos.height = img.naturalWidth ? Math.round(1600 * img.naturalHeight / img.naturalWidth) : 1067;
    datos.msrc = img.currentSrc;
    datos.thumbCropped = true;
    return datos;
  });
  galeria.init();
});
