const ITSON_ID = "268737";

const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";

const LIBRERIAS = [
  "https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js",
  "https://cdn.jsdelivr.net/npm/typeit@8.8.7/dist/index.umd.js",
  "https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.js",
  "https://cdn.jsdelivr.net/npm/@tsparticles/slim@3.9.1/tsparticles.slim.bundle.min.js",
  "https://cdn.jsdelivr.net/npm/three@0.134.0/build/three.min.js",
];
const VANTA_URL = "https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.net.min.js";
const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const lista = document.getElementById("proyectos-lista");
const estado = document.getElementById("estado");
const filtros = document.getElementById("filtros");

let proyectos = [];

function esUrl(texto) {
  return /^https?:\/\//i.test(texto || "");
}

function cargarScript(direccion) {
  return new Promise((resolver) => {
    const script = document.createElement("script");
    script.src = direccion;
    script.onload = resolver;
    script.onerror = resolver;
    document.head.appendChild(script);
  });
}

async function cargarLibrerias() {
  await Promise.all(LIBRERIAS.map(cargarScript));
  await cargarScript(VANTA_URL);
}

function iniciarMenu() {
  const boton = document.getElementById("nav-boton");
  const menu = document.getElementById("nav-menu");

  boton.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", abierto);
  });
  menu.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", () => {
      menu.classList.remove("abierto");
      boton.setAttribute("aria-expanded", "false");
    });
  });
}

function animarEntrada(elementos) {
  if (reducirMovimiento || typeof gsap === "undefined") return;
  gsap.from(elementos, { opacity: 0, y: 30, duration: 0.6, stagger: 0.1, clearProps: "transform,opacity" });
}

function lanzarConfeti() {
  if (typeof confetti !== "function") return;
  confetti({
    particleCount: 90,
    spread: 70,
    origin: { y: 0.7 },
    colors: ["#a3e635", "#ffffff", "#8b5cf6"],
    disableForReducedMotion: true,
  });
}

function iniciarFondo(estatico) {
  if (typeof VANTA === "undefined" || typeof THREE === "undefined") return;
  try {
    const fondo = VANTA.NET({
      el: "#fondo",
      mouseControls: !estatico,
      touchControls: !estatico,
      gyroControls: false,
      minHeight: 200,
      minWidth: 200,
      scale: 1,
      scaleMobile: 1,
      color: 0x4dff82,
      backgroundColor: 0x23153c,
      backgroundAlpha: 1,
      points: 10,
      maxDistance: 20,
      spacing: 15,
      showDots: true,
    });
    if (estatico) setTimeout(() => cancelAnimationFrame(fondo.req), 500);
  } catch (error) {
    console.warn("No se pudo iniciar el fondo (¿WebGL desactivado?):", error.message);
  }
}

function iniciarEfectos() {
  document.addEventListener("click", (evento) => {
    if (evento.target.closest("[data-confeti]")) lanzarConfeti();
  });

  iniciarFondo(reducirMovimiento);
  if (reducirMovimiento) return;

  animarEntrada(document.querySelectorAll(".descripcion__contenido > *"));

  if (typeof TypeIt !== "undefined") {
    const escribe = document.getElementById("escribe");
    const frase = escribe.textContent;
    escribe.textContent = "";
    new TypeIt("#escribe", { strings: frase, speed: 60 }).go();
  }

  if (typeof tsParticles !== "undefined") {
    tsParticles.load({
      id: "particulas",
      options: {
        fpsLimit: 60,
        detectRetina: true,
        particles: {
          number: { value: 45, density: { enable: true } },
          color: { value: ["#a3e635", "#8b5cf6", "#ffffff"] },
          shape: { type: "square" },
          opacity: { value: { min: 0.15, max: 0.5 } },
          size: { value: { min: 2, max: 5 } },
          move: { enable: true, speed: 0.6, direction: "top", outModes: { default: "out" } },
        },
        interactivity: {
          events: { onHover: { enable: true, mode: "repulse" } },
          modes: { repulse: { distance: 90 } },
        },
      },
    });
  }
}

function mostrarEstado(texto, conReintento) {
  estado.textContent = texto;
  if (conReintento) {
    const boton = document.createElement("button");
    boton.textContent = "Reintentar";
    boton.addEventListener("click", cargarProyectos);
    estado.appendChild(boton);
  }
  estado.hidden = false;
  lista.replaceChildren();
}

async function cargarProyectos() {
  mostrarEstado("Cargando proyectos…", false);

  try {
    const respuesta = await fetch(API_BASE + "/publicProjects/" + ITSON_ID);
    if (respuesta.status === 404) {
      proyectos = [];
    } else if (!respuesta.ok) {
      throw new Error("Código " + respuesta.status);
    } else {
      const datos = await respuesta.json();
      proyectos = Array.isArray(datos) ? datos : (datos && datos.projects) || [];
    }
  } catch (error) {
    mostrarEstado("No se pudieron cargar los proyectos. ", true);
    return;
  }

  if (proyectos.length === 0) {
    mostrarEstado("Todavía no hay proyectos para mostrar.", false);
  } else {
    estado.hidden = true;
    pintarProyectos(proyectos);
  }
  pintarTecnologias();
  document.getElementById("dato-proyectos").textContent = proyectos.length;
  document.getElementById("dato-tecnologias").textContent = obtenerTecnologias().length;
}

function crearTarjeta(proyecto) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  const imagen = (proyecto.images || []).filter(esUrl)[0];
  const inicial = document.createElement("div");
  inicial.className = "tarjeta__imagen";
  inicial.textContent = (proyecto.title || "?").charAt(0).toUpperCase();
  if (imagen) {
    const foto = document.createElement("img");
    foto.className = "tarjeta__imagen";
    foto.src = imagen;
    foto.alt = "Imagen de " + proyecto.title;
    foto.loading = "lazy";
    foto.addEventListener("error", () => foto.replaceWith(inicial));
    tarjeta.appendChild(foto);
  } else {
    tarjeta.appendChild(inicial);
  }

  const cuerpo = document.createElement("div");
  cuerpo.className = "tarjeta__cuerpo";

  const titulo = document.createElement("h3");
  titulo.textContent = proyecto.title;
  const descripcion = document.createElement("p");
  descripcion.textContent = proyecto.description;
  cuerpo.append(titulo, descripcion);

  const etiquetas = document.createElement("ul");
  etiquetas.className = "chips";
  (proyecto.technologies || []).forEach((tecnologia) => {
    const item = document.createElement("li");
    item.textContent = tecnologia;
    etiquetas.appendChild(item);
  });
  cuerpo.appendChild(etiquetas);

  if (esUrl(proyecto.repository)) {
    const enlace = document.createElement("a");
    enlace.href = proyecto.repository;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = "Ver repositorio ↗";
    cuerpo.appendChild(enlace);
  }

  tarjeta.appendChild(cuerpo);
  return tarjeta;
}

function pintarProyectos(mostrar) {
  lista.replaceChildren();
  mostrar.forEach((proyecto) => lista.appendChild(crearTarjeta(proyecto)));
  animarEntrada(lista.children);
}

function obtenerTecnologias() {
  const encontradas = {};
  proyectos.forEach((proyecto) => {
    (proyecto.technologies || []).forEach((tecnologia) => {
      const clave = tecnologia.toLowerCase();
      if (!encontradas[clave]) encontradas[clave] = tecnologia;
    });
  });
  return Object.values(encontradas);
}

function pintarTecnologias() {
  const stack = document.getElementById("stack");
  const tecnologias = obtenerTecnologias();
  stack.replaceChildren();
  filtros.replaceChildren();

  if (tecnologias.length === 0) {
    const item = document.createElement("li");
    item.textContent = "Pronto";
    stack.appendChild(item);
    return;
  }

  tecnologias.forEach((tecnologia) => {
    const item = document.createElement("li");
    item.textContent = tecnologia;
    stack.appendChild(item);
  });

  ["Todos", ...tecnologias].forEach((tecnologia, indice) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = tecnologia;
    boton.setAttribute("aria-pressed", indice === 0);
    boton.addEventListener("click", () => {
      filtros.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === boton));
      const filtrados = indice === 0
        ? proyectos
        : proyectos.filter((p) => (p.technologies || []).some((t) => t.toLowerCase() === tecnologia.toLowerCase()));
      pintarProyectos(filtrados);
    });
    filtros.appendChild(boton);
  });
}

document.getElementById("anio").textContent = new Date().getFullYear();
iniciarMenu();
cargarProyectos();
cargarLibrerias().then(iniciarEfectos);
