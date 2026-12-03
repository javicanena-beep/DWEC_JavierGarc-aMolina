import "./style.css";
import { estado } from "./estado.js";
import { render } from "./dom.js";
import {
  agregarTarea,
  toggleTarea,
  borrarTarea,
  borrarCompletadas,
} from "./tareas.js";

const titulo = document.querySelector("h1");
titulo.textContent = "Gestor de tareas";
titulo.classList.add("titulo");

console.table(estado.tareas);
  render();

const btnTema = document.querySelector("#btn-tema");

function cambiarTema() {
  document.body.classList.toggle("oscuro");
  btnTema.textContent = document.body.classList.contains("oscuro")
    ? "☀️ Modo claro"
    : "🌙 Modo oscuro";
}

btnTema.addEventListener("click", cambiarTema);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.body.classList.remove("oscuro");
    btnTema.textContent = "🌙 Modo oscuro";
  }
});

const form = document.querySelector("#form-tarea");
const input = document.querySelector("#input-tarea");
const inputEtiqueta = document.querySelector("#input-etiqueta");
const errorForm = document.querySelector("#error-form");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const texto = input.value.trim();
  if (!texto) {
    errorForm.textContent = "Escribe una tarea antes de añadir.";
    input.focus();
    return;
  }

  const textoNormalizado = texto.trim().toLowerCase();
  const duplicada = estado.tareas.some(
    (tarea) => tarea.texto.trim().toLowerCase() === textoNormalizado
  );
  if (duplicada) {
    errorForm.textContent = "Esa tarea ya está en la lista.";
    return;
  }

  errorForm.textContent = "";
  const etiqueta = inputEtiqueta.value.trim().toLowerCase() || "general";
  estado.tareas = agregarTarea(estado.tareas, texto, etiqueta);
  input.value = "";
  inputEtiqueta.value = "";
  input.focus();
  render();
});

const btnLimpiar = document.querySelector("#btn-limpiar");

btnLimpiar.addEventListener("click", () => {
  estado.tareas = borrarCompletadas(estado.tareas);
  render();
});

const lista = document.querySelector("#lista");

lista.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return;

  const li = boton.closest("li");
  const id = Number(li.dataset.id);
  const accion = boton.dataset.accion;

  if (accion === "toggle") {
    estado.tareas = toggleTarea(estado.tareas, id);
  } else if (accion === "borrar") {
    estado.tareas = borrarTarea(estado.tareas, id);
  }

  render();
});

const busqueda = document.querySelector("#busqueda");
busqueda.addEventListener("input", (e) => {
  estado.busqueda = e.target.value;
  render();
});

const selectFiltro = document.querySelector("#filtro-estado");
selectFiltro.addEventListener("change", (e) => {
  estado.filtro = e.target.value;
  render();
});

const chkPendientesPrimero = document.querySelector("#chk-pendientes-primero");
chkPendientesPrimero.addEventListener("change", (e) => {
  estado.pendientesPrimero = e.target.checked;
  render();
});

const selectFiltroEtiqueta = document.querySelector("#filtro-etiqueta");
selectFiltroEtiqueta.addEventListener("change", (e) => {
  estado.filtroEtiqueta = e.target.value;
  render();
});

const btnResetFiltros = document.querySelector("#btn-reset-filtros");
btnResetFiltros.addEventListener("click", () => {
  estado.busqueda = "";
  estado.filtro = "todas";
  estado.pendientesPrimero = false;
  estado.filtroEtiqueta = "todas";
  render();
});
