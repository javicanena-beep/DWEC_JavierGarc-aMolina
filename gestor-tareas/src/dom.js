import { estado } from "./estado.js";
import {
  contarCompletadas,
  contarPendientes,
  filtrarTareas,
  obtenerEtiquetas,
} from "./tareas.js";

const btnLimpiar = document.querySelector("#btn-limpiar");

export function render() {
  const lista = document.querySelector("#lista");
  lista.replaceChildren();

  const visibles = filtrarTareas(estado.tareas, {
    busqueda: estado.busqueda,
    filtro: estado.filtro,
    pendientesPrimero: estado.pendientesPrimero,
    filtroEtiqueta: estado.filtroEtiqueta,
  });

  if (visibles.length === 0) {
    const elemento = document.createElement("li");
    elemento.classList.add("vacio");
    elemento.textContent = estado.tareas.length === 0
      ? "No hay tareas todavía."
      : "Ninguna tarea coincide con los filtros.";
    lista.append(elemento);
  }

  visibles.forEach((tarea) => {
    const elemento = document.createElement("li");
    elemento.dataset.id = String(tarea.id);

    if (tarea.completada) {
      elemento.classList.add("completada");
    }

    const texto = document.createElement("span");
    texto.classList.add("texto");
    texto.textContent = tarea.texto;

    const etiqueta = document.createElement("span");
    etiqueta.classList.add("etiqueta");
    etiqueta.textContent = tarea.etiqueta;

    const botonToggle = document.createElement("button");
    botonToggle.type = "button";
    botonToggle.textContent = tarea.completada ? "Desmarcar" : "Completar";
    botonToggle.dataset.accion = "toggle";

    const botonBorrar = document.createElement("button");
    botonBorrar.type = "button";
    botonBorrar.textContent = "✕";
    botonBorrar.dataset.accion = "borrar";

    elemento.append(texto, etiqueta, botonToggle, botonBorrar);
    lista.append(elemento);
  });

  const completadas = contarCompletadas(estado.tareas);
  const pendientes = contarPendientes(estado.tareas);
  btnLimpiar.disabled = completadas === 0;
  document.querySelector("#resumen").textContent =
    `${completadas} completadas · ${pendientes} pendientes · Mostrando ${visibles.length} de ${estado.tareas.length}`;

  document.querySelector("#busqueda").value = estado.busqueda;
  document.querySelector("#filtro-estado").value = estado.filtro;
  document.querySelector("#chk-pendientes-primero").checked =
    estado.pendientesPrimero;

  const etiquetas = obtenerEtiquetas(estado.tareas);
  if (
    estado.filtroEtiqueta !== "todas" &&
    !etiquetas.includes(estado.filtroEtiqueta)
  ) {
    estado.filtroEtiqueta = "todas";
  }

  const selectFiltroEtiqueta = document.querySelector("#filtro-etiqueta");
  selectFiltroEtiqueta.replaceChildren();

  const opcionTodas = document.createElement("option");
  opcionTodas.value = "todas";
  opcionTodas.textContent = "Todas las etiquetas";
  selectFiltroEtiqueta.append(opcionTodas);

  etiquetas.forEach((etiqueta) => {
    const opcion = document.createElement("option");
    opcion.value = etiqueta;
    opcion.textContent = etiqueta;
    selectFiltroEtiqueta.append(opcion);
  });

  selectFiltroEtiqueta.value = estado.filtroEtiqueta;
}
