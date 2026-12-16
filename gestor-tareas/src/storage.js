const CLAVE_TAREAS = "gestor_tareas_v1";
const CLAVE_PREFERENCIAS = "gestor_preferencias_v1";
const CLAVE_TEMA = "gestor_tema_v1";

export function cargarTareas(tareasPorDefecto) {
  const guardado = localStorage.getItem(CLAVE_TAREAS);
  if (guardado === null) return tareasPorDefecto;

  try {
    const tareas = JSON.parse(guardado);
    return Array.isArray(tareas) ? tareas : tareasPorDefecto;
  } catch {
    return tareasPorDefecto;
  }
}

export function guardarTareas(tareas) {
  localStorage.setItem(CLAVE_TAREAS, JSON.stringify(tareas));
}

export function cargarPreferencias() {
  const guardado = localStorage.getItem(CLAVE_PREFERENCIAS);
  if (guardado === null) {
    return { filtro: "todas", pendientesPrimero: false };
  }

  try {
    const preferencias = JSON.parse(guardado);
    const filtroValido = ["todas", "pendientes", "completadas"].includes(
      preferencias.filtro
    );
    return {
      filtro: filtroValido ? preferencias.filtro : "todas",
      pendientesPrimero:
        typeof preferencias.pendientesPrimero === "boolean"
          ? preferencias.pendientesPrimero
          : false,
    };
  } catch {
    return { filtro: "todas", pendientesPrimero: false };
  }
}

export function guardarPreferencias(preferencias) {
  localStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify(preferencias));
}

// No guardamos la búsqueda ni el filtro por etiqueta: son filtros temporales
// de la vista actual y no forman parte de las preferencias persistentes.

export function cargarTema() {
  return localStorage.getItem(CLAVE_TEMA) === "oscuro"
    ? "oscuro"
    : "claro";
}

export function guardarTema(tema) {
  localStorage.setItem(CLAVE_TEMA, tema);
}
