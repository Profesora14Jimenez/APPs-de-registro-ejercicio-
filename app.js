// ===== Mi Registro de Ejercicio =====
// Datos guardados localmente en el navegador (localStorage).

// Tipos de ejercicio con su valor MET (intensidad metabólica).
// Calorías = MET × peso(kg) × horas.  Carbohidratos ≈ % de esas calorías / 4 kcal por gramo.
const EJERCICIOS = [
  { nombre: "Caminar",              met: 3.5, carbPct: 0.50 },
  { nombre: "Caminata rápida",      met: 5.0, carbPct: 0.55 },
  { nombre: "Correr",               met: 9.8, carbPct: 0.65 },
  { nombre: "Ciclismo",             met: 7.5, carbPct: 0.60 },
  { nombre: "Natación",             met: 8.0, carbPct: 0.60 },
  { nombre: "Yoga",                 met: 2.5, carbPct: 0.40 },
  { nombre: "Pesas / fuerza",       met: 5.0, carbPct: 0.55 },
  { nombre: "Baile",                met: 6.0, carbPct: 0.60 },
  { nombre: "Fútbol",               met: 7.0, carbPct: 0.62 },
  { nombre: "Baloncesto",           met: 6.5, carbPct: 0.62 },
  { nombre: "Senderismo",           met: 6.0, carbPct: 0.55 },
  { nombre: "Saltar la cuerda",     met: 11.0, carbPct: 0.68 },
  { nombre: "Elíptica",             met: 5.0, carbPct: 0.55 },
  { nombre: "Aeróbicos",            met: 6.5, carbPct: 0.60 },
  { nombre: "Otro",                 met: 4.0, carbPct: 0.50 },
];

const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio",
  "agosto","septiembre","octubre","noviembre","diciembre"];

// ---- Estado ----
let registros = cargarRegistros();      // { "2026-07-20": [ {tipo, minutos, cal, carb} ] }
let mesActual;                          // Date apuntando al primer día del mes visible
let diaSeleccionado = null;             // "YYYY-MM-DD"

// ---- Utilidades ----
function cargarRegistros() {
  try {
    return JSON.parse(localStorage.getItem("registrosEjercicio")) || {};
  } catch (e) {
    return {};
  }
}
function guardarRegistros() {
  localStorage.setItem("registrosEjercicio", JSON.stringify(registros));
}
function getPeso() {
  const p = parseFloat(document.getElementById("peso").value);
  return (p && p > 0) ? p : 70; // valor por defecto si no se indica
}
function fechaLocalISO(d) {
  // Devuelve YYYY-MM-DD respetando la zona horaria local.
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}
function calcular(met, carbPct, minutos, peso) {
  const horas = minutos / 60;
  const cal = met * peso * horas;
  const carb = (cal * carbPct) / 4; // 4 kcal por gramo de carbohidrato
  return { cal: Math.round(cal), carb: Math.round(carb) };
}
function intensidad(min) {
  if (min >= 60) return "fuerte";
  if (min >= 30) return "medio";
  if (min > 0)  return "suave";
  return "";
}

// ---- Inicialización ----
function init() {
  // Rellenar selector de ejercicios
  const sel = document.getElementById("tipo");
  EJERCICIOS.forEach((e, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = e.nombre;
    sel.appendChild(opt);
  });

  const hoy = new Date();
  document.getElementById("fecha").value = fechaLocalISO(hoy);
  mesActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

  // Peso guardado
  const pesoGuardado = localStorage.getItem("pesoUsuario");
  if (pesoGuardado) document.getElementById("peso").value = pesoGuardado;

  // Eventos
  document.getElementById("form-ejercicio").addEventListener("submit", onGuardar);
  document.getElementById("prev-mes").addEventListener("click", () => cambiarMes(-1));
  document.getElementById("next-mes").addEventListener("click", () => cambiarMes(1));
  document.getElementById("peso").addEventListener("input", () => {
    localStorage.setItem("pesoUsuario", document.getElementById("peso").value);
    actualizarPreview();
  });
  ["tipo", "minutos"].forEach(id =>
    document.getElementById(id).addEventListener("input", actualizarPreview)
  );

  renderCalendario();
  renderStats();
}

// ---- Vista previa en vivo ----
function actualizarPreview() {
  const box = document.getElementById("preview");
  const idx = parseInt(document.getElementById("tipo").value, 10);
  const min = parseInt(document.getElementById("minutos").value, 10);
  if (isNaN(idx) || isNaN(min) || min <= 0) {
    box.classList.remove("show");
    return;
  }
  const e = EJERCICIOS[idx];
  const { cal, carb } = calcular(e.met, e.carbPct, min, getPeso());
  box.innerHTML = `Quemarás aprox. <strong>${cal} calorías</strong> y ` +
                  `<strong>${carb} g de carbohidratos</strong> con ${min} min de ${e.nombre.toLowerCase()}.`;
  box.classList.add("show");
}

// ---- Guardar registro ----
function onGuardar(ev) {
  ev.preventDefault();
  const fecha = document.getElementById("fecha").value;
  const idx = parseInt(document.getElementById("tipo").value, 10);
  const min = parseInt(document.getElementById("minutos").value, 10);
  if (!fecha || isNaN(idx) || isNaN(min) || min <= 0) return;

  const e = EJERCICIOS[idx];
  const { cal, carb } = calcular(e.met, e.carbPct, min, getPeso());

  if (!registros[fecha]) registros[fecha] = [];
  registros[fecha].push({ tipo: e.nombre, minutos: min, cal, carb });
  guardarRegistros();

  // Ir al mes de la fecha guardada y seleccionar el día
  const [a, m] = fecha.split("-").map(Number);
  mesActual = new Date(a, m - 1, 1);
  diaSeleccionado = fecha;

  document.getElementById("minutos").value = "";
  document.getElementById("preview").classList.remove("show");

  renderCalendario();
  renderStats();
  renderDia(fecha);
}

// ---- Calendario ----
function cambiarMes(delta) {
  mesActual = new Date(mesActual.getFullYear(), mesActual.getMonth() + delta, 1);
  renderCalendario();
  renderStats();
}

function renderCalendario() {
  const cont = document.getElementById("calendario");
  cont.innerHTML = "";
  const anio = mesActual.getFullYear();
  const mes = mesActual.getMonth();

  document.getElementById("cal-titulo").textContent = `${MESES[mes]} ${anio}`;

  // Día de la semana del 1º (0=Dom). Convertimos a Lun=0.
  let inicio = new Date(anio, mes, 1).getDay();
  inicio = (inicio === 0) ? 6 : inicio - 1;
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();
  const hoyISO = fechaLocalISO(new Date());

  // Celdas vacías antes del día 1
  for (let i = 0; i < inicio; i++) {
    const v = document.createElement("div");
    v.className = "dia vacio";
    cont.appendChild(v);
  }

  for (let d = 1; d <= diasEnMes; d++) {
    const iso = `${anio}-${String(mes + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const cel = document.createElement("div");
    cel.className = "dia";

    const totalMin = (registros[iso] || []).reduce((s, r) => s + r.minutos, 0);
    if (totalMin > 0) {
      cel.classList.add(intensidad(totalMin));
      cel.innerHTML = `${d}<span class="marca-min">${totalMin}m</span>`;
    } else {
      cel.textContent = d;
    }
    if (iso === hoyISO) cel.classList.add("hoy");
    if (iso === diaSeleccionado) cel.classList.add("seleccionado");

    cel.addEventListener("click", () => {
      diaSeleccionado = iso;
      document.getElementById("fecha").value = iso;
      renderCalendario();
      renderDia(iso);
    });
    cont.appendChild(cel);
  }
}

// ---- Detalle del día ----
function renderDia(iso) {
  const card = document.getElementById("dia-card");
  const lista = document.getElementById("lista-registros");
  const totales = document.getElementById("dia-totales");
  const items = registros[iso] || [];

  const [a, m, d] = iso.split("-").map(Number);
  document.getElementById("dia-titulo").textContent =
    `${d} de ${MESES[m - 1]} de ${a}`;

  lista.innerHTML = "";
  if (items.length === 0) {
    card.hidden = false;
    lista.innerHTML = `<li class="registro-detalle">Sin ejercicios registrados este día.</li>`;
    totales.innerHTML = "";
    return;
  }

  items.forEach((r, i) => {
    const li = document.createElement("li");
    li.className = "registro-item";
    li.innerHTML = `
      <div class="registro-info">
        <span class="registro-tipo">${r.tipo}</span>
        <span class="registro-detalle">${r.minutos} min · ${r.cal} cal · ${r.carb} g carbohidratos</span>
      </div>
      <button class="btn-borrar" title="Eliminar" aria-label="Eliminar">🗑️</button>`;
    li.querySelector(".btn-borrar").addEventListener("click", () => borrarRegistro(iso, i));
    lista.appendChild(li);
  });

  const tMin  = items.reduce((s, r) => s + r.minutos, 0);
  const tCal  = items.reduce((s, r) => s + r.cal, 0);
  const tCarb = items.reduce((s, r) => s + r.carb, 0);
  totales.innerHTML =
    `<span>⏱️ <strong>${tMin}</strong> min</span>` +
    `<span>🔥 <strong>${tCal}</strong> cal</span>` +
    `<span>🍞 <strong>${tCarb}</strong> g carbohidratos</span>`;

  card.hidden = false;
}

function borrarRegistro(iso, idx) {
  registros[iso].splice(idx, 1);
  if (registros[iso].length === 0) delete registros[iso];
  guardarRegistros();
  renderCalendario();
  renderStats();
  if (registros[iso]) {
    renderDia(iso);
  } else {
    document.getElementById("dia-card").hidden = true;
    if (diaSeleccionado === iso) diaSeleccionado = null;
  }
}

// ---- Estadísticas del mes ----
function renderStats() {
  const anio = mesActual.getFullYear();
  const mes = mesActual.getMonth();
  let dias = 0, min = 0, cal = 0, carb = 0;

  Object.keys(registros).forEach(iso => {
    const [a, m] = iso.split("-").map(Number);
    if (a === anio && (m - 1) === mes) {
      const items = registros[iso];
      if (items.length) dias++;
      items.forEach(r => { min += r.minutos; cal += r.cal; carb += r.carb; });
    }
  });

  document.getElementById("stat-dias").textContent = dias;
  document.getElementById("stat-min").textContent = min;
  document.getElementById("stat-cal").textContent = cal;
  document.getElementById("stat-carb").textContent = carb;
}

document.addEventListener("DOMContentLoaded", init);
