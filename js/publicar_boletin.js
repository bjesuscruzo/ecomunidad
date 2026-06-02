const modal = document.getElementById("modal");

/* =========================
   MODAL
========================= */
function abrirModal() {
  modal.classList.remove("hidden");
}

function cerrarModal() {
  modal.classList.add("hidden");
  limpiarFormulario();
}

function limpiarFormulario() {
  document.getElementById("titulo").value = "";
  document.getElementById("descripcion").value = "";
  document.getElementById("imagen").value = "";
  document.getElementById("video").value = "";
}

/* =========================
   PUBLICAR BOLETÍN
========================= */
function publicarNoticia() {
  const titulo = document.getElementById("titulo").value.trim();
  const descripcion = document.getElementById("descripcion").value.trim();
  const imagen = document.getElementById("imagen").files[0];
  const video = document.getElementById("video").value.trim();
  const correo = localStorage.getItem("correoSesion");

  if (!titulo || !descripcion || !imagen || !correo) {
    alert("⚠️ Faltan datos (sesión, título, descripción o imagen)");
    return;
  }

  const formData = new FormData();
  formData.append("titulo", titulo);
  formData.append("descripcion", descripcion);
  formData.append("imagen", imagen);
  formData.append("video", video);
  formData.append("correo", correo);

  fetch(API_BASE_URL+"apiA.php?api=crearBoletin", {
    method: "POST",
    body: formData
  })
    .then(res => res.json())
    .then(resp => {
      if (resp.success) {
        cerrarModal();
        if (typeof cargarBoletines === "function") {
          cargarBoletines();
        }
      } else {
        alert(resp.message || "❌ Error al publicar");
      }
    })
    .catch(err => console.error("❌ Error:", err));
}
