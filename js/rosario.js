/* Santo Rosario - JavaScript compatible con Safari iOS 15 (sin Array.at, Object.hasOwn, etc.) */
(function () {
  "use strict";

  /* ---------- Textos tradicionales de las oraciones ---------- */
  var ORACIONES = {
    senal: {
      nombre: "Por la señal de la Santa Cruz",
      texto: "Por la señal de la Santa Cruz, de nuestros enemigos líbranos, Señor, Dios nuestro. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén."
    },
    credo: {
      nombre: "Credo (Símbolo de los Apóstoles)",
      texto: "Creo en Dios, Padre todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén."
    },
    padre: {
      nombre: "Padre Nuestro",
      texto: "Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén."
    },
    ave: {
      nombre: "Avemaría",
      texto: "Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén."
    },
    gloria: {
      nombre: "Gloria",
      texto: "Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén."
    },
    fatima: {
      nombre: "Oh Jesús mío",
      texto: "Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia. Amén."
    },
    salve: {
      nombre: "Salve",
      texto: "Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando, en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro, muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce Virgen María! Ruega por nosotros, santa Madre de Dios, para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo. Amén."
    }
  };

  /* ---------- Grupos de misterios ---------- */
  var GRUPOS = {
    gozosos: {
      nombre: "Misterios Gozosos",
      dias: "Lunes y sábado",
      misterios: [
        "La Encarnación del Hijo de Dios (La Anunciación)",
        "La Visitación de Nuestra Señora a su prima Santa Isabel",
        "El Nacimiento del Hijo de Dios en Belén",
        "La Presentación de Jesús en el Templo",
        "El Niño Jesús perdido y hallado en el Templo"
      ]
    },
    dolorosos: {
      nombre: "Misterios Dolorosos",
      dias: "Martes y viernes",
      misterios: [
        "La Oración de Jesús en el Huerto de Getsemaní",
        "La Flagelación del Señor",
        "La Coronación de Espinas",
        "Jesús con la Cruz a cuestas camino del Calvario",
        "La Crucifixión y Muerte de Nuestro Señor Jesucristo"
      ]
    },
    gloriosos: {
      nombre: "Misterios Gloriosos",
      dias: "Miércoles y domingo",
      misterios: [
        "La Resurrección del Señor",
        "La Ascensión del Señor a los Cielos",
        "La Venida del Espíritu Santo sobre los Apóstoles",
        "La Asunción de la Santísima Virgen María a los Cielos",
        "La Coronación de María Santísima como Reina y Señora de todo lo creado"
      ]
    },
    luminosos: {
      nombre: "Misterios Luminosos",
      dias: "Jueves",
      misterios: [
        "El Bautismo de Jesús en el Jordán",
        "La Autorrevelación de Jesús en las Bodas de Caná",
        "El Anuncio del Reino de Dios invitando a la conversión",
        "La Transfiguración del Señor",
        "La Institución de la Eucaristía"
      ]
    }
  };

  /* Día de la semana según Date.getDay(): 0 = domingo ... 6 = sábado */
  var GRUPO_POR_DIA = ["gloriosos", "gozosos", "dolorosos", "gloriosos", "luminosos", "dolorosos", "gozosos"];

  var NOMBRES_DIA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var NOMBRES_MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
    "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var ORDINALES = ["Primer", "Segundo", "Tercer", "Cuarto", "Quinto"];

  /* ---------- Utilidades de almacenamiento (pueden fallar en modo privado) ---------- */
  function leer(clave) {
    try { return window.localStorage.getItem(clave); } catch (e) { return null; }
  }
  function guardar(clave, valor) {
    try { window.localStorage.setItem(clave, valor); } catch (e) { /* ignorar */ }
  }
  function borrar(clave) {
    try { window.localStorage.removeItem(clave); } catch (e) { /* ignorar */ }
  }

  function escapar(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function claveFecha(d) {
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  /* ---------- Tamaño de letra ---------- */
  var TAMANOS = [19, 22, 25, 28, 31];
  var TAMANO_INICIAL = 1; /* 22px */
  var indiceTamano = TAMANO_INICIAL;

  function aplicarTamano() {
    document.documentElement.style.fontSize = TAMANOS[indiceTamano] + "px";
    document.getElementById("btn-menos").disabled = (indiceTamano === 0);
    document.getElementById("btn-mas").disabled = (indiceTamano === TAMANOS.length - 1);
    guardar("rosario-tamano", String(indiceTamano));
  }

  function iniciarTamano() {
    var guardado = parseInt(leer("rosario-tamano"), 10);
    if (!isNaN(guardado) && guardado >= 0 && guardado < TAMANOS.length) {
      indiceTamano = guardado;
    }
    aplicarTamano();
    document.getElementById("btn-menos").addEventListener("click", function () {
      if (indiceTamano > 0) { indiceTamano--; aplicarTamano(); }
    });
    document.getElementById("btn-mas").addEventListener("click", function () {
      if (indiceTamano < TAMANOS.length - 1) { indiceTamano++; aplicarTamano(); }
    });
  }

  /* ---------- Marcas de las Avemarías (se guardan por día y grupo) ---------- */
  var fechaActual = "";
  var grupoActual = "";

  function claveMarcas() {
    return "rosario-marcas-" + fechaActual + "-" + grupoActual;
  }

  function leerMarcas() {
    var raw = leer(claveMarcas());
    var marcas = {};
    if (raw) {
      try { marcas = JSON.parse(raw) || {}; } catch (e) { marcas = {}; }
    }
    return marcas;
  }

  /* ---------- Construcción del contenido ---------- */
  // Primera frase del Avemaría: el texto completo solo aparece una vez, al inicio.
  var AVE_CORTA = "Dios te salve, María, llena eres de gracia\u2026";

  function htmlOracion(o, nombreAlterno) {
    return '<div class="oracion">' +
      '<p class="oracion-nombre">' + escapar(nombreAlterno || o.nombre) + '</p>' +
      '<p>' + escapar(o.texto) + '</p>' +
      '</div>';
  }

  function htmlAve(misterioIdx, aveIdx, marcas) {
    var id = misterioIdx + "-" + aveIdx;
    var hecha = !!marcas[id];
    return '<button type="button" class="ave' + (hecha ? " hecha" : "") + '" data-ave="' + id + '"' +
      ' aria-pressed="' + (hecha ? "true" : "false") + '"' +
      ' aria-label="Avemaría ' + aveIdx + ' de 10. Toca para marcarla.">' +
      '<span class="ave-num" aria-hidden="true">' + (hecha ? "\u2713" : String(aveIdx)) + '</span>' +
      '<span class="ave-texto">' + escapar(AVE_CORTA) + '</span>' +
      '</button>';
  }

  function pintarInicioYFinal() {
    var inicio = htmlOracion(ORACIONES.senal) +
      htmlOracion(ORACIONES.credo) +
      htmlOracion(ORACIONES.padre);
    for (var i = 1; i <= 3; i++) {
      inicio += (i === 1) ? htmlOracion(ORACIONES.ave, "Avemaría " + i)
        : htmlOracion({ texto: AVE_CORTA }, "Avemaría " + i);
    }
    inicio += htmlOracion(ORACIONES.gloria);
    document.getElementById("inicio-contenido").innerHTML = inicio;

    document.getElementById("final-contenido").innerHTML =
      htmlOracion(ORACIONES.salve) + htmlOracion(ORACIONES.senal);
  }

  function pintarGrupo(clave) {
    var grupo = GRUPOS[clave];
    if (!grupo) { return; }
    grupoActual = clave;
    var marcas = leerMarcas();
    var html = "";
    for (var m = 0; m < grupo.misterios.length; m++) {
      var n = m + 1;
      html += '<section class="misterio" id="misterio-' + n + '">';
      html += '<p class="misterio-num">' + ORDINALES[m] + ' Misterio</p>';
      html += '<h2 class="misterio-titulo">' + escapar(grupo.misterios[m]) + '</h2>';
      html += htmlOracion(ORACIONES.padre);
      html += '<div class="oracion"><p class="oracion-nombre">Diez Avemarías</p>' +
        '<p class="aves-ayuda">Si quieres, toca cada Avemaría cuando la reces para marcarla y no perder la cuenta.</p>';
      for (var a = 1; a <= 10; a++) {
        html += htmlAve(n, a, marcas);
      }
      html += '</div>';
      html += htmlOracion(ORACIONES.gloria);
      html += htmlOracion(ORACIONES.fatima);
      html += '</section>';
    }
    document.getElementById("misterios").innerHTML = html;

    var botones = document.querySelectorAll(".btn-grupo");
    for (var b = 0; b < botones.length; b++) {
      botones[b].setAttribute("aria-pressed", botones[b].getAttribute("data-grupo") === clave ? "true" : "false");
    }
    var hoy = GRUPO_POR_DIA[new Date().getDay()];
    document.getElementById("btn-volver-hoy").hidden = (clave === hoy);
  }

  function pintarEncabezado() {
    var hoy = new Date();
    var grupo = GRUPOS[GRUPO_POR_DIA[hoy.getDay()]];
    fechaActual = claveFecha(hoy);
    document.getElementById("fecha").textContent =
      capitalizar(NOMBRES_DIA[hoy.getDay()]) + ", " + hoy.getDate() + " de " +
      NOMBRES_MES[hoy.getMonth()] + " de " + hoy.getFullYear();
    document.getElementById("misterio-hoy").textContent = grupo.nombre;
    document.getElementById("dias").textContent = "Se rezan: " + grupo.dias.toLowerCase();
    document.title = "Santo Rosario · " + grupo.nombre;
  }

  function capitalizar(t) {
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /* ---------- Eventos ---------- */
  function iniciarEventos() {
    var botones = document.querySelectorAll(".btn-grupo");
    for (var b = 0; b < botones.length; b++) {
      botones[b].addEventListener("click", function () {
        pintarGrupo(this.getAttribute("data-grupo"));
        var destino = document.getElementById("misterios");
        if (destino && destino.scrollIntoView) { destino.scrollIntoView(); }
      });
    }

    document.getElementById("btn-volver-hoy").addEventListener("click", function () {
      pintarGrupo(GRUPO_POR_DIA[new Date().getDay()]);
      window.scrollTo(0, 0);
    });

    /* Marcar / desmarcar Avemarías (delegación de eventos) */
    document.getElementById("misterios").addEventListener("click", function (ev) {
      var el = ev.target;
      while (el && el !== this && !(el.classList && el.classList.contains("ave"))) {
        el = el.parentNode;
      }
      if (!el || el === this) { return; }
      var id = el.getAttribute("data-ave");
      var marcas = leerMarcas();
      var hecha = !marcas[id];
      if (hecha) { marcas[id] = 1; } else { delete marcas[id]; }
      guardar(claveMarcas(), JSON.stringify(marcas));
      if (hecha) { el.classList.add("hecha"); } else { el.classList.remove("hecha"); }
      el.setAttribute("aria-pressed", hecha ? "true" : "false");
      var num = el.querySelector(".ave-num");
      if (num) { num.textContent = hecha ? "\u2713" : id.split("-")[1]; }
    });

    document.getElementById("btn-reiniciar").addEventListener("click", function () {
      borrar(claveMarcas());
      pintarGrupo(grupoActual);
    });

    var subir = document.getElementById("btn-subir");
    subir.addEventListener("click", function () {
      window.scrollTo(0, 0);
    });
    function actualizarSubir() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (y > 500) { subir.classList.add("visible"); } else { subir.classList.remove("visible"); }
    }
    window.addEventListener("scroll", actualizarSubir, false);
    actualizarSubir();

    /* Si la página quedó abierta y cambia el día, actualizar el misterio */
    function revisarCambioDeDia() {
      if (claveFecha(new Date()) !== fechaActual) {
        var viendoElDeHoy = (grupoActual === GRUPO_POR_DIA[new Date(fechaActual.replace(/-/g, "/")).getDay()]);
        pintarEncabezado();
        /* Si estaba viendo el misterio de hoy, pasar al del nuevo día; si eligió otro, conservarlo */
        pintarGrupo(viendoElDeHoy ? GRUPO_POR_DIA[new Date().getDay()] : grupoActual);
      }
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { revisarCambioDeDia(); }
    });
    window.addEventListener("pageshow", revisarCambioDeDia);
    setInterval(revisarCambioDeDia, 60000);
  }

  function iniciar() {
    iniciarTamano();
    pintarEncabezado();
    pintarInicioYFinal();
    pintarGrupo(GRUPO_POR_DIA[new Date().getDay()]);
    iniciarEventos();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
