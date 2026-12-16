export function agregarPelicula(peliculas, pelicula) {
  return [...peliculas, pelicula];
}
export function alternarVista(peliculas, id) {
  return peliculas.map((pelicula) => {
    if (pelicula.id === id) {
      return { ...pelicula, vista: !pelicula.vista };
    }
    return pelicula;
  });
}

export function eliminarPelicula(peliculas, id) {
  return peliculas.filter((pelicula) => pelicula.id !== id);
}

export function filtrarPeliculas(peliculas, filtro, busqueda) {
  const consulta = busqueda.trim().toLowerCase();
  return peliculas.filter((pelicula) => {
    const coincideTitulo = pelicula.titulo.toLowerCase().includes(consulta);
    const coincideEstado =
      filtro === "todas" ||
      (filtro === "vistas" && pelicula.vista) ||
      (filtro === "pendientes" && !pelicula.vista);
    return coincideTitulo && coincideEstado;
  });
}
export function borrarVistas(peliculas) {
  return peliculas.filter((pelicula) => !pelicula.vista);
}