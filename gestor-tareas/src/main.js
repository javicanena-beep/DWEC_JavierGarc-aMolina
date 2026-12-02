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
  estado.tareas = agregarTarea(estado.tareas, texto);
  input.value = "";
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
