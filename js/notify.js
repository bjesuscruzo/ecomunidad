document.addEventListener("DOMContentLoaded", () => {
    cargarNotificaciones();
});

/* =========================
   CARGAR NOTIFICACIONES
========================= */
function cargarNotificaciones() {

    const correo = localStorage.getItem("correoSesion") || localStorage.getItem("correo");
    if (!correo) {
        console.warn("No hay correo en sesión");
        return;
    }

    fetch(API_BASE_URL + "apiU.php?api=verNotificaciones", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: "correo=" + encodeURIComponent(correo)
    })
    .then(res => res.json())
    .then(data => {
        console.log("Respuesta API:", data); // 👈 DEBUG
        if (!data.status) {
            mostrarVacio();
            actualizarContador(0);
            return;
        }

        renderNotificaciones(data.notificaciones);
        contarNoLeidas(data.notificaciones);
    })
    .catch(err => console.error("Error:", err));
}

/* =========================
   RENDER NOTIFICACIONES
========================= */
function renderNotificaciones(notificaciones) {

    const lista = document.getElementById("listaNotificaciones");
    lista.innerHTML = "";

    if (notificaciones.length === 0) {
        mostrarVacio();
        return;
    }

    notificaciones.forEach(n => {

        const item = document.createElement("div");
        item.className = "item-notificacion" + (n.leido == 0 ? " no-leida" : "");

        item.innerHTML = `
            <img src="${iconoPorMensaje(n.mensaje)}" class="icono-noti">
            <div class="texto-noti">
                <h3>${tituloPorMensaje(n.mensaje)}</h3>
                <p>${n.mensaje}</p>
            </div>
        `;

      item.addEventListener("click", () => {
    eliminarNotificacion(n.id_notificacion);
    redirigirPorMensaje(n.mensaje);
});


        lista.appendChild(item);
    });
}

/* =========================
   ICONOS POR PALABRAS CLAVE
========================= */
function iconoPorMensaje(mensaje) {
    mensaje = mensaje.toLowerCase();

    if (mensaje.includes("publicó") || mensaje.includes("publicacion")) {
        return "img/noti.svg";
    }
    if (mensaje.includes("evento") || mensaje.includes("registrado")) {
        return "img/calendario.svg";
    }
    if (mensaje.includes("reto") || mensaje.includes("desafío")) {
        return "img/medalla.svg";
    }
    if (mensaje.includes("perfil") || mensaje.includes("actualizó")) {
        return "img/actualizar.svg";
    }

    return "img/noti.svg";
}

/* =========================
   TITULO SEGÚN MENSAJE
========================= */
function tituloPorMensaje(mensaje) {
    mensaje = mensaje.toLowerCase();

    if (mensaje.includes("publicó")) return "Nueva publicación";
    if (mensaje.includes("evento")) return "Próximo evento";
    if (mensaje.includes("reto")) return "Nuevo reto";
    if (mensaje.includes("perfil")) return "Perfil actualizado";

    return "Notificación";
}

/* =========================
   REDIRECCIÓN POR TIPO
========================= */
function redirigirPorMensaje(mensaje) {
    mensaje = mensaje.toLowerCase();

    if (mensaje.includes("publicó")) {
        window.location.href = "publicaciones.html";
    }
    else if (mensaje.includes("evento")) {
        window.location.href = "eventos.html";
    }
    else if (mensaje.includes("reto")) {
        window.location.href = "retos.html";
    }
    else if (mensaje.includes("perfil")) {
        window.location.href = "perfil.html";
    }
}

/* =========================
   MARCAR COMO LEÍDA (BD)
========================= */
function marcarComoLeida(idNotificacion) {

    const correo = localStorage.getItem("correoSesion") || localStorage.getItem("correo");
    if (!correo) return;

    fetch(API_BASE_URL + "apiU.php?api=marcarLeida", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: 
            "id=" + encodeURIComponent(idNotificacion) +
            "&correo=" + encodeURIComponent(correo)
    })
    .then(() => cargarNotificaciones());
}



/* =========================
   CONTADOR 🔔
========================= */
function contarNoLeidas(notificaciones) {
    const total = notificaciones.filter(n => n.leido == 0).length;
    actualizarContador(total);
}

function actualizarContador(total) {
    const badge = document.getElementById("contadorNotificaciones");

    if (!badge) return;

    if (total > 0) {
        badge.style.display = "flex";
        badge.textContent = total;
    } else {
        badge.style.display = "none";
    }
}

/* =========================
   VACÍO
========================= */
function mostrarVacio() {
    document.getElementById("listaNotificaciones").innerHTML = `
        <p class="sin-notificaciones">No tienes notificaciones</p>
    `;
}
function eliminarNotificacion(idNotificacion) {

    const correo = localStorage.getItem("correoSesion") || localStorage.getItem("correo");
    if (!correo) return;

    fetch(API_BASE_URL + "apiU.php?api=eliminarNotificacion", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body:
            "id_notificacion=" + encodeURIComponent(idNotificacion) +
            "&correo=" + encodeURIComponent(correo)
    })
    .then(() => cargarNotificaciones())
    .catch(err => console.error("Error al eliminar notificación:", err));
}
