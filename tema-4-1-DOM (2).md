# Tema 4.1 · DOM: selección, creación de nodos, render(), eventos y delegación

> Documento unificado: **DOM (I)** + **Retos DOM (I)** + **DOM (II)** + **Retos DOM (II)** + **DOM (III) y localStorage**.

---

# PARTE A · DOM (I): Document Object Model, selección, creación de nodos y render()

En el tema anterior dimos vida al proyecto gestor-tareas con Vite y módulos ES. Hasta ahora nuestra aplicación solo mostraba una línea de texto plano en pantalla. En esta unidad damos el salto definitivo a la interfaz de usuario: comprenderemos qué es el DOM, cómo recorrerlo y modificarlo con JavaScript de forma segura, cómo crear nuevos nodos en memoria y cómo implementar el patrón estado → render() que prepara el camino hacia React.

## 1. ¿Qué es el DOM? El árbol vivo en memoria

El código HTML que escribes en tu editor es simplemente texto plano. Cuando el navegador descarga ese archivo, lo procesa (parsea) y construye en memoria una estructura jerárquica de objetos vivos: el DOM (Document Object Model).

JavaScript no manipula el archivo HTML físico: dialoga en tiempo real con ese árbol de objetos a través del objeto global `document`.

> 💡 **Pregunta clave: ¿El DOM es lo mismo que el archivo index.html?**
> No. El archivo `index.html` es el plano o receta de origen. El DOM es el edificio ya construido en la memoria del navegador. Si modificas el DOM mediante JavaScript y no guardas nada, al recargar la página el navegador volverá a leer el archivo original y los cambios desaparecerán.

Puedes comprobar cómo responde el DOM abriendo las DevTools (F12) en tu proyecto con `npm run dev`. En la pestaña Console, escribe:

```js
// Inspecciona el elemento raíz de la app en memoria:
document.querySelector("#app");

// Consulta el texto vivo que contiene en este momento:
document.querySelector("#app").textContent;
```

Lo que ves reflejado en la pestaña Elements de las DevTools es la representación visual directa del DOM vivo.

## 2. Localizar nodos: API moderna y métodos clásicos

Para leer o modificar cualquier elemento del DOM, primero debemos seleccionarlo. Empezamos por la API moderna con selectores CSS y después repasamos los métodos clásicos que verás en apuntes, tutoriales y en el código que te sugiera la IA.

### 2.1. querySelector y querySelectorAll

La forma recomendada en este curso utiliza los mismos selectores CSS que ya conoces por hojas de estilo:

```js
// 1. querySelector: Un solo elemento (el primero que coincida) o null si no existe:
const app = document.querySelector("#app");

// 2. querySelectorAll: Todos los que coincidan como una NodeList (iterable con forEach):
const items = document.querySelectorAll("li");
items.forEach((li) => console.log(li.textContent));
```

| Método | Devuelve | Si no encuentra coincidencia |
|---|---|---|
| `querySelector(sel)` | Un elemento HTML | `null` |
| `querySelectorAll(sel)` | NodeList iterable | NodeList vacía (`length: 0`) |

> 🛑 **Caza de error común: Acceso sobre null**
> Fíjate en este fallo típico al escribir mal un selector (por ejemplo, con una mayúscula errónea):
>
> ```js
> const app = document.querySelector("#App"); // #App no existe, devuelve null
> app.textContent = "Hola"; // ❌ TypeError: Cannot set properties of null
> ```
>
> Si el selector no coincide (id o clase mal escritos, o un script que se ejecuta antes de que el navegador termine de parsear el HTML), obtendrás `null` y la aplicación se detendrá con un error. En Vite, la etiqueta `<script type="module" src="/src/main.js"></script>` va al final del body, asegurando que el HTML ya está cargado en el DOM cuando se ejecuta tu código.

### 2.2. Métodos clásicos: getElementById, getElementsByClassName, getElementsByTagName

Estos métodos aparecen en los apuntes del módulo y en mucho código antiguo o generado por IA. Debes reconocerlos aunque en el proyecto prefiramos `querySelector`.

```js
// Id: sin "#". Devuelve el elemento o null.
const app = document.getElementById("app");

// Clase: sin ".". Devuelve HTMLCollection VIVA (no tiene forEach).
const demos = document.getElementsByClassName("demo");

// Etiqueta: también HTMLCollection viva.
const items = document.getElementsByTagName("li");

// Recorrido seguro:
for (const li of demos) {
  console.log(li.textContent);
}
// Alternativa: Array.from(demos).forEach((li) => { ... });
```

| Método | Argumento | Devuelve | ¿Viva? | forEach |
|---|---|---|---|---|
| `getElementById("app")` | id sin `#` | Elemento o null | — | — |
| `getElementsByClassName("demo")` | clase sin `.` | HTMLCollection | Sí | No |
| `getElementsByTagName("li")` | etiqueta | HTMLCollection | Sí | No |
| `querySelector("#app")` | selector CSS | Elemento o null | — | — |
| `querySelectorAll("li")` | selector CSS | NodeList | No (estática) | Sí |

**Viva** significa que si añades o quitas nodos del DOM, la colección se actualiza sola. La NodeList de `querySelectorAll` es una foto fija del momento en que la pediste.

> 🥊 **Pregunta trampa: forEach sobre HTMLCollection**
>
> ```js
> const demos = document.getElementsByClassName("demo");
> demos.forEach((li) => console.log(li)); // ❌ TypeError: demos.forEach is not a function
> ```
>
> Usa `for...of` o `Array.from(demos)`. Con `querySelectorAll` el `forEach` sí existe.

> 🧭 **Criterio del curso:** en el proyecto usaremos casi siempre `querySelector` / `querySelectorAll` (una sola API, selectores compuestos y `forEach`). Si la IA te escribe `getElementById`, está bien: conoce la diferencia y no llames `.forEach` a una HTMLCollection. Recuerda: `getElementById("app")` va sin `#`.

## 3. Modificar contenido y estilos: `textContent`, `innerHTML` y `classList`

Una vez capturado un elemento en una variable, disponemos de propiedades y métodos para cambiar lo que muestra:

```js
const titulo = document.querySelector("h1");

titulo.textContent = "Gestor de tareas";           // Solo texto plano (rápido y seguro)
titulo.innerHTML = "<em>Gestor</em> de tareas";  // Interpreta y parsea etiquetas HTML
titulo.classList.add("destacado");                // Añade una clase CSS
titulo.classList.toggle("oculto");                 // Conmuta (pone/quita) la clase
```

> 🥊 **Pregunta trampa: El peligro de inyección XSS (Cross-Site Scripting)**
> Imagina que recibes un dato de un usuario o de una base de datos externa que contiene código malicioso:
>
> ```js
> // Supongamos un texto introducido por un usuario o recibido de una API no confiable:
> const entradaUsuario = "<span style='color:red'>Texto con marcado</span>";
>
> // ❌ Peligroso: innerHTML interpreta y parsea cualquier marcado o script en el DOM vivo
> document.querySelector("#app").innerHTML = entradaUsuario;
>
> // ✅ Seguro: textContent lo trata estrictamente como texto plano visible
> document.querySelector("#app").textContent = entradaUsuario;
> ```
>
> **Regla de oro:** Si el contenido procede de datos (usuarios, variables, arrays, APIs), utiliza siempre `textContent` o crea nodos con `createElement`. Deja `innerHTML` exclusivamente para los casos en los que tengas control absoluto y estático del marcado HTML.

### Control visual mediante clases CSS (classList)

No cambies estilos directamente con `elemento.style.color = "red"`. La forma limpia es definir clases en tu CSS y aplicarlas con JavaScript:

```css
/* src/style.css */
.completada {
  text-decoration: line-through;
  opacity: 0.6;
}
```

```js
// src/main.js
document.querySelector("#app").classList.add("completada");
```

## 4. Creación de nodos en memoria: `createElement`, `append` y `replaceChildren`

Para construir interfaces dinámicas no modificamos HTML existente: creamos nuevos nodos aislados en memoria, les configuramos sus propiedades y los insertamos en el árbol:

```js
// 1. Crear el elemento en memoria (todavía no aparece en pantalla):
const li = document.createElement("li");
li.textContent = "Crear el proyecto gestor-tareas";
li.classList.add("completada");

// 2. Colgarlo del nodo padre existente en el DOM:
const lista = document.querySelector("#lista");
lista.append(li); // Moderno: añade al final; acepta múltiples nodos y texto
```

Vaciar un contenedor antes de volver a pintar:

```js
// API moderna: elimina todos los hijos de golpe de forma limpia y eficiente
lista.replaceChildren();

// Alternativa clásica tradicional (funciona, pero requiere parsear texto):
// lista.innerHTML = "";
```

*Nota: Aunque el método clásico `appendChild` sigue existiendo, `append` es la API estándar recomendada porque permite insertar varios elementos a la vez y admite cadenas de texto directas.*

## 5. De array a pantalla: El patrón `render()`

En el desarrollo frontend moderno, el array `estado.tareas` es la fuente única de verdad (*single source of truth*). La pantalla no mantiene un estado independiente; cada vez que los datos cambian, leemos el array y volvemos a pintar la vista completa.

Creamos el módulo `src/dom.js` encargado exclusivamente de la vista:

```js
// ==========================================
// ARCHIVO: src/dom.js
// ==========================================
import { estado } from "./estado.js";
import { contarPendientes } from "./tareas.js";

export function render() {
  const lista = document.querySelector("#lista");
  const resumen = document.querySelector("#resumen");

  // 1. Vaciamos la lista para repintar desde cero
  lista.replaceChildren();

  // 2. Iteramos sobre los datos y generamos los nodos correspondientes
  for (const tarea of estado.tareas) {
    const li = document.createElement("li");
    li.textContent = tarea.texto;

    if (tarea.completada) {
      li.classList.add("completada");
    }

    lista.append(li);
  }

  // 3. Sincronizamos el recuento de pendientes
  const pendientes = contarPendientes(estado.tareas);
  resumen.textContent = `Tienes ${pendientes} tareas pendientes`;
}
```

Y en `src/main.js` simplemente importamos y ejecutamos la función de arranque:

```js
// ==========================================
// ARCHIVO: src/main.js
// ==========================================
import "./style.css";
import { render } from "./dom.js";

render();
```

> 🥊 **Pregunta trampa: ¿Por qué NO hacer esto dentro del bucle for?**
>
> ```js
> // ❌ MALA PRÁCTICA:
> lista.innerHTML += `<li>${tarea.texto}</li>`;
> ```
>
> Por 3 motivos graves:
> 1. **Rendimiento:** En cada vuelta del bucle el navegador destruye todo el contenido interno de `#lista`, reparsea la cadena completa y reconstruye el árbol DOM. Con 100 elementos, esto congelaría la interfaz.
> 2. **Pérdida de eventos:** Si los elementos anteriores tenían escuchadores de eventos o foco, se pierden al serializarse a texto.
> 3. **Seguridad:** Vuelve a abrir la puerta a inyecciones XSS si `tarea.texto` incluye caracteres especiales.

## 6. Mandamientos de DOM (I)

1. El DOM es un árbol vivo en memoria, no el fichero HTML estático.
2. Preferid `querySelector` / `querySelectorAll`, pero reconoced `getElementById` y compañía: la HTMLCollection es viva y no tiene `forEach`.
3. `textContent` y `createElement` por defecto: son seguros, rápidos y limpios; evita concatenar texto con `innerHTML`.
4. El array manda: los datos residen en `estado.tareas` y la vista se genera leyendo ese array con `render()`.

> 📌 **Para saber más (Ampliación opcional de la Unidad):**
> En proyectos avanzados existen otras APIs del DOM como la navegación por parentesco (`parentElement`, `nextElementSibling`), inserción en posiciones intermedias (`insertBefore`), observadores de mutaciones (`MutationObserver`, `IntersectionObserver`) y medición geométrica de píxeles (`getBoundingClientRect`). Puedes consultarlas en los apuntes generales de la Unidad 6 si deseas profundizar.

> 🚀 **Práctica en vivo:**
> Los ejercicios de este tema están en la página «17 · Retos: DOM (I)»: allí aplicarás estos conceptos paso a paso sobre tu repositorio gestor-tareas.

---

# PARTE B · Retos DOM (I): selección, nodos y pintar la lista

Trabajamos sobre tu proyecto gestor-tareas. Arranca siempre con `npm run dev` (no uses Live Server).

## Parte 1 · Seleccionar y modificar nodos

### 🟢 Mini-Reto 1: querySelector, texto y clases

**Contexto:** El `#app` aún no tiene estructura de interfaz. Vamos a prepararla y a controlarla desde JavaScript.

**Enunciado:**

1. En `index.html`, deja dentro de `#app` un `<h1></h1>`, un `<p id="resumen"></p>` y un `<ul id="lista"></ul>` (la lista puede quedar vacía).
2. En `src/style.css`, define una clase `.titulo` (con las propiedades que quieras) y una clase `.completada` (tachado y un poco transparente).
3. En `src/main.js`, selecciona el `h1` con `querySelector`, pon su texto a "Gestor de tareas" y añade la clase `titulo`.
4. Actualiza `#resumen` con el número de pendientes usando `contarPendientes(estado.tareas)`.

**Comprobación:** en el navegador se ve el título con estilo y un resumen del tipo *Tienes N tareas pendientes*.

### 🟡 Mini-Reto 2: querySelectorAll

**Contexto:** A veces hay que tocar varios nodos a la vez.

**Enunciado:**

1. Con JavaScript, crea e inserta temporalmente dentro de `#lista` tres `<li class="demo"></li>` con textos distintos.
2. En JavaScript, selecciónalos todos con `querySelectorAll`.
3. Recórrelos con `forEach` y antepone `"- "` a cada `textContent`.
4. Cuando lo hayas comprobado, deja esos `li.demo` un momento: los reutilizamos en el mini-reto 2b.

### ⚪ Mini-Reto 2b: getElementById, getElementsByClassName y HTMLCollection

**Contexto:** En apuntes, tutoriales y en el código que sugiere la IA verás métodos clásicos. Hay que reconocerlos y no romper al recorrerlos.

**Enunciado** (con los tres `li.demo` todavía en la lista):

1. Selecciona `#lista` con `document.getElementById(...)`. ¿Lleva `#` el argumento o no? (Responde con un comentario en el propio código).
2. Selecciona los elementos con clase `demo` usando `getElementsByClassName` (sin punto).
3. Intenta recorrerlos con `.forEach`. Anota el mensaje de error de la consola en un comentario en el propio código.
4. Recórrelos correctamente con `Array.from(...)` y cambia el `"- "` por `"✓ "` a cada texto.
5. Responde mediante comentarios en el propio código: ¿la HTMLCollection es viva o estática? ¿Y la NodeList que devolvió `querySelectorAll` en el mini-reto 2?
6. Antes de borrar los elementos de la lista demo con los que hemos estado trabajando y todo el código que hace referencia a ellos de `main.js`, haz un commit: `Parte 1 terminada antes de borrar los li class demo`. Después, borra esos `li.demo` y limpia de `main.js` ese código de prueba: la lista real se pintará desde el array en la parte 2.

## Parte 2 · Crear nodos y pintar desde el estado

### 🟠 Mini-Reto 3: render() pinta la lista

**Contexto:** El array `estado.tareas` es la fuente de verdad. La pantalla debe reflejarlo.

**Enunciado:**

1. Crea el módulo `src/dom.js` que exporte una función `render()`.
2. Dentro de `render()`:
   - Vacía `#lista` (recomendado: `replaceChildren()`).
   - Por cada tarea de `estado.tareas`, crea un `li` con `createElement`, pon el texto con `textContent` y, si `completada` es `true`, añade la clase `completada`.
   - Actualiza `#resumen` con el número de pendientes.
3. En `main.js`, importa `render` y llámala.
4. Añade al menos una tarea más en `estado.js` y comprueba que aparece en la lista al recargar.

No uses `innerHTML` para montar cada `li` en este reto: practica `createElement` + `append`.

## Práctica autónoma

1. Recupera la función `contarCompletadas(tareas)` que creaste en el tema anterior (o créala si no la tienes).
2. El resumen debe mostrar algo como `2 completadas · 2 pendientes` (con tus números reales).
3. Haz commit y push a tu repositorio: `feat: pintar lista de tareas desde el estado con DOM`.

## Parte 3 · Retos extra (fuera del proyecto, en rama aparte)

### Reto 1: Predice antes de ejecutar

**Contexto:** Aquí no se trata de escribir código, sino de demostrar que sabes qué hace. Lo que cuenta es tu predicción escrita antes de ejecutar.

**Enunciado:** asegúrate de tener hecho el commit de la práctica autónoma; después, en `src/main.js`, pega este código al final sin guardar todavía:

```js
const lista = document.querySelector("#lista");

const vivos = document.getElementsByClassName("prueba");
const foto = document.querySelectorAll(".prueba");
console.log("A:", vivos.length, foto.length);

const li = document.createElement("li");
li.className = "prueba";
li.textContent = "<b>Nueva</b>";
lista.append(li);
console.log("B:", vivos.length, foto.length);

const h1 = document.querySelector("h1");
h1.innerHTML = "<em>Gestor</em>";
console.log("C:", h1.textContent, h1.children.length);

console.log("D:", document.getElementById("#lista"));
```

1. Escribe en comentarios las 4 líneas que crees que saldrán en consola (A, B, C y D).
2. Escribe también qué texto mostrará en pantalla el `li` nuevo.
3. Guarda, compara con tu predicción y, para cada línea que hayas fallado, explica en un comentario por qué sale lo que sale.
4. Al terminar, no borres el código ni tus comentarios: déjalo todo comentado (`/* ... */`) en `src/main.js` para que no interfiera con los retos siguientes y quede guardado en tu rama al final.

### Reto 2: Depura un render() roto

> **Antes de empezar:** desactiva el autocompletado de la IA (en VS Code: ajuste `"editor.inlineSuggest.enabled": false`, o el icono de Copilot / Cursor Tab de la barra de estado). Si lo dejas activo, te marcará los errores y el reto pierde el sentido.

**Contexto:** Arreglar el código lo puede hacer cualquiera con ayuda; lo difícil es reconocer el síntoma y saber qué lo provoca. Eso es lo que se corrige.

**Enunciado:**

1. Sustituye temporalmente el contenido de `src/dom.js` por esta versión, que tiene 4 errores:

```js
import { estado } from "./estado.js";
import { contarPendientes } from "./tareas.js";

export function render() {
  const lista = document.getElementById("#lista");
  const resumen = document.querySelector("#resumen");

  for (const tarea of estado.tareas) {
    lista.replaceChildren();
    const li = document.createElement("li");
    li.textContent = tarea.texto;
    if (tarea.completada = true) {
      li.classList.add("completada");
    }
    lista.append(li);
  }

  resumen.textContent = `Tienes ${contarPendientes} tareas pendientes`;
}
```

2. Arregla los errores de uno en uno. Antes de cada arreglo, escribe en un comentario: (a) qué ves en pantalla o en la consola y (b) qué línea lo provoca y por qué.

### Reto 3: Tablón de notas

**Contexto:** Has pintado tareas. ¿Sabrías aplicar el mismo patrón (datos → funciones puras → `render()`) a un problema distinto? Esta vez no hay pasos: solo el resultado que hay que conseguir.

**Datos de partida** (en `src/notas.js`):

```js
export const alumnos = [
  { nombre: "Ana", nota: 7.5 },
  { nombre: "Luis", nota: 4.2 },
  { nombre: "Marta", nota: 9 },
  { nombre: "Pablo", nota: 5 },
  { nombre: "Sara", nota: 3.8 },
];
```

**HTML** (añádelo en `index.html`, debajo de la lista de tareas):

```html
<section id="notas">
  <h2>Notas</h2>
  <ul id="lista-notas"></ul>
  <p id="resumen-notas"></p>
</section>
```

**Resultado que debe verse:**

```
Marta — 9
Ana — 7.5
Pablo — 5
Luis — 4.2
Sara — 3.8
Media: 5.9 · Aprobados: 3 de 5
```

**Requisitos:**

- Ordenados de mayor a menor nota, respetando la inmutabilidad (sin cambiar el orden del array original `alumnos`). Recuerda: `.sort()` muta el array sobre el que se llama, así que no puedes usarlo directamente sobre `alumnos`; utiliza `.toSorted(...)` o trabaja sobre una copia (`[...alumnos].sort(...)`).
- Cada `li` lleva la clase `aprobado` (nota ≥ 5) o `suspenso`, con estilos en `style.css`.
- Las funciones puras `calcularMedia(alumnos)` y `contarAprobados(alumnos)` van en `src/notas.js`; el pintado, en `src/dom-notas.js` con una función `renderNotas()` que llamas desde `main.js`.
- Sin `innerHTML`.

**Ampliación:** píntalo como una `<table>` con `thead` («Alumno», «Nota») y `tbody`, todo creado con `createElement`.

**Prepárate para explicarlo:** en la corrección te pediremos un cambio en directo (por ejemplo, subir el aprobado a 6 o añadir un alumno).

### Al terminar los retos 1, 2 y 3: guarda tu trabajo en otra rama

**Contexto:** Los cambios de los retos 1, 2 y 3 (las pruebas comentadas en `src/main.js`, el `src/dom.js` depurado con tus comentarios, `src/notas.js`, `src/dom-notas.js` y los añadidos en `index.html` y `style.css`) no forman parte de gestor-tareas, pero vamos a conservarlos en una rama aparte sin ensuciar `main`.

1. Crea la rama `retos-dom-1` (se llevará todos los archivos nuevos y modificados) y haz commit en ella:

```bash
git switch -c retos-dom-1
git add .
git commit -m "retos DOM I: predicción, depuración y tablón de notas"
```

(Si tu Git no reconoce `switch`, usa `git checkout -b retos-dom-1`.)

2. Sube esa rama a GitHub para que quede constancia de tu trabajo:

```bash
git push -u origin retos-dom-1
```

3. Vuelve a la rama principal (`main`) para recuperar tu proyecto limpio, tal como estaba tras la práctica autónoma:

```bash
git switch main
```

(Con checkout: `git checkout main`.)

**Comprobación:** al volver a `main` habrán desaparecido `src/notas.js` y `src/dom-notas.js`, y `src/dom.js` tendrá de nuevo tu versión buena. Siempre que quieras revisar los retos, puedes cambiar con `git switch retos-dom-1`.

*Nota: si durante los retos hubieras hecho algún commit dentro de `main` por error, avisa antes en clase para separarlo a la rama sin perder nada.*

---

# PARTE C · DOM (II): Eventos, Formularios y Delegación de Eventos

En el tema anterior aprendimos a seleccionar nodos, crearlos en memoria con `createElement` y pintar en pantalla nuestra lista inicial a partir del estado con una función `render()`. Sin embargo, nuestra web era puramente de solo lectura. En esta unidad damos el salto definitivo hacia la interactividad: capturaremos eventos de usuario, gestionaremos formularios sin recargas indeseadas y aplicaremos la técnica profesional de delegación de eventos para crear, completar y borrar tareas de forma segura y eficiente.

## 1. Primer evento: addEventListener y el objeto evento

Hasta ahora nuestro código se ejecutaba una vez al cargar la página. Una web interactiva funciona al revés: registramos funciones que el navegador ejecutará cuando ocurra algo (un clic, una tecla, el envío de un formulario). Ese «algo» es un **evento**, y la función que lo atiende es un **listener** o manejador.

Añadimos un botón en `index.html`, dentro de `#app` y justo debajo del `<h1>` (fuera de cualquier formulario), y una clase en `src/style.css`:

```html
<!-- index.html -->
<button id="btn-tema" type="button">🌙 Modo oscuro</button>
```

```css
/* src/style.css */
body.oscuro {
  background-color: #1e293b;
  color: #e2e8f0;
}
```

Y en `src/main.js` registramos el listener:

```js
const btnTema = document.querySelector("#btn-tema");

btnTema.addEventListener("click", (e) => {
  console.log("Tipo de evento:", e.type);   // "click"
  console.log("Elemento pulsado:", e.target); // el <button>
  document.body.classList.toggle("oscuro");
});
```

`addEventListener` recibe el nombre del evento (texto, sin `on`) y la función que se ejecutará. Al llamarla, el navegador le pasa un **objeto evento** (`e`) con información de lo ocurrido: el tipo (`e.type`), el elemento donde ocurrió (`e.target`), la tecla pulsada (`e.key`), la posición del ratón (`e.clientX`)… Por ejemplo, con el teclado:

```js
// Pruébalo en la consola de DevTools: e.key vale "a", "Enter", "Escape"...
document.addEventListener("keydown", (e) => {
  console.log("Tecla:", e.key);
});
```

| Evento | Cuándo salta | Dónde lo usaremos |
|---|---|---|
| `click` | Clic en un elemento | Botones y delegación en `#lista` |
| `submit` | Se envía un formulario (botón o Enter) | Crear tareas |
| `keydown` | Se pulsa una tecla | Atajos (Escape, Enter) |
| `input` / `change` | Cambia el valor de un campo | Filtros y búsqueda (DOM III) y formularios en React |

> 🛑 **Caza de error común: pasar la función, no llamarla**
>
> ```js
> function cambiarTema() {
>   document.body.classList.toggle("oscuro");
> }
>
> btnTema.addEventListener("click", cambiarTema()); // ❌ con paréntesis
> btnTema.addEventListener("click", cambiarTema);   // ✅ sin paréntesis
> ```
>
> Con paréntesis, `cambiarTema()` se ejecuta en ese momento, una sola vez al cargar la página, y a `addEventListener` le llega su resultado: `undefined`. No aparece ningún error, pero los clics ya no hacen nada.

**Para saber más:** `removeEventListener(tipo, fn)` deja de escuchar, pero solo si recibe la misma función (con nombre, no una flecha anónima). Para atender un evento una sola vez: `addEventListener("click", fn, { once: true })`.

## 2. Estructura HTML y el evento submit

Para permitir que el usuario introduzca información, añadimos un formulario estándar en nuestro archivo `index.html`, situado justo antes de la lista:

```html
<!-- index.html (fragmento dentro de #app) -->
<div id="app">
  <h1>Gestor de tareas</h1>
  <button id="btn-tema" type="button">🌙 Modo oscuro</button>
  <p id="resumen"></p>

  <form id="form-tarea">
    <input type="text" id="input-tarea" placeholder="¿Qué necesitas hacer?" autocomplete="off">
    <button type="submit">Añadir</button>
  </form>

  <ul id="lista"></ul>
</div>
```

### 2.1. Detener la recarga del navegador con e.preventDefault()

Los formularios HTML tienen un comportamiento nativo que proviene de los orígenes de la web: cuando el usuario presiona el botón de envío o pulsa Enter, el navegador recopila los datos e intenta enviarlos mediante una petición HTTP, recargando la página completa.

En aplicaciones web frontend (como las creadas con Vite o React), recargar la página destruye el estado almacenado en memoria. Para evitarlo utilizamos el método `e.preventDefault()` del objeto evento:

```js
const form = document.querySelector("#form-tarea");

form.addEventListener("submit", (e) => {
  // 🛑 Detiene la recarga automática del navegador:
  e.preventDefault();

  console.log("Formulario enviado de forma segura en memoria");
});
```

> 🥊 **Pregunta clave: ¿Por qué escuchar `submit` en el `<form>` y no `click` en el `<button>`?**
> No es por la tecla Enter. Al pulsar Enter dentro de un input, el navegador simula un clic en el botón de envío, así que un listener de `click` en el botón también se ejecutaría (compruébalo). Escuchamos `submit` por otros motivos:
>
> 1. Es el evento del formulario, no de un botón concreto: cubre cualquier forma de enviarlo (botón, Enter, `form.requestSubmit()`) aunque el botón cambie o haya varios.
> 2. Se dispara después de la validación nativa de HTML (`required`, `minlength`…): si un campo no es válido, `submit` no llega, mientras que el `click` sí se dispara.
> 3. Es lo que usaremos en React (`onSubmit`).

## 3. Lectura, validación mínima y reseteo del input

Para leer el contenido introducido por el usuario utilizamos la propiedad `.value`. Nunca debemos aceptar la entrada del usuario sin limpiarla antes:

```js
const input = document.querySelector("#input-tarea");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  // 1. Limpiamos espacios residuales al principio y al final con .trim():
  const texto = input.value.trim();

  // 2. Validación rápida: salimos si la cadena está vacía o contiene solo espacios:
  if (!texto) {
    return;
  }

  // 3. Vaciamos el input y devolvemos el cursor para la siguiente tarea:
  input.value = "";
  input.focus();
});
```

| Error común | Consecuencia | Solución limpia |
|---|---|---|
| Olvidar `.trim()` | Se crean tareas compuestas exclusivamente de espacios (`" "`) | `const texto = input.value.trim();` |
| `input.value = ""` antes de leer | El valor se destruye antes de que puedas guardarlo | Guardar primero en la variable `texto`, limpiar después |
| Olvidar `input.focus()` | El usuario pierde el foco y debe hacer clic de nuevo con el ratón | `input.focus()` devuelve el cursor listo al input |

## 4. El ciclo de datos: función pura agregarTarea() + render()

En nuestras aplicaciones mantenemos una regla de oro: **el estado manda sobre la interfaz**. Cuando el usuario interactúa, no añadimos un `<li>` al DOM a mano en el manejador del formulario: actualizamos el array de datos y volvemos a llamar a `render()`.

```js
// ==========================================
// ARCHIVO: src/tareas.js (Lógica pura inmutable)
// ==========================================
export function agregarTarea(tareas, texto) {
  const nuevaTarea = {
    id: Date.now(), // Identificador único basado en marca temporal (milisegundos)
    texto,
    completada: false,
  };
  // Devolvemos un nuevo array con spread sin mutar el array original:
  return [...tareas, nuevaTarea];
}
```

Y en `src/main.js` coordinamos la acción:

```js
// ==========================================
// ARCHIVO: src/main.js (Fragmento del formulario)
// ==========================================
import { estado } from "./estado.js";
import { agregarTarea } from "./tareas.js";
import { render } from "./dom.js";

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = input.value.trim();
  if (!texto) return;

  // 1. Actualizamos el estado con la función de tareas:
  estado.tareas = agregarTarea(estado.tareas, texto);

  // 2. Limpiamos la UI del formulario:
  input.value = "";
  input.focus();

  // 3. Sincronizamos la pantalla completa:
  render();
});
```

## 5. El evento sube: burbujeo, target y currentTarget

Cuando haces clic en un `<li>`, el clic no ocurre solo en el `<li>`: ese `<li>` está dentro del `<ul>`, que está dentro de `#app`, que está dentro de `body`… El navegador avisa primero al elemento pulsado y después va subiendo por todos sus antepasados. A esto se le llama **burbujeo** (*event bubbling*).

Compruébalo pegando este código en la consola de DevTools con la lista ya pintada:

```js
const lista = document.querySelector("#lista");
const app = document.querySelector("#app");

lista.addEventListener("click", (e) => {
  console.log("ul    → target:", e.target.tagName, "| currentTarget:", e.currentTarget.tagName);
});

app.addEventListener("click", (e) => {
  console.log("#app  → target:", e.target.tagName, "| currentTarget:", e.currentTarget.tagName);
});

document.addEventListener("click", () => {
  console.log("document");
});
```

Al hacer clic en una tarea, la consola muestra:

```
ul    → target: LI | currentTarget: UL
#app  → target: LI | currentTarget: DIV
document
```

Si haces clic en el `<h1>`, solo responden `#app` (con `target: H1`) y `document`: el `ul` no se entera porque el `h1` no está dentro de él. Recarga la página (F5) para quitar estos listeners de prueba.

| Propiedad | Qué es | En el ejemplo (clic en un li) |
|---|---|---|
| `e.target` | El elemento donde ocurrió el evento (el más profundo) | Siempre `LI` |
| `e.currentTarget` | El elemento que tiene el listener que se está ejecutando | `UL`, después `DIV` |

Esta diferencia es la clave de la siguiente sección: un listener colocado en el `ul` puede saber en qué hijo se hizo clic mirando `e.target`.

### 5.1. Cortar la subida con stopPropagation()

```js
lista.addEventListener("click", (e) => {
  e.stopPropagation(); // el clic ya no llega a #app ni a document
});
```

> ⚠️ **Úsalo poco y no lo confundas con preventDefault()**
> Si cortas la propagación, cualquier código que escuche más arriba (un menú que se cierra al hacer clic fuera, una librería de analítica…) deja de enterarse. `preventDefault()` anula la acción por defecto del navegador (recargar al enviar, seguir un enlace); `stopPropagation()` impide que el evento siga subiendo.

**Para saber más:** antes del burbujeo existe una fase de **captura**, de arriba abajo, que se activa con un tercer argumento: `addEventListener("click", fn, true)`. En la práctica casi siempre se trabaja con el burbujeo.

## 6. Lógica inmutable de colecciones: toggleTarea() y borrarTarea()

Antes de conectar los botones para completar o borrar tareas en la lista, preparamos las funciones de datos en `src/tareas.js`. Los métodos de array de orden superior (`.map()` y `.filter()`) nos permiten modificar el estado de forma inmutable:

```js
// ==========================================
// ARCHIVO: src/tareas.js
// ==========================================

// 1. Contadores (vistos en el tema anterior)
export function contarPendientes(tareas) {
  return tareas.filter((tarea) => !tarea.completada).length;
}

export function contarCompletadas(tareas) {
  return tareas.filter((tarea) => tarea.completada).length;
}

// 2. Crear tarea (inmutable con spread)
export function agregarTarea(tareas, texto) {
  const nuevaTarea = {
    id: Date.now(),
    texto,
    completada: false,
  };
  return [...tareas, nuevaTarea];
}

// 3. Alternar completado: .map() crea una copia alterando solo la que coincida
export function toggleTarea(tareas, id) {
  return tareas.map((tarea) =>
    tarea.id === id ? { ...tarea, completada: !tarea.completada } : tarea
  );
}

// 4. Borrar tarea: .filter() devuelve un array nuevo excluyendo dicho ID
export function borrarTarea(tareas, id) {
  return tareas.filter((tarea) => tarea.id !== id);
}
```

### 6.1. ¿Por qué todo tiene que ser inmutable? (El puente hacia React)

Fíjate en que en `src/tareas.js` evitamos métodos que modifican el array original (como `.push()` o `.splice()`) y en su lugar creamos copias nuevas con spread (`...`), `.map()` y `.filter()`. A esta práctica se le llama **inmutabilidad**.

| Operación | ❌ Forma mutable (altera el original) | ✅ Forma inmutable (crea copia nueva) |
|---|---|---|
| Añadir | `tareas.push(nueva)` | `[...tareas, nueva]` |
| Actualizar | `tareas[indice].completada = !tareas[indice].completada` | `tareas.map(t => t.id === id ? { ...t, completada: !t.completada } : t)` |
| Eliminar | `tareas.splice(indice, 1)` | `tareas.filter(t => t.id !== id)` |

Aunque ahora en JavaScript puro somos nosotros quienes reasignamos la referencia (`estado.tareas = agregarTarea(...)`) y llamamos manualmente a `render()`, entrenar este patrón es fundamental por tres motivos:

1. **Evita efectos secundarios:** En JavaScript los arrays y objetos se pasan por referencia. Si ninguna función muta el array original, evitamos que otras partes de la aplicación sufran cambios inesperados.
2. **Funciones puras reutilizables:** Nuestras funciones de `src/tareas.js` no dependen del DOM ni modifican variables externas; reciben datos y devuelven datos nuevos. Podremos llevarlas tal cual a proyectos futuros.
3. **Automatización del renderizado en React:** Cuando demos el salto a React, dejaremos de llamar a `render()` manualmente. React vigilará el estado y volverá a pintar la pantalla automáticamente cada vez que le entreguemos un array nuevo. Si mutáramos el array original con `.push()`, React vería la misma referencia en memoria y no actualizaría la interfaz.

> 💡 **Dato vs. Referencia:**
> Cuando escribimos `estado.tareas = agregarTarea(estado.tareas, texto)`, el array original no se muta: la función fabrica una fotografía nueva en otra dirección de memoria y nosotros simplemente actualizamos la propiedad `estado.tareas` para que apunte a esa última versión antes de ejecutar `render()`. En React, ese paso de actualizar la referencia y disparar el renderizado lo hará una sola función por nosotros (`setTareas`).

## 7. La trampa de los elementos dinámicos y la Delegación de Eventos

Queremos que cada tarea tenga un botón para completarla y otro para borrarla. Podríamos asignar un `addEventListener` a cada botón dentro del bucle de `render()`. Funciona, pero se complica:

```js
// ❌ MALA PRÁCTICA (dentro de dom.js en cada elemento que se genera):
btnBorrar.addEventListener("click", () => { ... });
```

- **Mezcla pintar con comportamiento:** cada vez que llamamos a `render()`, vaciamos la lista con `replaceChildren()` y hay que volver a registrar los listeners de todos los botones dentro del bucle.
- **Listeners repetidos:** con 50 tareas tendríamos 100 listeners haciendo lo mismo, cuando basta con uno.
- **Elementos futuros:** cada botón que se cree más tarde necesita su propio listener; si se olvida en algún sitio, ese botón no responde.

La solución es la **Delegación de Eventos** (*Event Delegation*), que se apoya en el burbujeo del apartado 5:

> 💡 **Principio de Delegación:**
> Cuando el usuario hace clic en un botón dentro de un `<li>`, el evento no se queda ahí: asciende burbujeando por el árbol DOM pasando por el `<li>` y llegando al contenedor padre `<ul id="lista">`.
> Por tanto, colocamos **un único `addEventListener` en el padre estático (`#lista`)** y gestionamos desde allí cualquier interacción de sus hijos actuales o futuros. `#lista` no se destruye nunca en `render()`: solo se vacían sus hijos.

### 7.1. Marcado de datos: dataset.id y dataset.accion

Para saber qué elemento fue pulsado y qué acción realizar, etiquetamos los elementos generados en `src/dom.js` con la API estándar de atributos de datos `data-*`:

```js
// ==========================================
// ARCHIVO: src/dom.js
// ==========================================
import { estado } from "./estado.js";
import { contarPendientes, contarCompletadas } from "./tareas.js";

export function render() {
  const lista = document.querySelector("#lista");
  const resumen = document.querySelector("#resumen");

  lista.replaceChildren();

  for (const tarea of estado.tareas) {
    const li = document.createElement("li");
    li.dataset.id = String(tarea.id); // Genera data-id="..." en el elemento

    if (tarea.completada) {
      li.classList.add("completada");
    }

    const span = document.createElement("span");
    span.textContent = tarea.texto;

    const btnToggle = document.createElement("button");
    btnToggle.textContent = tarea.completada ? "Desmarcar" : "Completar";
    btnToggle.dataset.accion = "toggle"; // Genera data-accion="toggle"

    const btnBorrar = document.createElement("button");
    btnBorrar.textContent = "✕";
    btnBorrar.dataset.accion = "borrar"; // Genera data-accion="borrar"

    li.append(span, btnToggle, btnBorrar);
    lista.append(li);
  }

  const pendientes = contarPendientes(estado.tareas);
  const completadas = contarCompletadas(estado.tareas);
  resumen.textContent = `${completadas} completadas · ${pendientes} pendientes`;
}
```

### 7.2. Captura con closest() y conversión obligatoria a Number

En el contenedor de la lista interceptamos el clic examinando qué botón originó el evento (`e.target`; aquí `e.currentTarget` sería siempre el `ul`). `closest(selector)` sube desde el elemento pulsado hasta el primer antepasado (o él mismo) que encaje con el selector:

```js
// ==========================================
// ARCHIVO: src/main.js (Fragmento de delegación en #lista)
// ==========================================
import { agregarTarea, toggleTarea, borrarTarea } from "./tareas.js";

const lista = document.querySelector("#lista");

lista.addEventListener("click", (e) => {
  // 1. ¿El elemento pulsado (e.target) es o está dentro de un botón con data-accion?
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return; // Clic en el texto o fuera de los botones: ignoramos

  // 2. Subimos al <li> más cercano para leer su dataset.id:
  const li = boton.closest("li");
  const id = Number(li.dataset.id); // ⚠️ ¡Convertimos siempre a Number!
  const accion = boton.dataset.accion;

  if (accion === "toggle") {
    estado.tareas = toggleTarea(estado.tareas, id);
    render();
  } else if (accion === "borrar") {
    estado.tareas = borrarTarea(estado.tareas, id);
    render();
  }
});
```

> 🛑 **Caza de error común: Los atributos dataset son siempre string**
> Observa este fallo típico:
>
> ```js
> const id = li.dataset.id;
> console.log(typeof id); // "string"
> console.log(id === 1);  // ❌ false ("1" === 1 no coincide)
> ```
>
> Los atributos HTML siempre devuelven texto. Como los IDs de `estado.tareas` son números (`id: 1` o marcas de tiempo de `Date.now()`), si los comparas con igualdad estricta (`===`) jamás coincidirán a menos que los conviertas con `Number(li.dataset.id)`.

## 8. Código completo integrado de src/main.js

Observa cómo `src/main.js` actúa como coordinador limpio entre la vista, el estado y los eventos de usuario:

```js
// ==========================================
// ARCHIVO: src/main.js
// ==========================================
import "./style.css";
import { estado } from "./estado.js";
import { agregarTarea, toggleTarea, borrarTarea } from "./tareas.js";
import { render } from "./dom.js";

// 1. Pintamos la vista inicial
render();

// 2. Primer evento: botón de modo oscuro
const btnTema = document.querySelector("#btn-tema");

btnTema.addEventListener("click", (e) => {
  console.log("Tipo de evento:", e.type);
  console.log("Elemento pulsado:", e.target);
  document.body.classList.toggle("oscuro");
});

// 3. Interceptamos el envío del formulario para crear tareas
const form = document.querySelector("#form-tarea");
const input = document.querySelector("#input-tarea");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const texto = input.value.trim();
  if (!texto) return;

  estado.tareas = agregarTarea(estado.tareas, texto);
  input.value = "";
  input.focus();
  render();
});

// 4. Delegación de eventos sobre la lista para completar y borrar
const lista = document.querySelector("#lista");

lista.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return;

  const li = boton.closest("li");
  const id = Number(li.dataset.id);
  const accion = boton.dataset.accion;

  if (accion === "toggle") {
    estado.tareas = toggleTarea(estado.tareas, id);
    render();
  } else if (accion === "borrar") {
    estado.tareas = borrarTarea(estado.tareas, id);
    render();
  }
});
```

Y acompañamos con las reglas visuales en `src/style.css`:

```css
/* src/style.css */
.titulo {
  font-family: system-ui, sans-serif;
}

body.oscuro {
  background-color: #1e293b;
  color: #e2e8f0;
}

li {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

li.completada span {
  text-decoration: line-through;
  opacity: 0.6;
}
```

## 9. Mandamientos de DOM (II)

1. **`addEventListener(tipo, función)`:** se pasa la función, no se llama (`cambiarTema`, no `cambiarTema()`). El navegador la ejecuta y le entrega el objeto evento.
2. **Formularios con `submit` y `preventDefault()`:** escucha el envío en el `<form>`, no el click del botón, y evita la recarga de página por defecto.
3. **Limpia y valida las entradas:** aplica siempre `.value.trim()` para descartar cadenas vacías y recupera el cursor con `input.focus()`.
4. **Los eventos burbujean:** suben desde el elemento pulsado (`e.target`) por sus antepasados; `e.currentTarget` es el elemento que tiene el listener. Usa `stopPropagation()` solo cuando haga falta de verdad.
5. **Delegación de eventos en listas dinámicas:** un único escuchador en el contenedor padre (`#lista`) gestiona todos los botones de los elementos hijos presentes y futuros gracias al burbujeo.
6. **Identificación semántica con `dataset`:** utiliza `data-id` y `data-accion` para separar el rol del botón y la entidad que representa. Recuerda convertir con `Number(dataset.id)`.
7. **El estado manda sobre el DOM:** no agregues ni borres nodos directamente en los botones; actualiza el array de datos con funciones inmutables y deja que `render()` sincronice la vista.

> 🚀 **Práctica en vivo:**
> Los ejercicios paso a paso de esta sesión están disponibles en la página «17 · Retos: DOM (II)»: allí implementarás esta arquitectura sobre tu repositorio gestor-tareas.

---

# PARTE D · Retos DOM (II): Ampliaciones sobre gestor-tareas

Trabajamos sobre tu repositorio `gestor-tareas` ejecutándolo con `npm run dev`.

> 📌 **Punto de partida:**
> Asegúrate de tener funcionando en `gestor-tareas` la base explicada en los apuntes de DOM (II) (botón de tema, formulario para añadir tareas y delegación para completar/borrar) y haz `commit` en `main` antes de empezar estos retos. Aquí solo haremos lo que no viene resuelto en la teoría.

## Ampliaciones sobre gestor-tareas

### 🔵 Reto 1: Modo oscuro completo y atajo de teclado

**Contexto:** En los apuntes el botón alterna la clase `oscuro`, pero su texto se queda siempre igual y no responde al teclado.

**Enunciado:**

1. En `src/main.js`, extrae la lógica a una función con nombre `cambiarTema()` y pásala sin paréntesis al `addEventListener("click", ...)` de `#btn-tema`.
2. Haz que `cambiarTema()` alterne también el texto del botón entre `"🌙 Modo oscuro"` y `"☀️ Modo claro"` (pista: `document.body.classList.contains("oscuro")`).
3. Añade un listener `keydown` en `document` para que al pulsar `Escape` vuelva siempre al modo claro (si ya estaba claro, no debe activar el oscuro) y el botón vuelva a mostrar `"🌙 Modo oscuro"`.

**Comprobación:** cada clic cambia el fondo, el color del texto y el texto del botón; pulsar `Escape` siempre deja la página en modo claro.

### 🟢 Reto 2: Feedback visual y control de duplicados en el formulario

**Contexto:** Cuando el usuario envía el campo vacío (o repite una tarea que ya tiene apuntada), salir en silencio sin decir nada confunde.

**Enunciado:**

1. En `index.html`, añade un `<p id="error-form"></p>` debajo de `#form-tarea` (dentro de `#app`) y dale un estilo discreto de error en `src/style.css`.
2. En `src/main.js`, dentro del `submit`:
   - Si el texto tras `.trim()` está vacío, muestra en `#error-form` un aviso (ej. `"Escribe una tarea antes de añadir."`) y devuelve el foco al input.
   - Comprueba si ya existe otra tarea con el mismo texto (ignorando mayúsculas/minúsculas y espacios con `.toLowerCase()` y `.some()`). Si existe, muestra `"Esa tarea ya está en la lista."` y no la añadas.
   - Si la tarea es válida, vacía `#error-form`, añádela y llama a `render()`.

### 🔴 Reto 3: Botón «Borrar completadas»

**Contexto:** Cuando acumulas tareas terminadas, conviene limpiarlas todas con un solo clic.

**Enunciado:**

1. En `src/tareas.js`, exporta una función pura `borrarCompletadas(tareas)` que devuelva un nuevo array solo con las tareas no completadas (usando `.filter()`).
2. En `index.html`, añade dentro de `#app` (fuera del formulario y fuera de `#lista`) un botón `<button id="btn-limpiar" type="button">🧹 Borrar completadas</button>`.
3. En `src/dom.js`, dentro de `render()`, haz que ese botón quede deshabilitado (`btnLimpiar.disabled = completadas === 0`) cuando no haya ninguna tarea completada.
4. En `src/main.js`, conecta su evento `click` para actualizar `estado.tareas` con `borrarCompletadas(estado.tareas)` y llamar a `render()`.
5. Guarda tus cambios en `main` al terminar:

```bash
git add .
git commit -m "feat: modo oscuro completo, validacion visual y borrar completadas"
git push origin main
```

---

# PARTE E · DOM (III) y localStorage: Filtros, Validación y Persistencia

Ahora mismo tu gestor-tareas crea, completa y borra tareas, pero tiene tres carencias: no se puede buscar ni filtrar, el formulario apenas valida y, al pulsar F5, todo se pierde. En estos pasos las resolvemos dentro de tu propio proyecto, paso a paso, sin romper el patrón estado → `render()`. Al terminar tendrás la versión v1 que entregarás y defenderás.

## Cómo funciona esta página

Cada paso tiene siempre las mismas partes:

- **Objetivo:** qué hará tu aplicación al terminar el paso.
- **Concepto:** la idea nueva con un ejemplo aislado (no es el código de tu proyecto: tendrás que adaptarlo).
- **En tu proyecto:** lo que tienes que construir. Te damos el HTML de los controles nuevos y las firmas de las funciones; el código lo escribes tú.
- **Predice:** escribe en un comentario qué crees que pasará antes de ejecutarlo. Se corrige en clase.
- **Comprueba:** no pases al siguiente paso sin que funcione.

**Pasos de esta unidad:**

- **Parte 1 · Filtros:** Paso 0 (punto de partida) · Paso 1 (búsqueda en vivo) · Paso 2 (filtro por estado) · Paso 3 («Pendientes primero») · Paso 4 (etiquetas, por tu cuenta).
- **Parte 2 · Validación y persistencia:** Paso 5 (validación por campo) · Paso 6 (localStorage) · Paso 7 (preferencias y «Vaciar todo», por tu cuenta) · Paso 8 (depuración final) · Entrega de la v1.

## Paso 0 · Punto de partida

**Objetivo:** tener el proyecto tal y como quedó al terminar los retos de DOM (II), con el `index.html` ordenado para lo que viene.

Comprueba que tu `main` tiene esto funcionando (si te falta algo, pide en clase la solución de DOM II y parte de ella):

- Botón de tema con la función `cambiarTema`, que cambia también el texto del botón, y la tecla Escape que vuelve al modo claro.
- Formulario que avisa en `#error-form` si la tarea está vacía o repetida.
- Completar y borrar con delegación en `#lista`, y el botón `#btn-limpiar` («Borrar completadas») con `borrarCompletadas()`.

### En tu proyecto

Ordena el `<body>` de `index.html` para que todo quede dentro de `#app`, estructurado con `<header>` y `<main>` (con sus `<section>`), y el `<script>` sea lo último. Deja preparados los huecos `#filtros` y `.acciones`. No añadimos nada nuevo: solo movemos lo que ya tienes.

```html
<body>
  <div id="app">
    <header>
      <h1 class="titulo">Gestor de tareas</h1>
      <button id="btn-tema" type="button">🌙 Modo oscuro</button>
    </header>

    <main>
      <section aria-label="Nueva tarea">
        <p id="resumen"></p>

        <form id="form-tarea">
          <input type="text" id="input-tarea" placeholder="¿Qué necesitas hacer?" autocomplete="off" />
          <button type="submit">Añadir</button>
        </form>
        <p id="error-form"></p>
      </section>

      <section id="filtros" aria-label="Filtros de tareas">
        <!-- Aquí irán los controles de los pasos 1 a 4 -->
      </section>

      <section aria-label="Lista de tareas">
        <ul id="lista"></ul>

        <div class="acciones">
          <button id="btn-limpiar" type="button">🧹 Borrar completadas</button>
        </div>
      </section>
    </main>
  </div>

  <script type="module" src="/src/main.js"></script>
</body>
```

Sustituye el contenido completo de `src/style.css` por este CSS (incluye tus reglas anteriores de modo oscuro, título y error, más los estilos de apoyo nuevos para no volver a tocar el CSS en toda la unidad):

```css
body {
  font-family: system-ui, sans-serif;
  margin: 0;
  padding: 24px;
  color: #1f2937;
}

body.oscuro {
  background-color: #1e293b;
  color: #e2e8f0;
}

#app {
  max-width: 720px;
  margin: 0 auto;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.titulo {
  margin: 0;
  font-size: 24px;
  font-weight: bold;
}

#form-tarea {
  display: grid;
  gap: 12px;
  margin: 16px 0;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.campo input,
#filtros input,
#filtros select {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.95rem;
}

input.invalido {
  border-color: #dc2626;
}

#error-form,
.error-campo {
  margin: 0;
  min-height: 1.1em;
  font-size: 0.85rem;
  color: #dc2626;
}

#filtros {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 18px 0;
}

.check-filtro {
  display: flex;
  align-items: center;
  gap: 6px;
}

#lista {
  list-style: none;
  padding: 0;
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

li.completada span:first-child {
  text-decoration: line-through;
  opacity: 0.6;
}

.etiqueta {
  font-size: 0.78rem;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: #e2e8f0;
  color: #334155;
}

.vacio {
  color: #64748b;
  font-style: italic;
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
```

En `src/estado.js` ya tienes `filtro: "todas"` desde el Tema 13. Añade dos propiedades más al objeto `estado`: `busqueda: ""` y `pendientesPrimero: false`.

**¿Por qué guardamos esto en `estado` en vez de leer los controles dentro de `render()`?** Porque `estado` es la fuente única de verdad: guarda tanto los datos (`tareas`, la lista maestra que nunca se recorta al filtrar) como cómo quiere verlos el usuario en este momento:

- `filtro: "todas"` (Paso 2): qué estado quiere ver (`"todas"`, `"pendientes"` o `"completadas"`).
- `busqueda: ""` (Paso 1): el texto escrito en el buscador.
- `pendientesPrimero: false` (Paso 3): si la casilla «Pendientes primero» está marcada o no.

Así, cada vez que ocurra cualquier cambio (buscar, filtrar, añadir, completar o borrar una tarea), `render()` tiene todos los criterios juntos para combinarlos sin perder ninguno y sin tocar `estado.tareas`. En React funcionará exactamente igual (serán estados con `useState`) y además facilitará guardar preferencias en localStorage en el Paso 7.

**Comprueba:** la aplicación funciona exactamente igual que antes (crear, completar, borrar, tema, Escape, «Borrar completadas»), solo que mejor colocada.

## Paso 1 · Búsqueda en vivo con el evento `input`

**Objetivo:** un buscador que, mientras escribes, deja ver solo las tareas cuyo texto contiene lo escrito (sin distinguir mayúsculas de minúsculas).

### Concepto 1: el evento `input`

En DOM (II) usamos `click` y `submit`. El evento `input` se dispara cada vez que cambia el valor de un campo: con cada tecla que escribes o borras. El valor actual está en `e.target.value` y siempre es un string. Ejemplo aislado, un contador de caracteres:

```html
<!-- HTML -->
<textarea id="mensaje" maxlength="140"></textarea>
<p id="contador">0 / 140</p>
```

```js
// JS
const mensaje = document.querySelector("#mensaje");
const contador = document.querySelector("#contador");

mensaje.addEventListener("input", (e) => {
  contador.textContent = `${e.target.value.length} / 140`;
});
```

### Concepto 2: filtrar con un objeto de opciones

En esta unidad vamos a ir sumando criterios de filtrado uno tras otro (primero búsqueda, luego estado, orden y etiqueta). Si usáramos parámetros sueltos, tendríamos que recordar su orden y pasar valores vacíos cuando faltase alguno. En su lugar pasamos un único objeto `opciones` y lo desestructuramos con valores por defecto (el mismo patrón que usarás después en React con las props).

Ejemplo aislado (catálogo de una tienda): queremos crear una función `filtrarProductos` que devuelva un array nuevo sin modificar el original. Le pasamos dos datos: por un lado, el array con nuestros productos (cada uno con su nombre y su estado `enStock`); y por otro, un objeto `opciones` donde le indicamos el texto para que nos devuelva solo los productos cuyo nombre contenga ese texto, y si queremos buscar solo entre los productos en stock (`soloEnStock: true`) o entre todos (`false`):

```js
const productos = [
  { nombre: "Teclado mecánico", enStock: true },
  { nombre: "Ratón inalámbrico", enStock: true },
  { nombre: "Teclado compacto", enStock: false },
];

function filtrarProductos(productos, opciones = {}) {
  // 1. Sacamos las propiedades que interesan con un valor por defecto si no vienen
  const { texto = "", soloEnStock = false } = opciones;
  const termino = texto.trim().toLowerCase();

  // 2. Descartamos con return false lo que no cumpla cada filtro activo
  return productos.filter((producto) => {
    if (soloEnStock && !producto.enStock) return false;
    if (termino && !producto.nombre.toLowerCase().includes(termino)) return false;
    return true;
  });
}

// Llamadas posibles sin depender del orden:
filtrarProductos(productos);                              // los 3 (usa los valores por defecto)
filtrarProductos(productos, { texto: "  TECLADO " });     // los 2 teclados (mecánico y compacto)
filtrarProductos(productos, { soloEnStock: true });       // los 2 en stock (Teclado mecánico y Ratón inalámbrico)
filtrarProductos(productos, { texto: "teclado", soloEnStock: true }); // solo "Teclado mecánico" (cumple ambos)
```

- `opciones = {}` evita un error si alguien llama a la función sin pasar el segundo argumento (si fuera `undefined`, fallaría al desestructurar).
- `const { texto = "", soloEnStock = false } = opciones` crea variables locales a partir del objeto; si alguna clave no viene, toma su valor por defecto.
- Dentro de `.filter()`, cada `if (...) return false;` descarta los elementos que fallan esa condición; si supera todas, `return true;` lo mantiene. Así será muy fácil añadir un filtro nuevo en los Pasos 2 y 4.

> **La regla de oro de esta unidad: filtrar no es borrar**
> `estado.tareas` es la lista maestra y los filtros no la tocan nunca. Los filtros solo cambian opciones del estado (`estado.busqueda`, `estado.filtro`…). Es `render()` quien, cada vez que pinta, calcula qué tareas se ven con una función pura que devuelve un array nuevo.

### En tu proyecto

1. Dentro de `#filtros`, añade el buscador:

```html
<input type="search" id="busqueda" placeholder="Buscar..." autocomplete="off" />
```

2. En `src/tareas.js`, siguiendo el mismo patrón del ejemplo anterior, crea y exporta la función pura `filtrarTareas(tareas, opciones = {})`. De momento solo usa `busqueda` (por defecto `""`):
   - Si la búsqueda está vacía (o solo tiene espacios), devuelve todas.
   - Si no, devuelve las tareas cuyo texto contiene ese término, sin distinguir mayúsculas.
3. En `src/main.js`, escucha el evento `input` del buscador: guarda el texto en `estado.busqueda` y llama a `render()`.
4. En `render()` (`src/dom.js`), calcula las tareas visibles y recorre esas en lugar de `estado.tareas`. En los siguientes pasos este objeto irá creciendo con una opción más cada vez:

```js
const visibles = filtrarTareas(estado.tareas, {
  busqueda: estado.busqueda,
});
```

5. Si no queda ninguna visible, pinta un `<li class="vacio">` con el texto «Ninguna tarea coincide con los filtros.» (o «No hay tareas todavía.» si `estado.tareas` está vacío).
6. El resumen (`#resumen`) sigue contando todas las tareas. Añádele al final «· Mostrando X de Y».

**Comprueba:**

- Escribir `componente` y `COMPONENTE` muestra las mismas tareas.
- Al borrar la búsqueda vuelven a verse todas.
- El resumen sigue contando todas, y «Mostrando X de Y» cambia.
- Puedes completar o borrar una tarea mientras hay una búsqueda activa.

## Paso 2 · Filtro por estado con `<select>` y el evento `change`

**Objetivo:** un desplegable para ver «Todas», «Pendientes» o «Completadas», combinable con la búsqueda.

### Concepto: `input` frente a `change`

| Evento | Cuándo se dispara | Uso habitual |
|---|---|---|
| `input` | Al instante, con cada cambio del valor | Búsqueda en vivo, borrar un aviso de error mientras el usuario corrige |
| `change` | Cuando el cambio queda confirmado: en un texto, al salir del campo; en `select`, `checkbox` o `radio`, al elegir o marcar | Desplegables, casillas y botones de opción |

En un `<select>`, `.value` devuelve el atributo `value` de la opción elegida. Ejemplo aislado:

```html
<!-- HTML -->
<select id="tamano">
  <option value="16px">Normal</option>
  <option value="22px">Grande</option>
</select>
```

```js
// JS
document.querySelector("#tamano").addEventListener("change", (e) => {
  document.body.style.fontSize = e.target.value;
});
```

### En tu proyecto

1. Dentro de `#filtros`, después del buscador, añade un `<select id="filtro-estado" aria-label="Filtrar por estado">` con tres opciones («Todas», «Pendientes» y «Completadas») cuyos atributos `value` sean `"todas"`, `"pendientes"` y `"completadas"`.
2. Amplía `filtrarTareas` con la opción `filtro` (por defecto `"todas"`): con `"pendientes"` descarta las completadas y con `"completadas"` descarta las pendientes. Debe combinarse con la búsqueda.
3. En `src/main.js`, guarda el desplegable en `selectFiltro` y escucha su `change` para actualizar `estado.filtro` y repintar.
4. En `render()` (`src/dom.js`), pasa también `filtro: estado.filtro` en el objeto de opciones.

**Predice:** al elegir «Pendientes», ¿qué vale `e.target.value`: `"Pendientes"` o `"pendientes"`? Compruébalo con un `console.log` y explica por qué importa para `filtrarTareas`.

**Comprueba:**

- «Pendientes» junto con una búsqueda muestra solo las pendientes que coinciden.
- Con «Pendientes» elegido, si completas una tarea, desaparece de la vista (es lo esperado: ya no es pendiente). Al volver a «Todas», sigue ahí.

## Paso 3 · «Pendientes primero»: `checkbox.checked` y `toSorted()`

**Objetivo:** una casilla que, al marcarla, pone las tareas pendientes arriba; al desmarcarla, vuelve el orden original.

### Concepto 1: en un checkbox se lee `.checked`

Una casilla `<input type="checkbox">` guarda si está marcada en `.checked`, que es un booleano (`true` o `false`). Se escucha con `change`.

```js
// Ejemplo aislado: una casilla «Acepto las condiciones» que habilita un botón
chkAcepto.addEventListener("change", (e) => {
  btnEnviar.disabled = !e.target.checked;
});
```

### Concepto 2: `sort()` cambia el original; `toSorted()` devuelve una copia

```js
const notas = [7, 3, 9];
const ordenadas = notas.toSorted((a, b) => a - b);

console.log(notas);     // [7, 3, 9]  ← intacto
console.log(ordenadas); // [3, 7, 9]  ← array nuevo
```

La función de comparación devuelve un número: si es negativo, `a` va antes que `b`. Para ordenar por un booleano, conviértelo a número: `Number(false)` es `0` y `Number(true)` es `1`.

### En tu proyecto

1. Dentro de `#filtros`, añade una casilla (checkbox) para «Pendientes primero».
2. Amplía `filtrarTareas` con la opción `pendientesPrimero` (por defecto `false`): si es `true`, devuelve las filtradas ordenadas con las pendientes delante usando `.toSorted()`.
3. En `src/main.js`, guarda la casilla en `chkPendientesPrimero` y escucha su `change` para actualizar `estado.pendientesPrimero` y llamar a `render()`.
4. En `render()` (`src/dom.js`), pasa también `pendientesPrimero: estado.pendientesPrimero` en el objeto de opciones.

**Comprueba:**

- Al marcar la casilla, las pendientes suben arriba.
- Al desmarcarla, vuelve el orden original. Si no vuelve, estás mutando el array: revisa si usas `sort`.
- Funciona combinada con la búsqueda y el filtro por estado.

## Paso 4 · Etiquetas y filtro por etiqueta (por tu cuenta)

**Objetivo:** cada tarea tiene una etiqueta corta (`dom`, `react`, `examen-1`…), se ve en la lista y se puede filtrar con un desplegable que se rellena solo. Un botón «Limpiar filtros» lo deja todo como al principio.

Este paso no trae conceptos nuevos: aplicas lo de los pasos 1 a 3. Trabájalo tú; en clase solo resolvemos dudas.

### Requisitos

- **Datos.** Cada tarea tiene una propiedad `etiqueta` (texto en minúsculas). Añádela a tus tareas iniciales de `estado.js` y cambia la firma a `agregarTarea(tareas, texto, etiqueta = "general")`.
- **Formulario.** Amplía tu `#form-tarea` para que tenga dos campos (deja `#error-form` debajo, como estaba):
  - Envuelve cada campo en un `<div class="campo">` con su `<label>` enlazado (`for`) a su `<input type="text">` (con `autocomplete="off"`): el primero será el de la tarea (`#input-tarea`) y el segundo, el de la etiqueta (`#input-etiqueta`, por ejemplo «Etiqueta (opcional)», con un placeholder como `"ej. dom, react, examen-1"`), seguido del botón de envío.
  - En `src/main.js`, al enviar el formulario, lee la etiqueta limpia (sin espacios al principio ni al final y en minúsculas; si queda vacía vale `"general"`), pásala a `agregarTarea` y vacía los dos campos al añadir.
- **Pintado.** Cada `<li>` muestra primero el texto en un `<span class="texto">` y después la etiqueta en un `<span class="etiqueta">` (el CSS del Paso 0 ya se encarga de tachar solo el texto, sin tachar ni la etiqueta ni los botones).
- **Filtro por etiqueta.**
  - Añade `filtroEtiqueta: "todas"` al estado (no lo confundas con `filtro`, que es el del estado de la tarea) y la opción `filtroEtiqueta` a `filtrarTareas`.
  - En `tareas.js`, exporta la función pura `obtenerEtiquetas(tareas)`: devuelve las etiquetas existentes sin repetir y ordenadas alfabéticamente. Pista: `[...new Set(["a", "b", "a"])]` da `["a", "b"]`.
  - Añade a `#filtros` un `<select id="filtro-etiqueta" aria-label="Filtrar por etiqueta"></select>` vacío. Sus opciones las crea `render()` con `createElement("option")`: primero «Todas las etiquetas» (`value="todas"`) y después una por etiqueta.
  - Después de crear las opciones, deja el desplegable mostrando `estado.filtroEtiqueta`; si no, volvería a «todas» cada vez que se repinta.
  - Si se borra la última tarea de la etiqueta elegida, tanto el estado como el desplegable vuelven a «todas». La lista no puede quedarse vacía por culpa de un filtro que ya no existe.
- **«Limpiar filtros».** Añade a `#filtros` un `<button id="btn-reset-filtros" type="button">Limpiar filtros</button>` que devuelva a su valor inicial las cuatro opciones del estado y los controles que se ven en pantalla.

**Comprueba:**

- Añadir una tarea con etiqueta `DOM` la guarda como `dom`, y `dom` aparece en el desplegable.
- Una tarea sin etiqueta aparece como `general`.
- Elegir una etiqueta y después escribir una búsqueda no devuelve el desplegable a «todas».
- Con una etiqueta elegida, borra todas sus tareas: el filtro vuelve a «todas» y se ven las demás.
- «Limpiar filtros» vacía el buscador, pone ambos desplegables en «todas» y desmarca la casilla.
- Al completar una tarea, solo se tacha su texto.

*Si no te da tiempo en clase, termínalo antes de continuar con la Parte 2.*

## Paso 5 · Validación con un error debajo de cada campo

**Objetivo:** si el envío no es válido, aparece un mensaje claro debajo del campo que falla, el campo se marca en rojo y el cursor va a él. El aviso desaparece en cuanto el usuario empieza a corregir.

### Validar en dos capas

1. **Atributos HTML:** `required`, `minlength="3"` y `maxlength="80"`. Con `novalidate` (punto 2) el navegador ya no hace cumplir `required` ni `minlength`, pero siguen siendo útiles: documentan las reglas en el propio marcado y los lectores de pantalla anuncian el campo como obligatorio. `maxlength` sí sigue actuando: impide escribir más caracteres.
2. **JavaScript:** para reglas que HTML no conoce (como «no repetir una tarea») y para mostrar nuestros mensajes en lugar de los globos del navegador. Para que el navegador no muestre sus globos ni bloquee el envío, el `<form>` lleva el atributo `novalidate` y validamos nosotros en el `submit`.

### Concepto 1: comprobar un formato con una expresión regular

Hay reglas que no son de longitud sino de forma: «cinco cifras», «hora con el formato 09:30», «solo letras y guiones». Para eso se usan las **expresiones regulares**: un patrón escrito entre barras (`/.../`) con un método `.test(cadena)` que devuelve `true` si la cadena cumple el patrón y `false` si no. Con estas piezas tienes suficiente para esta unidad:

| Pieza | Significa | Ejemplo |
|---|---|---|
| `^` y `$` | Principio y final de la cadena | `/^hola$/` solo acepta exactamente "hola" |
| `\d` | Una cifra (0-9) | `/^\d$/` acepta "7" |
| `[...]` | Un carácter de los que hay dentro. `a-z` es un rango; un guion al final (`[ab-]`) es un guion de verdad | `/^[sn]$/` acepta "s" o "n" |
| `{n}` y `{min,max}` | Repite lo anterior exactamente n veces, o entre min y max | `/^[a-z]{2,4}$/` acepta "js" y "java" |

```js
// Ejemplo aislado: una hora con el formato HH:MM
const REGEX_HORA = /^\d{2}:\d{2}$/;

REGEX_HORA.test("09:30");   // true
REGEX_HORA.test("9:30");    // false: \d{2} exige dos cifras al principio
REGEX_HORA.test("09:30h");  // false: $ exige que la cadena acabe justo ahí

// Sin ^ y $ basta con que la cadena CONTENGA el patrón en algún sitio:
/\d{2}:\d{2}/.test("quedamos a las 09:30h");  // true (¡no es lo que queremos!)
```

Para validar un campo entero, ancla siempre el patrón con `^...$`. Y úsalas solo cuando la regla sea de formato: para «no puede estar vacío» o «mínimo 3 caracteres» basta con comparar o medir `.length`, y para el texto libre de una tarea no conviene, porque acabarías rechazando caracteres válidos como `¿`, `/` o `º`.

### Concepto 2: una función que devuelve el resultado de la validación

La validación es lógica pura: no toca el DOM. Por eso va en `tareas.js` como una función que recibe los valores y devuelve un objeto con el resultado. `main.js` solo se encarga de enseñarlo. Ejemplo aislado, un formulario de suscripción con nombre y código postal:

```js
const REGEX_CP = /^\d{5}$/;

function validarSuscripcion(nombre, cp) {
  // 1. Limpiamos los valores tal como llegan de los inputs
  const nombreLimpio = nombre.trim();
  const cpLimpio = cp.trim();

  // 2. Empezamos sin errores y rellenamos el mensaje del campo que falle
  const errores = { nombre: "", cp: "" };

  if (nombreLimpio === "") {
    errores.nombre = "Escribe tu nombre.";
  }
  if (!REGEX_CP.test(cpLimpio)) {
    errores.cp = "El código postal tiene 5 cifras.";
  }

  // 3. Devolvemos el resultado completo
  return {
    esValido: errores.nombre === "" && errores.cp === "",
    errores,
    datos: { nombre: nombreLimpio, cp: cpLimpio },
  };
}

validarSuscripcion("  Ana ", "41010");
// { esValido: true, errores: { nombre: "", cp: "" }, datos: { nombre: "Ana", cp: "41010" } }

validarSuscripcion("", "4101");
// { esValido: false, errores: { nombre: "Escribe tu nombre.", cp: "El código postal tiene 5 cifras." }, ... }
```

- Se comprueban **todos** los campos, no solo el primero que falle: así el usuario ve de una vez todo lo que tiene que corregir.
- `esValido` no se decide aparte: se calcula a partir de `errores`, así nunca puede decir «válido» si queda algún mensaje.
- `datos` devuelve los valores ya limpios, para que quien llama no tenga que repetir el `.trim()`.
- En React podrás importar tu función de validación tal cual: los errores pasarán a ser un estado del formulario.

### En tu proyecto

**HTML.** En `#form-tarea`:

1. Añade el atributo booleano `novalidate` a la etiqueta `<form>`.
2. Añade `required`, `minlength="3"` y `maxlength="80"` a `#input-tarea`, y `maxlength="15"` a `#input-etiqueta`.
3. Elimina el párrafo único `#error-form` y coloca un párrafo vacío con la clase `error-campo` dentro de cada `<div class="campo">`: `#error-tarea` debajo del input de la tarea y `#error-etiqueta` debajo del input de la etiqueta. (Pista: el CSS del Paso 0 ya estiliza `.error-campo` e `input.invalido`.)
4. Borra también en `main.js` la constante que seleccionaba `#error-form` y todas las líneas que la usan. Si no, al enviar el formulario saltará un `TypeError`: `querySelector` devuelve `null` para un elemento que ya no existe.

**Lógica.** En `tareas.js`, exporta `validarNuevaTarea(texto, etiqueta, tareas)`, siguiendo el patrón de `validarSuscripcion`. Mueve aquí la comprobación de duplicados que tenías en `main.js`.

- Recibe los valores tal como están en los inputs (`inputTarea.value`, `inputEtiqueta.value`) y `estado.tareas`. La limpieza de la etiqueta que hacías en `main.js` en el Paso 4 pasa a esta función.
- Limpia ambos valores: `textoLimpio` con `.trim()` y `etiquetaLimpia` con `.trim()` y en minúsculas. Valida `etiquetaLimpia` tal cual: `"general"` solo se pone al final, en `datos`.
- Declara la expresión regular de la etiqueta como constante al principio de `tareas.js`, con el nombre `REGEX_ETIQUETA`. Escríbela tú con las piezas del Concepto 1.
- Devuelve un objeto con tres propiedades:
  - `esValido`: booleano (`true` solo cuando ninguno de los dos campos tiene error).
  - `errores`: objeto con las claves `texto` y `etiqueta`; si un campo es correcto, su mensaje es `""`.
  - `datos`: objeto con `texto` y `etiqueta` ya limpios (si la etiqueta viene vacía, aquí vale `"general"`).

**Reglas.** Las del texto se comprueban en este orden y cada campo muestra solo su primer error:

| Campo | Regla (después de `.trim()`) | Mensaje |
|---|---|---|
| Texto | No puede estar vacío | «Escribe una tarea antes de añadir.» |
| Texto | Mínimo 3 caracteres | «La tarea debe tener al menos 3 caracteres.» |
| Texto | No puede repetir otra tarea (sin distinguir mayúsculas ni contar los espacios del principio y del final) | «Esa tarea ya está en la lista.» |
| Etiqueta | Opcional. Si el usuario escribe algo, debe cumplir `REGEX_ETIQUETA`: de 2 a 15 caracteres que sean letras minúsculas (incluidas la ñ y las vocales con tilde), cifras o guiones. Vacía → `"general"` en `datos` | «La etiqueta debe tener de 2 a 15 caracteres: solo letras, números o guiones, sin espacios.» |

**Pantalla.** En el `submit` de `main.js`:

1. Llama a `validarNuevaTarea`.
2. Pinta cada mensaje en su párrafo y pon o quita la clase `invalido` en su input. Te conviene una función auxiliar `mostrarError(input, parrafoError, mensaje)`; pista: `input.classList.toggle("invalido", Boolean(mensaje))` pone la clase si hay texto y la quita si recibe `""`.
3. Si no es válido, lleva el foco al primer campo con error y sal.
4. Si es válido, añade la tarea con los valores de `datos`, vacía los dos campos y devuelve el foco a la tarea.
5. Escucha el evento `input` de cada campo para borrar solo su aviso y quitar su clase `invalido` en cuanto el usuario escriba (pista: reutiliza `mostrarError` pasándole `""`).

**Comprueba:**

- Vacío → aviso de texto, borde rojo y cursor en la tarea. Al escribir una letra, el aviso desaparece.
- `ab` → aviso de mínimo. Una tarea existente escrita con otras mayúsculas y con espacios al principio o al final → aviso de repetida.
- Texto válido con etiqueta `a`, `mi etiqueta` o `dom!` → aviso solo en la etiqueta y cursor en ella.
- Texto vacío y etiqueta `a` → aparecen los dos avisos a la vez y el cursor va a la tarea.
- `¿Repasar temas 13/14?` con etiqueta `Examen-1` se añade con la etiqueta `examen-1`, y una tarea con etiqueta `Teoría` se añade como `teoría`.

**Para saber más:** sin `novalidate`, el navegador valida él solo los atributos y desde JS puedes consultar el resultado con `input.validity` (`valueMissing`, `tooShort`…) o `form.checkValidity()`. El atributo `pattern` aplica una expresión regular desde el propio HTML (por ejemplo, `pattern="\d{5}"`), y en él `^` y `$` van implícitos.

## Paso 6 · Tema 14: guardar las tareas con localStorage

**Objetivo:** las tareas sobreviven a F5 y a cerrar el navegador, y todo cambio de tareas pasa por una única función.

### Concepto 1: la API de localStorage

`localStorage` es un almacén clave-valor del navegador, separado por origen (protocolo + dominio + puerto, por ejemplo `http://localhost:5173`). Sus datos sobreviven a recargar y a cerrar el navegador. Puedes verlos y editarlos en DevTools → Application → Local Storage.

| Método | Qué hace |
|---|---|
| `setItem(clave, valor)` | Guarda o sobrescribe |
| `getItem(clave)` | Lee el valor, o `null` si la clave no existe |
| `removeItem(clave)` | Borra esa clave |
| `clear()` | Borra todas las claves de ese origen |

### Concepto 2: solo guarda texto

Para guardar un array de objetos hay que convertirlo a texto JSON al guardar y reconstruirlo al leer:

```js
// Ejemplo aislado con una lista de la compra
const compra = [{ producto: "pan", hecho: false }];

localStorage.setItem("compra", JSON.stringify(compra));     // '[{"producto":"pan","hecho":false}]'
const leida = JSON.parse(localStorage.getItem("compra"));   // de nuevo un array de objetos
```

Al leer hay que ser defensivo en tres casos:

1. **Primera visita:** `getItem` devuelve `null`. Solo entonces se usan los datos por defecto.
2. **Lista vacía a propósito:** si el usuario lo borró todo, está guardado `"[]"`. Hay que respetarlo: no deben volver las tareas de ejemplo.
3. **Datos estropeados:** si alguien edita el valor en DevTools, `JSON.parse` lanza un `SyntaxError` y, sin `try / catch`, la aplicación se queda en blanco.

> **Qué NO se guarda en localStorage**
> Cualquier script que se ejecute en la página puede leerlo. Nunca guardes contraseñas ni tokens de sesión (JWT): si la web sufre un fallo XSS, se los llevan. En aplicaciones reales la sesión viaja en cookies `HttpOnly`, que gestiona el servidor y no son accesibles desde JavaScript. `sessionStorage` tiene la misma API que `localStorage`, pero se borra al cerrar la pestaña.

### En tu proyecto

1. Crea `src/storage.js`. Es el único archivo que habla con `localStorage`. Usa la clave `"gestor_tareas_v1"` y exporta:
   - `cargarTareas(tareasPorDefecto)`: cumple los tres casos de arriba. Si lo leído no es un array (`Array.isArray`), también devuelve las tareas por defecto.
   - `guardarTareas(tareas)`.
2. En `estado.js`, saca tus tareas de ejemplo a una constante `tareasIniciales` y usa `tareas: cargarTareas(tareasIniciales)`.
3. En `main.js`, crea la función `actualizarTareas(nuevasTareas)`. A partir de ahora es el único sitio donde se escribe `estado.tareas = …`:
   - Reasigna `estado.tareas`.
   - Hace la comprobación de «la etiqueta elegida ya no existe» del Paso 4 (muévela aquí).
   - Llama a `guardarTareas` y después a `render()`.
4. Sustituye todos los `estado.tareas = …; render();` (añadir, completar, borrar, borrar completadas) por llamadas a `actualizarTareas(…)`.

> **El puente hacia React**
> Sin `actualizarTareas`, cada listener tendría que acordarse de tres cosas: cambiar el estado, guardar y repintar. Si en uno se olvida guardar, ese cambio se pierde al recargar y cuesta mucho encontrar por qué. Con una única puerta de entrada, no se puede olvidar. En React tendrás exactamente esto: `setTareas(nuevasTareas)` actualiza el estado y repinta la pantalla.

**Comprueba:**

- Añade, completa y borra tareas, y pulsa F5: todo sigue igual. En Application ves el JSON de la clave `gestor_tareas_v1`.
- Usa un filtro o una búsqueda: el valor guardado no cambia, porque filtrar no es borrar.
- Borra todas las tareas y pulsa F5: la lista sigue vacía.
- En Application, cambia el valor por `[{roto` y pulsa F5: arranca con las tareas iniciales, sin errores en consola.
- Busca `estado.tareas =` en tu proyecto (Ctrl+Shift+F): solo aparece dentro de `actualizarTareas`.

## Paso 7 · Preferencias persistentes y «Vaciar todo» (por tu cuenta)

**Objetivo:** al recargar se conservan también el tema, el filtro por estado y «Pendientes primero». Y se puede vaciar la lista entera, pidiendo confirmación.

### Requisitos

- **Tema.**
  - Se guarda en la clave `"gestor_tema_v1"` (`"oscuro"` o `"claro"`) tanto con el botón como con Escape.
  - Al arrancar, la página aparece con el tema guardado y con el texto correcto en el botón.
  - Pista: una función `aplicarTema(esOscuro)` que ponga la clase y el texto del botón te sirve para los tres casos. `document.body.classList.toggle("oscuro", esOscuro)` pone la clase si el segundo argumento es `true` y la quita si es `false`.
- **Preferencias de filtros.**
  - En `storage.js`, añade `cargarPreferencias()` y `guardarPreferencias(preferencias)` con la clave `"gestor_preferencias_v1"`. Guardan un solo objeto `{ filtro, pendientesPrimero }`. Si no hay nada guardado o el JSON está estropeado, la carga devuelve `{ filtro: "todas", pendientesPrimero: false }`.
  - En `estado.js`, los valores iniciales de `filtro` y `pendientesPrimero` salen de `cargarPreferencias()`.
  - En `main.js`, antes del primer `render()`, pon `selectFiltro.value` y `chkPendientesPrimero.checked` de acuerdo con el estado. Si no lo haces, el estado y la pantalla no coinciden.
  - Guarda las preferencias cada vez que cambien, también al pulsar «Limpiar filtros».
  - Reflexiona y responde en un comentario de `storage.js`: ¿por qué no guardamos la búsqueda ni el filtro por etiqueta?
- **«Vaciar todo».** Añade a `.acciones` un `<button id="btn-vaciar" type="button">🗑️ Vaciar todo</button>`.
  - Pide confirmación con `confirm("¿Seguro que quieres borrar todas las tareas?")`, que devuelve `true` o `false`. Si el usuario acepta, vacía la lista con `actualizarTareas`.
  - El botón está deshabilitado cuando no hay tareas, igual que «Borrar completadas» cuando no hay completadas.

**Comprueba:**

- Modo oscuro + F5 → sigue oscuro y el botón dice «☀️ Modo claro». Escape + F5 → sigue claro.
- «Pendientes» + casilla marcada + F5 → el desplegable, la casilla y la lista coinciden.
- «Vaciar todo» → «Cancelar» no borra nada; «Aceptar» vacía la lista. F5 → sigue vacía y los dos botones de limpieza están deshabilitados.

## Paso 8 · Depuración final: cuatro fallos silenciosos

**Objetivo:** reconocer por sus síntomas los fallos típicos de esta unidad. Ninguno da un error rojo al cargar la página, pero todos estropean la aplicación. Saber explicarlos es justo lo que te pediremos en la defensa.

### Qué hacer

1. Asegúrate de que todo funciona bien tras el Paso 7 antes de empezar (guarda los archivos abiertos en el editor y, si quieres volver rápido, deja comentadas tus líneas originales antes de sustituirlas).
2. Introduce temporalmente estos cuatro cambios en tu código. Uno de ellos tiene dos problemas.

**Fallo 1, en `storage.js`:** sustituye tu `cargarTareas` por esta versión.

```js
export function cargarTareas(tareasPorDefecto) {
  const guardado = localStorage.getItem("gestor_tareas_v1");
  if (!guardado || guardado === "[]") {
    return tareasPorDefecto;
  }
  return JSON.parse(guardado);
}
```

**Fallo 2, en `tareas.js`:** en `validarNuevaTarea`, comprueba `!REGEX_ETIQUETA.test(etiquetaLimpia)` sin comprobar antes que la etiqueta no esté vacía.

**Fallos 3 y 4, en `main.js`:** sustituye los listeners de `selectFiltro` y `chkPendientesPrimero` por estos (importa `filtrarTareas` si hace falta):

```js
selectFiltro.addEventListener("change", (e) => {
  estado.filtro = e.target.value;
  estado.tareas = filtrarTareas(estado.tareas, { filtro: estado.filtro });
  render();
});

chkPendientesPrimero.addEventListener("change", (e) => {
  estado.pendientesPrimero = e.target.value;
  render();
});
```

3. Prueba la aplicación así:
   1. Añade una tarea dejando la etiqueta vacía.
   2. Pasa el filtro de «Pendientes» a «Todas».
   3. Marca y desmarca «Pendientes primero».
   4. Vacía la lista y pulsa F5.
   5. Escribe `[{roto` en la clave de tareas y pulsa F5.
4. Arregla los fallos de uno en uno. Encima de cada arreglo deja un comentario con: (a) el síntoma que veías y (b) qué línea lo provocaba y por qué.

**Comprueba:** todas las pruebas de los pasos 1 a 7 vuelven a funcionar, con tus comentarios explicativos encima de cada arreglo.

## Entrega de la v1

Guarda, etiqueta la versión y súbela:

```bash
git add .
git commit -m "feat: gestor de tareas v1"
git tag v1
git push origin main
git push origin v1
```

Entrega en Moodle el enlace a tu repositorio.

**Defensa (2 minutos):** explicarás una parte de tu código y harás un cambio pequeño en directo. Ejemplos:

- Exigir 5 caracteres como mínimo.
- Guardar también la búsqueda.
- Añadir un botón «Restaurar tareas iniciales».
- Mostrar las completadas primero.

## Mandamientos de DOM (III) y localStorage

1. **`input` para respuesta inmediata, `change` para selecciones confirmadas.** Se lee `.value` en textos y `<select>`, y `.checked` en casillas.
2. **Filtrar no es borrar.** `estado.tareas` es la lista maestra; las tareas visibles se calculan en `render()` con funciones puras (`.filter()`, `.toSorted()`).
3. **El estado y la pantalla deben coincidir.** Si cambias un valor del estado por código (al arrancar o al limpiar filtros), actualiza también el control que lo muestra.
4. **Valida con lógica pura y enseña los errores junto a cada campo.** Comprueba y limpia los datos en funciones puras (con una expresión regular anclada con `^...$` cuando la regla sea de formato) y lleva la clase `invalido` y el foco al primer error en la pantalla.
5. **localStorage solo guarda texto.** Usa `JSON.stringify` al guardar y `JSON.parse` dentro de `try / catch` al leer, y distingue `null` (no hay nada guardado) de `"[]"` (lista vacía).
6. **Una sola puerta para cambiar los datos:** `actualizarTareas()` hoy, `setTareas()` en React.
7. **Nunca guardes secretos en localStorage.** Sirve para preferencias y datos de la interfaz; la sesión va en cookies `HttpOnly`.
