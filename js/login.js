document.addEventListener("DOMContentLoaded", () => {

    const btn = document.getElementById("btnlogin");

    btn.addEventListener("click", function (e) {

        e.preventDefault(); // 🔴 CLAVE si está dentro de un form

        let correo = document.getElementById("correo").value;
        let password = document.getElementById("password").value;

        let datos = new FormData();
        datos.append("correo", correo);
        datos.append("password", password);
     

        fetch(API_BASE_URL + "apiU.php?api=validar", {
            method: "POST",
            body: datos
        })
        .then(res => res.json())
        .then(data => {

            console.log("Respuesta API:", data);

            if (data.status == 0) {
                alert("Correo no registrado");

            } else if (data.status == 1) {
                alert("Contraseña incorrecta");

            } else if (data.status == 2) {

                localStorage.setItem("correoSesion", correo);
                localStorage.setItem("id_rol", data.id_rol);
switch (parseInt(data.id_rol)) {

    case 1:
        localStorage.setItem("homeBase", "home.html");
        window.location.href = "home.html";
        break;

    case 2:
        localStorage.setItem("homeBase", "investigadores/home_investigador.html");
        window.location.href = "investigadores/home_investigador.html";
        break;

    case 3:
        localStorage.setItem("homeBase", "administrador/home_administrador.html");
        window.location.href = "administrador/home_administrador.html";
        break;
    case 4: // 👈 AGREGADO
        localStorage.setItem("homeBase", "administrador/home_administrador.html");
        window.location.href = "administrador/home_administrador.html";
        break;
}

            }
        })
        .catch(err => {
            console.error("Error fetch:", err);
        });

    });

});
