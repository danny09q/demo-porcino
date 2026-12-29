const WHATSAPP = "527121054596";
const wa = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
const $ = (s) => document.querySelector(s);
const crea = (etiqueta, texto) => {
  const e = document.createElement(etiqueta);
  if (texto) e.textContent = texto;
  return e;
};
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const cifra = (el, v) => { el.dataset.valor = v; if (el.update) el.update(v); else el.textContent = v; };

/* Sementales: solo lo que el Centro ha publicado */
const SEMENTALES = [
  { nombre: "Dante", linea: "materna", raza: "Landrace Danés", dato: "Línea materna. Se colecta martes y sábado." },
  { nombre: "Pitzotl", linea: "materna", raza: "Landrace", dato: "Línea materna. Sus hijos ya trabajan como sementales en la región." },
  { nombre: "Fantasma", linea: "paterna", raza: "Pietrain Belga", dato: "Línea paterna, para lechón con más carne magra." },
  { nombre: "Yorkshire", linea: "materna", raza: "Yorkshire", dato: "Línea materna, buena para camadas y crianza." },
  { nombre: "Pietrain Alemán", linea: "paterna", raza: "Pietrain", dato: "Línea paterna, para abasto." },
  { nombre: "Tornado", linea: "", raza: "Nuevo en el Centro", dato: "Recién entrenado. Pregunta su raza y disponibilidad." },
];

for (const s of SEMENTALES) {
  const li = crea("li");
  li.dataset.linea = s.linea;
  const cabeza = crea("div");
  cabeza.append(crea("h3", s.nombre), crea("span", s.raza));
  const boton = crea("a", "Pedir");
  boton.className = "boton boton-claro boton-chico";
  boton.href = "#pedido";
  boton.setAttribute("aria-label", `Pedir dosis de ${s.nombre}`);
  boton.addEventListener("click", () => { $("#semental").value = s.nombre; });
  li.append(cabeza, crea("p", s.dato), boton);
  $("#lista-sementales").append(li);
  const op = crea("option", s.nombre === s.raza ? s.nombre : `${s.nombre} (${s.raza})`);
  op.value = s.nombre;
  $("#semental").append(op);
}
const nose = crea("option", "Recomiéndenme uno");
nose.value = "el que me recomienden";
$("#semental").append(nose);

const lista = $("#lista-sementales");
const filas = [...lista.children];
for (const b of document.querySelectorAll("[data-filtro]")) {
  b.addEventListener("click", () => {
    for (const o of document.querySelectorAll("[data-filtro]")) o.setAttribute("aria-pressed", String(o === b));
    for (const li of filas) {
      if (!b.dataset.filtro || li.dataset.linea === b.dataset.filtro) lista.append(li);
      else li.remove();
    }
    setTimeout(() => window.ScrollTrigger?.refresh(), 300);
  });
}

/* Pedido */
const forma = $("#forma");
forma.addEventListener("change", () => {
  const envio = forma.elements.entrega.value === "envio";
  $("#caja-cp").hidden = !envio;
  $("#cp").required = envio;
});
forma.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const n = Number($("#dosis").value);
  const semental = $("#semental").value;
  const entrega = forma.elements.entrega.value === "envio"
    ? `Envío por paquetería al código postal ${$("#cp").value}.`
    : "Recojo en granja.";
  const texto = `Hola, quiero ${n} dosis de ${semental}. ${entrega} ¿Está disponible?`;
  window.open(wa(texto), "_blank", "noopener");
});

/* Fecha de parto */
const dia = (base, n) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + n);
const larga = (f) => f.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
const corta = (f) => f.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
const dosCifras = (n) => String(n).padStart(2, "0");

function calcula() {
  const v = $("#fecha").value;
  if (!v) {
    $("#parto-fecha").textContent = "Elige una fecha.";
    $("#faltan-caja").hidden = true;
    $("#hitos").replaceChildren();
    $("#avance").style.transform = "scaleX(0)";
    $("#compartir").removeAttribute("href");
    return;
  }
  const [a, m, d] = v.split("-").map(Number);
  const base = new Date(a, m - 1, d);
  const parto = dia(base, 114);
  $("#parto-fecha").textContent = `Parto: ${larga(parto)} de ${parto.getFullYear()}`;
  const hitos = [
    ["Revisa si repite celo", dia(base, 21)],
    ["Pásala a maternidad", dia(base, 107)],
    ["Parto esperado", parto],
    ["Destete a 28 días", dia(parto, 28)],
  ];
  $("#hitos").replaceChildren(...hitos.map(([nombre, fecha]) => {
    const li = crea("li");
    li.append(crea("strong", nombre), crea("span", corta(fecha)));
    return li;
  }));
  const hoy = new Date();
  const van = Math.round((new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - base) / 864e5);
  $("#avance").style.transform = `scaleX(${Math.min(Math.max(van / 114, 0), 1)})`;
  $("#faltan-caja").hidden = van < 0 || van >= 114;
  cifra($("#faltan"), Math.max(114 - van, 0));
  $("#compartir").href = `https://wa.me/?text=${encodeURIComponent(
    `Cerda inseminada el ${corta(base)}\n` + hitos.map(([n, f]) => `${n}: ${corta(f)}`).join("\n")
  )}`;
}
const hoy = new Date();
$("#fecha").value = `${hoy.getFullYear()}-${dosCifras(hoy.getMonth() + 1)}-${dosCifras(hoy.getDate())}`;
$("#fecha").addEventListener("input", () => {
  if (document.startViewTransition && !quieto) document.startViewTransition(calcula);
  else calcula();
});
calcula();

/* Visor: ilustración de movilidad */
const lienzo = $("#visor");
const g = lienzo.getContext("2d");
const TOTAL = 60;
let movilidad = 90, lado = 0, visible = false, cuadro = 0, antes = 0;
const azar = (a, b) => a + Math.random() * (b - a);
const celulas = Array.from({ length: TOTAL }, (_, i) => ({
  x: Math.random(), y: Math.random(),
  giro: azar(0, 6.28), paso: azar(0.055, 0.1), fase: azar(0, 6.28),
  orden: (i * 37) % TOTAL, // reparte las quietas por todo el campo
}));

function pinta(t, dt) {
  g.clearRect(0, 0, lado, lado);
  const vivas = Math.round(TOTAL * movilidad / 100);
  const largo = lado * 0.055;
  g.strokeStyle = g.fillStyle = "#3d3517";
  g.lineCap = "round";
  for (const c of celulas) {
    const viva = c.orden < vivas;
    if (viva) {
      c.giro += azar(-1.6, 1.6) * dt;
      c.x = (c.x + Math.cos(c.giro) * c.paso * dt + 1) % 1;
      c.y = (c.y + Math.sin(c.giro) * c.paso * dt + 1) % 1;
    }
    const x = c.x * lado, y = c.y * lado;
    const cos = Math.cos(c.giro), sin = Math.sin(c.giro);
    g.globalAlpha = viva ? 0.9 : 0.45;
    g.lineWidth = Math.max(1, lado * 0.0026);
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 1; k <= 9; k++) {
      const u = k / 9;
      const onda = Math.sin(u * 7 - (viva ? t * 14 : 0) + c.fase) * largo * 0.14 * u;
      g.lineTo(x - cos * largo * u - sin * onda, y - sin * largo * u + cos * onda);
    }
    g.stroke();
    g.beginPath();
    g.ellipse(x, y, lado * 0.0095, lado * 0.0062, c.giro, 0, 6.29);
    g.fill();
  }
  g.globalAlpha = 1;
}
function ciclo(ms) {
  const dt = Math.min((ms - antes) / 1000, 0.05);
  antes = ms;
  pinta(ms / 1000, dt);
  cuadro = requestAnimationFrame(ciclo);
}
function arranca() {
  cancelAnimationFrame(cuadro);
  cuadro = 0;
  if (visible && !quieto && !document.hidden) {
    antes = performance.now();
    cuadro = requestAnimationFrame(ciclo);
  }
}
function mide() {
  lado = lienzo.clientWidth;
  const r = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = lienzo.height = Math.round(lado * r);
  g.setTransform(r, 0, 0, r, 0, 0);
  pinta(0, 0);
}
new ResizeObserver(mide).observe(lienzo);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; arranca(); }).observe(lienzo);
document.addEventListener("visibilitychange", arranca);

for (const b of document.querySelectorAll("[data-movilidad]")) {
  b.addEventListener("click", () => {
    movilidad = Number(b.dataset.movilidad);
    for (const o of document.querySelectorAll("[data-movilidad]")) o.setAttribute("aria-pressed", String(o === b));
    cifra($("#cifra"), movilidad);
    if (quieto) pinta(0, 0);
  });
}

/* Aparición al bajar */
const ojo = new IntersectionObserver((entradas) => {
  for (const e of entradas) {
    if (e.isIntersecting) { e.target.classList.add("visto"); ojo.unobserve(e.target); }
  }
}, { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".aparece").forEach((s) => ojo.observe(s));
document.documentElement.classList.add("js");
