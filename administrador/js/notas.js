const container = document.getElementById("noticiasContainer");

/* =========================
   CARGAR BOLETINES
========================= */
function cargarBoletines() {
  fetch(API_BASE_URL + "ApiU.php?api=listarBoletines")
    .then(res => res.json())
    .then(data => {
      renderBoletines(data);
    })
    .catch(err => {
      console.error("❌ Error al cargar boletines:", err);
    });
}


function renderBoletines(boletines) {
  container.innerHTML = "";

  if (!boletines || boletines.length === 0) {
    container.innerHTML = "<p>No hay boletines disponibles</p>";
    return;
  }

  boletines.forEach(b => {
    container.innerHTML += `
      <div class="card">
        <img src="${API_BASE_URL}${b.imagen}">
        <div class="card-content">
          <div class="card-title">${b.titulo}</div>
          <div class="card-desc">${b.descripcion}</div>

          ${b.video ? `
          <div class="video-container">
            <iframe 
              src="${convertirYoutube(b.video)}" 
              allowfullscreen>
            </iframe>
          </div>` : ""}

          <div class="btn-row">
            <button class="btn btn-eliminar"
              onclick="eliminarBoletin(${b.id_boletin})">
              Eliminar
            </button>
          </div>

        </div>
      </div>
    `;
  });
}

/* =========================
   YOUTUBE → EMBED
========================= */
function convertirYoutube(url) {
  if (!url) return "";

  if (url.includes("youtu.be")) {
    const id = url.split("/").pop().split("?")[0];
    return `https://www.youtube.com/embed/${id}`;
  }

  return url;
}



function eliminarBoletin(idBoletin) {
console.log("ID enviado:", idBoletin);
  if (!confirm("¿Seguro que deseas eliminar este boletín?")) {
    return;
  }

  let datos = new FormData();
  datos.append("id_boletin", idBoletin);

  fetch(API_BASE_URL + "ApiA.php?api=eliminarBoletin", {
    method: "POST",
    body: datos
  })
.then(res => res.text())
.then(data => {
  console.log("RESPUESTA CRUDA:");
  console.log(data);

    if (data.success) {
      alert("Boletín eliminado correctamente 🗑️");
      cargarBoletines();
    } else {
      alert("No se pudo eliminar el boletín");
    }
  })
  .catch(err => {
    console.error(err);
    alert("Error al eliminar el boletín");
  });
}
/* =========================
   INIT
========================= */
document.addEventListener("DOMContentLoaded", cargarBoletines);

