/* ============================================
   Proyecto: Página web "Tu conexión hacia ti"
   Nombre: Dana Yareli Márquez Ortega
   Carrera: Mercadotecnia
   Descripción: Proyecto de página web, desde el tema 1
   redactado en clase hasta finalizar.
   Este archivo (funciones.js) solo tiene el juego de
   arrastrar los diálogos a su contenedor.
   ============================================ */
/* ==========================================================
   TU CONEXIÓN HACIA TI — Funciones
   La página es una maqueta visual: los botones solo tienen
   animación y no hacen nada al presionarlos.
   Lo único funcional es el juego de arrastrar diálogos
   a su contenedor (y su botón de jugar otra vez).
   ========================================================== */

/* ---------- Arrastrar diálogos a su contenedor ---------- */
const frases = document.querySelectorAll(".frase");
const zonas = document.querySelectorAll(".zona");
const cajaFrases = document.getElementById("frases");
const mensajeJuego = document.getElementById("mensajeJuego");
let aciertos = 0;

frases.forEach(function (frase) {
  frase.addEventListener("pointerdown", function (evento) {
    if (frase.classList.contains("colocada")) return; // ya está en su lugar

    // Guardamos dónde estaba la frase para poder regresarla
    const lugarOriginal = document.createElement("span");
    frase.parentNode.insertBefore(lugarOriginal, frase);

    // La frase empieza a seguir al mouse o al dedo
    const caja = frase.getBoundingClientRect();
    const diferenciaX = evento.clientX - caja.left;
    const diferenciaY = evento.clientY - caja.top;
    frase.style.width = caja.width + "px";
    frase.style.position = "fixed";
    frase.style.left = caja.left + "px";
    frase.style.top = caja.top + "px";
    frase.classList.add("arrastrando");

    function mover(eventoMover) {
      frase.style.left = (eventoMover.clientX - diferenciaX) + "px";
      frase.style.top = (eventoMover.clientY - diferenciaY) + "px";
      // En celular, si llevas la frase a la orilla de arriba o de abajo,
      // la página baja o sube solita para que alcances todos los contenedores
      if (eventoMover.clientY < 70) {
        window.scrollBy({ top: -12, behavior: "instant" });
      } else if (eventoMover.clientY > window.innerHeight - 70) {
        window.scrollBy({ top: 12, behavior: "instant" });
      }
      // Resaltamos el contenedor que está debajo de la frase
      zonas.forEach(function (zona) {
        zona.classList.toggle("encima", estaEncima(frase, zona));
      });
    }

    function soltar(eventoSoltar) {
      document.removeEventListener("pointermove", mover);
      document.removeEventListener("pointerup", soltar);
      document.removeEventListener("pointercancel", soltar);
      zonas.forEach(function (zona) { zona.classList.remove("encima"); });

      // ¿En qué contenedor cayó la frase?
      // (si el arrastre se interrumpió, la frase solo regresa a su lugar)
      let zonaDestino = null;
      if (eventoSoltar.type !== "pointercancel") {
        zonas.forEach(function (zona) {
          if (estaEncima(frase, zona)) zonaDestino = zona;
        });
      }

      // Limpiamos los estilos de arrastre
      frase.classList.remove("arrastrando");
      frase.style.position = "";
      frase.style.left = "";
      frase.style.top = "";
      frase.style.width = "";

      if (zonaDestino && zonaDestino.dataset.zona === frase.dataset.respuesta) {
        // ¡Correcto! La frase se queda en su contenedor
        zonaDestino.appendChild(frase);
        frase.classList.add("colocada");
        lugarOriginal.remove();
        aciertos++;
        soltarCorazones(zonaDestino);
        actualizarMensaje();
      } else {
        // No era ahí: la frase regresa a su lugar con un temblorcito
        lugarOriginal.replaceWith(frase);
        frase.classList.add("temblar");
        setTimeout(function () { frase.classList.remove("temblar"); }, 450);
        if (zonaDestino) mensajeJuego.textContent = "Casi… prueba en otro contenedor ♡";
      }
    }

    document.addEventListener("pointermove", mover);
    document.addEventListener("pointerup", soltar);
    document.addEventListener("pointercancel", soltar);
  });
});

// Dice si el centro de la frase está dentro del contenedor
function estaEncima(frase, zona) {
  const f = frase.getBoundingClientRect();
  const z = zona.getBoundingClientRect();
  const centroX = f.left + f.width / 2;
  const centroY = f.top + f.height / 2;
  return centroX > z.left && centroX < z.right &&
         centroY > z.top && centroY < z.bottom;
}

function actualizarMensaje() {
  if (aciertos === frases.length) {
    mensajeJuego.textContent = "¡Lo lograste! Todas las frases están en su lugar 🎉♡";
  } else {
    mensajeJuego.textContent = "¡Muy bien! Llevas " + aciertos + " de " + frases.length + " frases en su lugar.";
  }
}

// Corazoncitos que suben cuando aciertas
function soltarCorazones(zona) {
  const caja = zona.getBoundingClientRect();
  for (let i = 0; i < 5; i++) {
    const corazon = document.createElement("span");
    corazon.textContent = "♡";
    corazon.className = "corazon-suelto";
    corazon.style.left = (caja.left + 20 + Math.random() * (caja.width - 40)) + "px";
    corazon.style.top = (caja.top + 30) + "px";
    document.body.appendChild(corazon);
    setTimeout(function () { corazon.remove(); }, 1150);
  }
}

// Botón para jugar otra vez: todas las frases regresan arriba
document.getElementById("reiniciar").addEventListener("click", function () {
  frases.forEach(function (frase) {
    frase.classList.remove("colocada");
    cajaFrases.appendChild(frase);
  });
  aciertos = 0;
  mensajeJuego.textContent = "Llevas 0 de " + frases.length + " frases en su lugar.";
});
