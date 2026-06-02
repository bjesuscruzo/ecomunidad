const BASE_IMG = window.API_BASE_URL;

let usuarios = [];
let filtroActual = "todos";

const container = document.getElementById("usersContainer");
const total = document.getElementById("totalMostrados");

/* =========================
   CARGAR USUARIOS
========================= */
fetch(window.API_BASE_URL + "ApiA.php?api=listarUsuarios")
  .then(res => res.json())
  .then(data => {
    console.log("Usuarios recibidos:", data);
    usuarios = data;
    renderUsuarios();
  })
  .catch(err => console.error("Error API:", err));

/* =========================
   RENDER
========================= */
function renderUsuarios() {

  let lista = usuarios;

  if (filtroActual === "usuarios") {
    lista = usuarios.filter(u => u.id_rol == 1);
  }

  if (filtroActual === "investigadores") {
    lista = usuarios.filter(u => u.id_rol == 2);
  }

  if (filtroActual === "administradores") {
    lista = usuarios.filter(u => u.id_rol == 4);
  }

  container.innerHTML = "";

  lista.forEach(u => {
    container.innerHTML += `
      <div class="user-card">
        <div class="user-avatar">
          <img src="${u.foto_perfil 
            ? BASE_IMG + u.foto_perfil 
            : 'img/default.png'}">
        </div>

        <div>
          <div class="user-name">${u.nombre_completo}</div>
          <div class="user-email">${u.correo}</div>
          <div class="user-info">${u.edad} años · ${u.lugar_residencia}</div>

          <div class="user-role">Rol</div>
          <select onchange="cambiarRol(${u.id_usuario}, this.value)">
            <option value="1" ${u.id_rol == 1 ? 'selected' : ''}>Usuario</option>
            <option value="2" ${u.id_rol == 2 ? 'selected' : ''}>Investigador</option>
            <option value="3" ${u.id_rol == 3 ? 'selected' : ''}>Administrador</option>
          </select>
        </div>
      </div>
    `;
  });

  total.textContent = `Total mostrados: ${lista.length}`;
}
