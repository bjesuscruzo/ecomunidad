// Recuperar correo guardado en el inicio de sesión
let correoSesion = localStorage.getItem("correoSesion");

// Verificar si hay sesión
if (!correoSesion) {
    // Si no hay sesión, redirigir al login
    alert("Debes iniciar sesión");
    window.location.href = "index.html";
}

// Si hay sesión, consultar datos en la API
let datos = new FormData();
datos.append("correo", correoSesion);
fetch(API_BASE_URL + "apiU.php?api=consultarPorCorreo", {
    method: "POST",
    body: datos
})
.then(res => res.json())
.then(data => {
    console.log("RESPUESTA API:", data);  // 👈 CONFIRMAMOS SI LLEGA ALGO

    if (!data || !data.msg || data.msg.length === 0) {
        console.error("La API no devolvió datos");
        return;
    }

    let usuario = data.msg[0];
    console.log("USUARIO:", usuario);  // 👈 CONFIRMAMOS SI EL OBJETO EXISTE

    document.querySelector(".nombre").textContent = usuario.nombre ?? "SIN NOMBRE";
    document.querySelector(".correo").textContent = correoSesion ?? "SIN CORREO";

    if (usuario.foto_perfil) {
        document.querySelector(".foto-perfil").src =
            API_BASE_URL + "uploads/" + usuario.foto_perfil;
    }
})
.catch(err => console.error("ERROR FETCH:", err));

document.querySelector(".btn-editar").addEventListener("click", () => {
    window.location.href = "editar.html";
});

