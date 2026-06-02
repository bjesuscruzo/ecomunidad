let eventos = [];

const container = document.getElementById("eventosContainer");
const filtro = document.getElementById("filtroCategoria");
const BASE_IMG = window.location.origin + "/";


/* =========================
   CARGAR EVENTOS
========================= */
function cargarEventos() {
    fetch(API_BASE_URL + "apiU.php?api=listar")
        .then(res => res.json())
        .then(respuesta => {
            eventos = respuesta.data || [];
            mostrarEventos(eventos);
        })
        .catch(err => {
            console.error(err);
            container.innerHTML = "<p>Error al cargar eventos</p>";
        });
}

/* =========================
   CREAR IMAGEN DINÁMICA
========================= */
function crearImagenEvento(tipo, titulo) {

    const tipoNormalizado = tipo
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const base = `${BASE_IMG}img/Pantalla de Eventos/${tipoNormalizado}`;
    const extensiones = ["jpg", "png", "webp", "jpeg"];

    const img = document.createElement("img");
    img.alt = titulo;

    let index = 0;

    function probar() {
        if (index >= extensiones.length) {
            img.src = `${BASE_IMG}img/Pantalla de Eventos/default.jpg`;
            return;
        }
        img.src = `${base}.${extensiones[index]}`;
        index++;
    }

    img.onerror = probar;
    probar();

    return img;
}

/* =========================
   MOSTRAR EVENTOS
========================= */
function mostrarEventos(lista) {
    container.innerHTML = "";

    if (!Array.isArray(lista) || lista.length === 0) {
        container.innerHTML = "<p>No hay eventos disponibles</p>";
        return;
    }

    lista.forEach(e => {

        const card = document.createElement("div");
        card.className = "event-card";

        /* Imagen */
        const imgBox = document.createElement("div");
        imgBox.className = "event-img";
        imgBox.appendChild(crearImagenEvento(e.tipo, e.titulo));

        /* Contenido */
        const body = document.createElement("div");
        body.className = "event-body";
        body.innerHTML = `
            <p class="event-title">${e.titulo}</p>

            <p class="event-info">
                <img src="${BASE_IMG}img/calendario.svg">
                ${e.fecha_inicio} - ${e.fecha_fin}
            </p>

            <p class="event-info">
                <strong>Tipo:</strong> ${e.tipo}
            </p>

            <div class="btn-row">
                <button class="btn btn-ver">Ver evento</button>
                <button class="btn btn-eliminar" onclick="eliminarEvento(${e.id_evento})">Eliminar</button>
                <button class="btn btn-asistir">Quiero asistir</button>

                
            </div>
        `;

        body.querySelector(".btn-ver")
            .addEventListener("click", () => verEvento(e));

        body.querySelector(".btn-asistir")
            .addEventListener("click", () => asistirEvento(e.id_evento));

        card.appendChild(imgBox);
        card.appendChild(body);
        container.appendChild(card);
    });
}

/* =========================
   FILTRO (por tipo)
========================= */
filtro?.addEventListener("change", () => {
    if (filtro.value === "Todos") {
        mostrarEventos(eventos);
    } else {
        mostrarEventos(eventos.filter(e => e.tipo === filtro.value));
    }
});

/* =========================
   MODAL
========================= */
function verEvento(e) {
    document.getElementById("modal").style.display = "flex";

    const imgModal = document.getElementById("modalImg");
    imgModal.replaceWith(crearImagenEvento(e.tipo, e.titulo));
    crearImagenEvento(e.tipo, e.titulo).id = "modalImg";

    document.getElementById("modalTitulo").innerText = e.titulo;
    document.getElementById("modalDesc").innerText = e.descripcion;
    document.getElementById("modalFecha").innerText =
        `📅 ${e.fecha_inicio} - ${e.fecha_fin}`;
}

function cerrarModal() {
    document.getElementById("modal").style.display = "none";
}

/* =========================
   ASISTENCIA
========================= */
function asistirEvento(eventoId) {
    const correo = localStorage.getItem("correoSesion");

    if (!correo) {
        alert("Debes iniciar sesión para registrarte");
        return;
    }

    let datos = new FormData();
    datos.append("correo", correo);

    fetch(API_BASE_URL + "apiU.php?api=consultarPorCorreo", {
        method: "POST",
        body: datos
    })
    .then(res => res.json())
    .then(data => {
        if (!data.msg || data.msg.length === 0) {
            alert("Usuario no encontrado");
            return;
        }
        verificarRegistro(data.msg[0].id_usuario, eventoId);
    });
}

function verificarRegistro(usuarioId, eventoId) {
    let datos = new FormData();
    datos.append("id_evento", eventoId);
    datos.append("id_usuario", usuarioId);

    fetch(API_BASE_URL + "apiU.php?api=verificarRegistroEvento", {
        method: "POST",
        body: datos
    })
    .then(res => res.json())
    .then(data => {
        if (data.existe) {
            alert("Ya estás registrado en este evento");
            return;
        }
        registrarEvento(usuarioId, eventoId);
    });
}

function registrarEvento(usuarioId, eventoId) {
    let datos = new FormData();
    datos.append("id_usuario", usuarioId);
    datos.append("id_evento", eventoId);

    fetch(API_BASE_URL + "apiU.php?api=registrarEvento", {
        method: "POST",
        body: datos
    })
    .then(res => res.json())
    .then(data => {
        alert(data.success ? "Registro exitoso 🎉" : "No se pudo registrar");
    });
}

function eliminarEvento(idEvento) {

  console.log("ID enviado:", idEvento);

  if (!confirm("¿Seguro que deseas eliminar este evento?")) {
    return;
  }

  let datos = new FormData();
  datos.append("id_evento", idEvento);

  fetch(API_BASE_URL + "ApiA.php?api=eliminarEvento", {
    method: "POST",
    body: datos
  })
  .then(res => res.json())   // 👈 MUY IMPORTANTE
  .then(data => {

    console.log("Respuesta:", data);

    if (data.success) {
      alert("Evento eliminado correctamente 🗑️");
      cargarEventos(); // recarga la lista
    } else {
      alert("No se pudo eliminar el evento");
    }

  })
  .catch(err => {
    console.error(err);
    alert("Error al eliminar el evento");
  });
}
/* =========================
   INICIAR
========================= */
document.addEventListener("DOMContentLoaded", cargarEventos);
