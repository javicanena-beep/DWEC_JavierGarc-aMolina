import {filtrarPeliculas} from "./peliculas.js";
const lista = document.querySelector('#lista');
const resumen = document.querySelector('#resumen');

export function render(estado) {
  lista.replaceChildren();
  const visibles = filtrarPeliculas(estado.peliculas, estado.filtro, estado.busqueda);
  if (visibles.length === 0) {
    const aviso = document.createElement("li");
    aviso.textContent = "No hay películas que coincidan.";
    lista.append(aviso);
  }
  for (const pelicula of visibles) {
    const fila = document.createElement('li');
    const texto = document.createElement("span");
    texto.textContent = pelicula.titulo + (pelicula.vista ? " — Vista " : " — Pendiente ");

    const alternar = document.createElement("button");
    alternar.type = "button";
    alternar.textContent = pelicula.vista ? "Marcar pendiente" : "Marcar vista";
    alternar.dataset.accion = "alternar";
    alternar.dataset.id = pelicula.id;

    const eliminar = document.createElement("button");
    eliminar.type = "button";
    eliminar.textContent = "Eliminar";
    eliminar.dataset.accion = "eliminar";
    eliminar.dataset.id = pelicula.id;

    fila.append(texto, alternar, eliminar);
    lista.append(fila);
    }

    const vistas = estado.peliculas.filter((pelicula) => pelicula.vista).length;
    resumen.textContent = estado.peliculas.length + " películas · " + vistas + (vistas === 1 ? " vista" : " vistas");

    const btnLimpiar = document.querySelector("#btn-limpiar");
    
}