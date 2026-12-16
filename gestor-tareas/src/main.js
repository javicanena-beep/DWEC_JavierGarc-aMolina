import "./style.css";
import { estado } from "./estado.js";
import { render } from "./dom.js";
import {
  agregarTarea,
  toggleTarea,
  borrarTarea,
  borrarCompletadas,
  validarNuevaTarea,
} from "./tareas.js";
import {
  guardarPreferencias,
  cargarTema,
  guardarTema,
  guardarTareas,
} from "./storage.js";

const titulo = document.querySelector("h1");
const btnTema = document.querySelector("#btn-tema");
const form = document.querySelector("#form-tarea");
const input = document.querySelector("#input-tarea");
const inputEtiqueta = document.querySelector("#input-etiqueta");
const errorTarea = document.querySelector("#error-tarea");
const errorEtiqueta = document.querySelector("#error-etiqueta");
const lista = document.querySelector("#lista");
const busqueda = document.querySelector("#busqueda");
const selectFiltro = document.querySelector("#filtro-estado");
const chkPendientesPrimero = document.querySelector("#pendientes-primero");
const selectEtiqueta = document.querySelector("#filtro-etiqueta");
const btnResetFiltros = document.querySelector("#btn-reset-filtros");
const btnLimpiar = document.querySelector("#btn-limpiar");
const btnVaciar = document.querySelector("#btn-vaciar");

function aplicarTema(esOscuro) {
  document.body.classList.toggle("oscuro", esOscuro);
  btnTema.textContent = esOscuro ? "☀️ Modo claro" : "🌙 Modo oscuro";
}

function cambiarTema() {
  const esOscuro = document.body.classList.toggle("oscuro");
  btnTema.textContent = esOscuro ? "☀️ Modo claro" : "🌙 Modo oscuro";
  guardarTema(esOscuro ? "oscuro" : "claro");
}

function actualizarTareas(nuevasTareas) {
  estado.tareas = nuevasTareas;

  const etiquetas = [
    ...new Set(estado.tareas.map((tarea) => tarea.etiqueta)),
  ];
  if (
    estado.filtroEtiqueta !== "todas" &&
    !etiquetas.includes(estado.filtroEtiqueta)
  ) {
    estado.filtroEtiqueta = "todas";
  }

  guardarTareas(estado.tareas);
  render();
}

function mostrarError(inputCampo, parrafoError, mensaje) {
  parrafoError.textContent = mensaje;
  inputCampo.classList.toggle("invalido", Boolean(mensaje));
}

aplicarTema(cargarTema() === "oscuro");
titulo.textContent = "Gestor de tareas";
titulo.classList.add("titulo");
selectFiltro.value = estado.filtro;
chkPendientesPrimero.checked = estado.pendientesPrimero;
render();

btnTema.addEventListener("click", cambiarTema);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    aplicarTema(false);
    guardarTema("claro");
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const resultado = validarNuevaTarea(
    input.value,
    inputEtiqueta.value,
    estado.tareas
  );

  mostrarError(input, errorTarea, resultado.errores.texto);
  mostrarError(inputEtiqueta, errorEtiqueta, resultado.errores.etiqueta);

  if (!resultado.esValido) {
    if (resultado.errores.texto) {
      input.focus();
    } else {
      inputEtiqueta.focus();
    }
    return;
  }

  actualizarTareas(
    agregarTarea(
      estado.tareas,
      resultado.datos.texto,
      resultado.datos.etiqueta
    )
  );
  input.value = "";
  inputEtiqueta.value = "";
  input.focus();
});

input.addEventListener("input", () => {
  mostrarError(input, errorTarea, "");
});

inputEtiqueta.addEventListener("input", () => {
  mostrarError(inputEtiqueta, errorEtiqueta, "");
});

lista.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return;

  const li = boton.closest("li");
  const id = Number(li.dataset.id);
  const accion = boton.dataset.accion;

  if (accion === "toggle") {
    actualizarTareas(toggleTarea(estado.tareas, id));
  } else if (accion === "borrar") {
    actualizarTareas(borrarTarea(estado.tareas, id));
  }
});

btnLimpiar.addEventListener("click", () => {
  actualizarTareas(borrarCompletadas(estado.tareas));
});

busqueda.addEventListener("input", (e) => {
  estado.busqueda = e.target.value;
  render();
});

selectFiltro.addEventListener("change", (e) => {
  estado.filtro = e.target.value;
  guardarPreferencias({
    filtro: estado.filtro,
    pendientesPrimero: estado.pendientesPrimero,
  });
  render();
});

chkPendientesPrimero.addEventListener("change", (e) => {
  estado.pendientesPrimero = e.target.checked;
  guardarPreferencias({
    filtro: estado.filtro,
    pendientesPrimero: estado.pendientesPrimero,
  });
  render();
});

selectEtiqueta.addEventListener("change", (e) => {
  estado.filtroEtiqueta = e.target.value;
  render();
});

btnResetFiltros.addEventListener("click", () => {
  estado.busqueda = "";
  estado.filtro = "todas";
  estado.pendientesPrimero = false;
  estado.filtroEtiqueta = "todas";

  busqueda.value = "";
  selectFiltro.value = "todas";
  chkPendientesPrimero.checked = false;
  selectEtiqueta.value = "todas";

  guardarPreferencias({
    filtro: estado.filtro,
    pendientesPrimero: estado.pendientesPrimero,
  });
  render();
});

btnVaciar.addEventListener("click", () => {
  if (confirm("¿Seguro que quieres borrar todas las tareas?")) {
    actualizarTareas([]);
  }
});
