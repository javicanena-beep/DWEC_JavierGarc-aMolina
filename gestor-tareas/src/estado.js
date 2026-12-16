import { cargarPreferencias, cargarTareas } from "./storage.js";

export const tareasIniciales = [
  { id: 1, texto: "Instalar Node y Vite", etiqueta: "dom", completada: true },
  { id: 2, texto: "Crear el proyecto gestor-tareas", etiqueta: "dom", completada: false },
  { id: 3, texto: "Añadir tareas de ejemplo", etiqueta: "general", completada: true },
  { id: 4, texto: "Mostrar el resumen de tareas", etiqueta: "dom", completada: false },
  { id: 5, texto: "Pintar las tareas en la página", etiqueta: "dom", completada: false },
];

const preferenciasIniciales = cargarPreferencias();

export const estado = {
  tareas: cargarTareas(tareasIniciales),
  filtro: preferenciasIniciales.filtro,
  busqueda: "",
  pendientesPrimero: preferenciasIniciales.pendientesPrimero,
  filtroEtiqueta: "todas",
};