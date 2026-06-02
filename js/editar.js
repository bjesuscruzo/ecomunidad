// Obtener correo de sesión
let correoSesion = localStorage.getItem("correoSesion");

if (!correoSesion) {
    alert("Debes iniciar sesión");
    window.location.href = "index.html";
}

// ===============================
// 1️⃣ CARGAR DATOS DEL USUARIO
// ===============================
let datos = new FormData();
datos.append("correo", correoSesion);

fetch(API_BASE_URL +"apiU.php?api=consultarPorCorreo", {
    method: "POST",
    body: datos
})
.then(res => res.json())
.then(resp => {

    let user = resp.msg[0];

    document.getElementById("nombre").value = user.nombre;
    document.getElementById("correo").value = user.correo;
    document.getElementById("edad").value = user.edad;
    document.getElementById("municipio").value = user.lugar_residencia;

    // Foto
    if (user.foto_perfil) {
        document.getElementById("preview").src =
            API_BASE_URL +"uploads/" + user.foto_perfil;
    }
});

// ===============================
// 2️⃣ PREVIEW DE IMAGEN
// ===============================
document.getElementById("file-upload").addEventListener("change", function () {
    let file = this.files[0];
    if (file) {
        document.getElementById("preview").src = URL.createObjectURL(file);
    }
});

// ===============================
// 3️⃣ GUARDAR CAMBIOS
// ===============================
document.getElementById("formEditar").addEventListener("submit", function (e) {
    e.preventDefault();

    let correoOriginal = localStorage.getItem("correoSesion");
    let correoNuevo = document.getElementById("correo").value;

    let form = new FormData(this);
    form.append("correo_original", correoOriginal);

    fetch(API_BASE_URL + "apiU.php?api=actualizar", {
        method: "POST",
        body: form
    })
    .then(res => res.json())
    .then(resp => {

        alert("Perfil actualizado correctamente");

        // 🔴 Si cambió el correo → cerrar sesión
        if (correoOriginal !== correoNuevo) {
            localStorage.removeItem("correoSesion");
            alert("Tu correo cambió. Inicia sesión nuevamente.");
            window.location.href = "index.html";
            return;
        }

        // 🟢 Si no cambió
        localStorage.setItem("correoSesion", correoNuevo);
        window.location.reload();
    })
    .catch(err => console.error(err));
});
