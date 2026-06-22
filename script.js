const niveles = {
  "🟢 Fácil": {
    min: 1,
    max: 20,
    tiempo: 60,
    operaciones: ["suma", "resta"]
  },
  "🟡 Medio": {
    min: 5,
    max: 50,
    tiempo: 50,
    operaciones: ["suma", "resta", "multiplicacion"]
  },
  "🔴 Difícil": {
    min: 10,
    max: 100,
    tiempo: 40,
    operaciones: ["suma", "resta", "multiplicacion", "division"]
  },
  "💀 Extremo": {
    min: 10,
    max: 200,
    tiempo: 30,
    operaciones: ["suma", "resta", "multiplicacion", "division"]
  }
};

const rangos = [
  { nombre: "NOVATO", limite: 0, color: "#A78BFA" },
  { nombre: "MENTE RÁPIDA", limite: 3, color: "#22D3EE" },
  { nombre: "CEREBRO PRO", limite: 5, color: "#F472B6" },
  { nombre: "GENIO", limite: 7, color: "#FACC15" },
  { nombre: "LEYENDA", limite: 10, color: "#34D399" }
];

const rondaCard = document.getElementById("rondaCard");
const rangoCard = document.getElementById("rangoCard");
const tiempoCard = document.getElementById("tiempoCard");
const jugadorCard = document.getElementById("jugadorCard");
const mensaje = document.getElementById("mensaje");
const operacion = document.getElementById("operacion");
const respuestaInput = document.getElementById("respuestaInput");
const xpBar = document.getElementById("xpBar");
const timeBar = document.getElementById("timeBar");
const nombreInput = document.getElementById("nombreInput");
const nivelSelect = document.getElementById("nivelSelect");
const btnIniciar = document.getElementById("btnIniciar");
const btnVerificar = document.getElementById("btnVerificar");
const btnPausar = document.getElementById("btnPausar");

let activo = false;
let pausado = false;
let aciertos = 0;
let resultadoActual = null;
let primeraOperacion = true;
let tiempoRestante = 60;
let timer = null;

function aleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function configActual() {
  return niveles[nivelSelect.value];
}

function obtenerRango(aciertos) {
  let actual = rangos[0];

  for (const rango of rangos) {
    if (aciertos >= rango.limite) actual = rango;
  }

  return actual;
}

function actualizarProgreso() {
  const xp = Math.min(aciertos * 10, 100);
  const rango = obtenerRango(aciertos);

  rondaCard.textContent = `${aciertos}/10`;
  rangoCard.textContent = rango.nombre;
  rangoCard.style.color = rango.color;
  xpBar.style.width = `${xp}%`;
}

function actualizarTiempoVisual() {
  const maxTiempo = configActual().tiempo;
  const porcentaje = (tiempoRestante / maxTiempo) * 100;
  timeBar.style.width = `${porcentaje}%`;
  tiempoCard.textContent = String(tiempoRestante);
}

function divisoresValidos(numero) {
  return [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((d) => numero % d === 0);
}

function generarNuevaOperacion() {
  const config = configActual();
  const mn = config.min;
  const mx = config.max;

  if (primeraOperacion) {
    const a = aleatorio(mn, mx);
    const b = aleatorio(mn, mx);

    operacion.textContent = `${a} + ${b}`;
    resultadoActual = a + b;
    primeraOperacion = false;
  } else {
    const acumulado = resultadoActual;
    const tipo = config.operaciones[aleatorio(0, config.operaciones.length - 1)];

    if (tipo === "suma") {
      const b = aleatorio(mn, mx);
      operacion.textContent = `+ ${b}`;
      resultadoActual = acumulado + b;
    } else if (tipo === "resta") {
      if (acumulado <= 1) {
        const b = aleatorio(1, mx);
        operacion.textContent = `+ ${b}`;
        resultadoActual = acumulado + b;
      } else {
        const b = aleatorio(1, Math.min(mx, acumulado));
        operacion.textContent = `- ${b}`;
        resultadoActual = acumulado - b;
      }
    } else if (tipo === "multiplicacion") {
      const b = aleatorio(2, 10);
      operacion.textContent = `× ${b}`;
      resultadoActual = acumulado * b;
    } else if (tipo === "division") {
      const divisores = divisoresValidos(acumulado);

      if (divisores.length > 0) {
        const b = divisores[aleatorio(0, divisores.length - 1)];
        operacion.textContent = `÷ ${b}`;
        resultadoActual = acumulado / b;
      } else {
        const b = aleatorio(1, 10);
        operacion.textContent = `+ ${b}`;
        resultadoActual = acumulado + b;
      }
    }
  }

  respuestaInput.value = "";
  respuestaInput.focus();
}

function iniciar() {
  activo = true;
  pausado = false;
  aciertos = 0;
  resultadoActual = null;
  primeraOperacion = true;

  const nombre = nombreInput.value.trim() || "Jugador";
  jugadorCard.textContent = nombre.toUpperCase();

  mensaje.textContent = "JUEGO INICIADO · RONDA 1/10";

  respuestaInput.disabled = false;
  btnVerificar.disabled = false;
  btnPausar.textContent = "⏸ PAUSAR";

  tiempoRestante = configActual().tiempo;
  actualizarProgreso();
  actualizarTiempoVisual();
  generarNuevaOperacion();

  clearInterval(timer);
  timer = setInterval(actualizarTiempo, 1000);
}

function pausarReanudar() {
  if (!activo && !pausado) return;

  if (pausado) {
    activo = true;
    pausado = false;
    mensaje.textContent = "JUEGO REANUDADO";
    btnPausar.textContent = "⏸ PAUSAR";
    respuestaInput.disabled = false;
    btnVerificar.disabled = false;
    clearInterval(timer);
    timer = setInterval(actualizarTiempo, 1000);
  } else {
    activo = false;
    pausado = true;
    mensaje.textContent = "JUEGO PAUSADO";
    btnPausar.textContent = "▶ CONTINUAR";
    respuestaInput.disabled = true;
    btnVerificar.disabled = true;
    clearInterval(timer);
  }
}

function actualizarTiempo() {
  if (!activo) return;

  tiempoRestante -= 1;
  actualizarTiempoVisual();

  if (tiempoRestante <= 0) {
    finalizar("GAME OVER", `RONDAS COMPLETADAS: ${aciertos}/10`);
  }
}

function verificar() {
  if (!activo) return;

  const respuesta = Number(respuestaInput.value);

  if (respuestaInput.value.trim() === "" || Number.isNaN(respuesta)) {
    mensaje.textContent = "INTRODUCE UN NÚMERO VÁLIDO";
    return;
  }

  if (respuesta === resultadoActual) {
    aciertos += 1;
    actualizarProgreso();

    if (aciertos >= 10) {
      finalizar("VICTORIA", `${jugadorCard.textContent} GANÓ EN 10 RONDAS`);
      return;
    }

    mensaje.textContent = `CORRECTO · RONDA ${aciertos + 1}/10`;
    generarNuevaOperacion();
  } else {
    mensaje.textContent = "INCORRECTO · INTENTA OTRA VEZ";
    respuestaInput.value = "";
    respuestaInput.focus();
  }
}

function finalizar(textoOperacion, textoMensaje) {
  activo = false;
  pausado = false;
  clearInterval(timer);

  operacion.textContent = textoOperacion;
  mensaje.textContent = textoMensaje;
  respuestaInput.disabled = true;
  btnVerificar.disabled = true;
  btnPausar.textContent = "⏸ PAUSAR";
}

function resetNivel() {
  if (activo || pausado) return;
  tiempoRestante = configActual().tiempo;
  actualizarTiempoVisual();
}

btnIniciar.addEventListener("click", iniciar);
btnPausar.addEventListener("click", pausarReanudar);
btnVerificar.addEventListener("click", verificar);
respuestaInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") verificar();
});
nivelSelect.addEventListener("change", resetNivel);

resetNivel();
actualizarProgreso();
