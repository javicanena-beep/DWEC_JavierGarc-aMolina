
import "./style.css";
import {render} from './dom.js';
import { agregarPelicula, alternarVista, eliminarPelicula } from "./peliculas.js";
import {borrarVistas} from "./peliculas.js";

const formulario = document.querySelector("#form-pelicula");
const inputTitulo = document.querySelector("#titulo-pelicula");
const errorForm = document.querySelector("#error-form");

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const titulo = inputTitulo.value.trim();
  if (titulo === "") {
    errorForm.textContent = "Escribe el título de la película.";
    inputTitulo.focus();
    return;
  }

  const duplicada = estado.peliculas.some(
    (pelicula) => pelicula.titulo.trim().toLowerCase() === titulo.toLowerCase(),
  );
  if (duplicada) {
    errorForm.textContent = "Esa película ya está en la lista.";
    inputTitulo.focus();
    return;
  }

  const pelicula = { id: crypto.randomUUID(), titulo, vista: false };
  estado.peliculas = agregarPelicula(estado.peliculas, pelicula);
  errorForm.textContent = "";
  formulario.reset();
  guardarPeliculas();
  render(estado);
});

const peliculasIniciales = [
  { id: "p1", titulo: "Arrival", vista: false },
  { id: "p2", titulo: "Coco", vista: true },
  { id: "p3", titulo: "Interstellar", vista: false },
];
const clave = "mi-videoteca-peliculas";

function cargarPeliculas() {
  const guardado = localStorage.getItem(clave);
  if (guardado === null) return peliculasIniciales;

  try {
    const datos = JSON.parse(guardado);
    const valido = Array.isArray(datos) && datos.every((pelicula) =>
      pelicula !== null &&
      typeof pelicula === "object" &&
      typeof pelicula.id === "string" &&
      typeof pelicula.titulo === "string" &&
      typeof pelicula.vista === "boolean"
    );
    return valido ? datos : peliculasIniciales;
  } catch {
    return peliculasIniciales;
  }
}

const estado = {
  peliculas: cargarPeliculas(),
  busqueda: "",
  filtro: "todas",
};

function guardarPeliculas() {
  localStorage.setItem(clave, JSON.stringify(estado.peliculas));
}


const lista = document.querySelector("#lista");

lista.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton || !lista.contains(boton)) return;

  const { accion, id } = boton.dataset;
  if (accion === "alternar") {
    estado.peliculas = alternarVista(estado.peliculas, id);
  } else if (accion === "eliminar") {
    estado.peliculas = eliminarPelicula(estado.peliculas, id);
  }

  guardarPeliculas();
  render(estado);
});

document.querySelector("#busqueda").addEventListener("input", (evento) => {
  estado.busqueda = evento.target.value;
  render(estado);
});

document.querySelector("#filtro").addEventListener("change", (evento) => {
  estado.filtro = evento.target.value;
  render(estado);
});

document.querySelector("#btn-limpiar").addEventListener("click", () => {
  estado.peliculas = borrarVistas(estado.peliculas);
  guardarPeliculas();
  render(estado);
});

const btnTema = document.querySelector("#btn-tema");

function cambiarTema() {
  const oscuro = document.body.classList.toggle("oscuro");
  btnTema.textContent = oscuro ? "Tema claro" : "Tema oscuro";
}

btnTema.addEventListener("click", cambiarTema);

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    document.body.classList.remove("oscuro");
    btnTema.textContent = "Tema oscuro";
  }
});
render(estado);
