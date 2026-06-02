const modalEvento = document.getElementById("modalEvento");

/* =========================
   MODAL
========================= */
function abrirModalEvento() {
  modalEvento.classList.remove("hidden");
}

function cerrarModalEvento() {
  modalEvento.classList.add("hidden");
  limpiarFormularioEvento();
}

function limpiarFormularioEvento() {
  document.getElementById("evTitulo").value = "";
  document.getElementById("evDescripcion").value = "";
  document.getElementById("evCategoria").value = "";
  document.getElementById("evFechaInicio").value = "";
  document.getElementById("evFechaFin").value = "";
}

/* =========================
   CREAR EVENTO
========================= */
function crearEvento() {

  const titulo = document.getElementById("evTitulo").value.trim();
  const descripcion = document.getElementById("evDescripcion").value.trim();
  const tipo = document.getElementById("evCategoria").value;
  const fechaInicio = document.getElementById("evFechaInicio").value;
  const fechaFin = document.getElementById("evFechaFin").value;

  if (!titulo || !descripcion || !tipo || !fechaInicio || !fechaFin) {
    alert("⚠️ Todos los campos son obligatorios");
    return;
  }

  const correo = localStorage.getItem("correoSesion");
  if (!correo) {
    alert("Sesión no válida");
    return;
  }

  const formData = new FormData();
  formData.append("titulo", titulo);
  formData.append("descripcion", descripcion);
  formData.append("tipo", tipo);
  formData.append("fecha_inicio", fechaInicio);
  formData.append("fecha_fin", fechaFin);
  formData.append("id_tematica", 1);
  formData.append("correo", correo); // 🔥 CLAVE PARA NOTIFICACIÓN

  fetch(API_BASE_URL+"apiA.php?api=crearEvento", {
    method: "POST",
    body: formData
  })
    .then(res => res.json())
    .then(resp => {
      if (resp.success) {
        cerrarModalEvento();
        alert("✅ Evento creado correctamente");

        if (typeof cargarEventos === "function") {
          cargarEventos();
        }
      } else {
        alert(resp.message || "❌ Error al crear evento");
      }
    })
    .catch(err => console.error("❌ Error:", err));
}
