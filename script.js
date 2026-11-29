// ===== Configura aquí tus datos =====
const CONFIG = {
  itsonId: "265478", // tu ID de ITSON (6 dígitos)
  logo: "Portafolio", // texto del logo en la barra de arriba
  nombre: "martin",
  frases: ["sitios web"],
  descripcion: "Estudiante de desarrollo de software. Aquí están los proyectos que he construido.",
  sobreMi: "Soy un estudiante de desarrollo de software, actualmente tengo 20 años y actualmente estoy explorando nuevas tecnologías para la creación de páginas web.",
  correo: "tucorreo@ejemplo.com",
  github: "https://github.com/tu-usuario",
  linkedin: "",
};

const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const lista = document.getElementById("proyectos-lista");
const estado = document.getElementById("estado");
const filtros = document.getElementById("filtros");

let proyectos = [];

// Permite probar otro ID con la dirección: index.html?id=123456
function obtenerItsonId() {
  const id = new URLSearchParams(window.location.search).get("id");
  return id && /^\d{6}$/.test(id) ? id : CONFIG.itsonId;
}

// Solo se aceptan direcciones http o https
function esUrl(texto) {
  return /^https?:\/\//i.test(texto || "");
}

/* ---------- Datos personales ---------- */

function aplicarConfig() {
  document.querySelectorAll("[data-config]").forEach((elemento) => {
    elemento.textContent = CONFIG[elemento.dataset.config];
  });
  document.title = "Portafolio · " + CONFIG.nombre;
  document.getElementById("anio").textContent = new Date().getFullYear();

  const enlaces = document.getElementById("contacto-enlaces");
  const contactos = [
    ["Escríbeme", CONFIG.correo ? "mailto:" + CONFIG.correo : "", "btn lima"],
    ["GitHub", CONFIG.github, "btn borde"],
    ["LinkedIn", CONFIG.linkedin, "btn borde"],
  ];
  contactos.forEach(([texto, direccion, clase]) => {
    if (!direccion) return;
    const enlace = document.createElement("a");
    enlace.textContent = texto;
    enlace.href = direccion;
    enlace.className = clase;
    enlace.dataset.confeti = "";
    if (esUrl(direccion)) {
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
    }
    enlaces.appendChild(enlace);
  });
}

/* ---------- Menú y efectos ---------- */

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

  // Resalta el enlace de la sección que se está viendo
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      menu.querySelectorAll("a").forEach((enlace) => {
        enlace.classList.toggle("activo", enlace.getAttribute("href") === "#" + entrada.target.id);
      });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section[id]").forEach((seccion) => observador.observe(seccion));
}

// Anima los elementos cuando entran a la pantalla (GSAP + ScrollTrigger)
function revelar(elementos) {
  if (reducirMovimiento || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
  gsap.set(elementos, { opacity: 0, y: 30 });
  ScrollTrigger.batch(elementos, {
    once: true,
    onEnter: (grupo) => gsap.to(grupo, { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 }),
  });
  ScrollTrigger.refresh();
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

// Fondo de red animada (Vanta.js con Three.js)
// estatico = true: se dibuja la red una vez y se detiene (para quien prefiere menos movimiento)
function iniciarFondo(estatico) {
  if (typeof VANTA === "undefined" || typeof THREE === "undefined") {
    console.warn("Vanta no se cargó: revisa tu conexión o que no la bloquee un antivirus o extensión.");
    return;
  }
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
  const escribe = document.getElementById("escribe");
  escribe.textContent = CONFIG.frases[0];

  // Confeti al pulsar cualquier botón con data-confeti
  document.addEventListener("click", (evento) => {
    if (evento.target.closest("[data-confeti]")) lanzarConfeti();
  });

  if (reducirMovimiento) {
    // Con "reducir movimiento" el fondo se ve quieto y no hay más animaciones
    iniciarFondo(true);
    return;
  }

  iniciarFondo(false);

  // Texto que se escribe solo (TypeIt)
  if (typeof TypeIt !== "undefined") {
    escribe.textContent = "";
    new TypeIt("#escribe", { strings: CONFIG.frases, speed: 60, deleteSpeed: 35, lifeLike: true, loop: CONFIG.frases.length > 1 }).go();
  }

  // Cuadritos flotando de fondo (tsParticles)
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

  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    revelar(document.querySelectorAll(
      ".descripcion h1, .descripcion_lenguajes, .descripcion_Personal, .descripcion .botones, .datos, .seccion h2, .sobre > *, .contacto p, .contacto .botones"
    ));
  }
}

// Inclina cada tarjeta según la posición del mouse (GSAP)
function aplicarInclinacion() {
  if (typeof gsap === "undefined" || reducirMovimiento) return;
  lista.querySelectorAll(".tarjeta").forEach((tarjeta) => {
    tarjeta.addEventListener("mousemove", (evento) => {
      const caja = tarjeta.getBoundingClientRect();
      const x = (evento.clientX - caja.left) / caja.width - 0.5;
      const y = (evento.clientY - caja.top) / caja.height - 0.5;
      gsap.to(tarjeta, { rotationY: x * 10, rotationX: -y * 10, transformPerspective: 800, duration: 0.3 });
    });
    tarjeta.addEventListener("mouseleave", () => {
      gsap.to(tarjeta, { rotationX: 0, rotationY: 0, duration: 0.5 });
    });
  });
}

/* ---------- Proyectos (GET /publicProjects/:itsonId) ---------- */

function mostrarEsqueletos() {
  lista.setAttribute("aria-busy", "true");
  lista.replaceChildren();
  for (let i = 0; i < 3; i++) {
    const esqueleto = document.createElement("div");
    esqueleto.className = "esqueleto";
    lista.appendChild(esqueleto);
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
  lista.setAttribute("aria-busy", "false");
}

async function cargarProyectos() {
  estado.hidden = true;
  mostrarEsqueletos();

  try {
    const respuesta = await fetch(API_BASE + "/publicProjects/" + obtenerItsonId());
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
    pintarProyectos(proyectos);
  }
  pintarFiltros();
  actualizarDatos();
}

function crearTarjeta(proyecto) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  // Imagen del proyecto; si falta o no carga, se muestra la inicial del título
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
  lista.setAttribute("aria-busy", "false");
  aplicarInclinacion();
  revelar(lista.querySelectorAll(".tarjeta"));
}

// Tecnologías distintas, sin repetir aunque cambien las mayúsculas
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

function pintarFiltros() {
  filtros.replaceChildren();
  const tecnologias = obtenerTecnologias();

  // Sección "Tecnologías que uso"
  const stack = document.getElementById("stack");
  stack.replaceChildren();
  tecnologias.forEach((tecnologia) => {
    const item = document.createElement("li");
    item.textContent = tecnologia;
    stack.appendChild(item);
  });
  if (tecnologias.length === 0) stack.innerHTML = "<li>Pronto</li>";

  if (tecnologias.length === 0) return;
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

// Cuenta los números de la portada con una pequeña animación
function animarNumero(elemento, total) {
  if (reducirMovimiento || total === 0) {
    elemento.textContent = total;
    return;
  }
  let actual = 0;
  const pasos = setInterval(() => {
    actual++;
    elemento.textContent = actual;
    if (actual >= total) clearInterval(pasos);
  }, 80);
}

function actualizarDatos() {
  animarNumero(document.getElementById("dato-proyectos"), proyectos.length);
  animarNumero(document.getElementById("dato-tecnologias"), obtenerTecnologias().length);
}

/* ---------- Arranque ---------- */

aplicarConfig();
iniciarMenu();
iniciarEfectos();
cargarProyectos();
