export function contarPendientes(tareas) {
  return tareas.filter((tarea) => !tarea.completada).length;
}

export function contarCompletadas(tareas) {
  return tareas.filter((tarea) => tarea.completada).length;
}

export function agregarTarea(tareas, texto, etiqueta = "general") {
  const nuevaTarea = {
    id: Date.now(),
    texto,
    completada: false,
    etiqueta,
  };
  return [...tareas, nuevaTarea];
}

export function toggleTarea(tareas, id) {
  return tareas.map((tarea) =>
    tarea.id === id ? { ...tarea, completada: !tarea.completada } : tarea
  );
}

export function borrarTarea(tareas, id) {
  return tareas.filter((tarea) => tarea.id !== id);
}

export function borrarCompletadas(tareas) {
  return tareas.filter((tarea) => !tarea.completada);
}

export function filtrarTareas(tareas, opciones = {}) {
  const {
    busqueda = "",
    filtro = "todas",
    pendientesPrimero = false,
    filtroEtiqueta = "todas",
  } = opciones;

  const termino = busqueda.trim().toLowerCase();
  const filtradas = tareas.filter((tarea) => {
    if (termino && !tarea.texto.toLowerCase().includes(termino)) {
      return false;
    }
    if (filtro === "pendientes" && tarea.completada) {
      return false;
    }
    if (filtro === "completadas" && !tarea.completada) {
      return false;
    }
    if (filtroEtiqueta !== "todas" && tarea.etiqueta !== filtroEtiqueta) {
      return false;
    }
    return true;
  });

  if (!pendientesPrimero) {
    return filtradas;
  }

  return filtradas.toSorted(
    (a, b) => Number(a.completada) - Number(b.completada)
  );
}

export function obtenerEtiquetas(tareas) {
  return [...new Set(tareas.map((tarea) => tarea.etiqueta))]
    .filter(Boolean)
    .toSorted((a, b) => a.localeCompare(b));
}
