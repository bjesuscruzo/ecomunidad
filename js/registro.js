document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("formRegistro");

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        let datos = new FormData(form);

      try {
    const resp = await fetch(
        API_BASE_URL+"apiU.php?api=guardar",
        {
            method: "POST",
            body: datos
        }
    );

    console.log("HTTP status:", resp.status);
    console.log("HTTP ok:", resp.ok);

    const texto = await resp.text();
    console.log("RESPUESTA RAW DEL SERVIDOR:");
    console.log(texto);

    let result = null;

    try {
        result = JSON.parse(texto);
    } catch (e) {
        console.error("❌ NO ES JSON VÁLIDO", e);
        alert("Respuesta inválida del servidor (no JSON)");
        return;
    }

    console.log("JSON PARSEADO:", result);

    if (result.msg === true) {
        alert("Registro exitoso");
        window.location.href = "index.html";
    } else if (result.msg === 1) {
        alert("El correo ya existe");
    } else {
        alert("Error al registrar");
    }

} catch (error) {
    console.error("❌ FETCH FALLÓ:", error);
    alert("Error de conexión con el servidor");
}

        
    });

});
