<?php


header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

/* 🔥 MANEJO OPTIONS */
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'ADUsuario.php';
require_once 'Conexion.php';

$response = array();


if (isset($_GET['api'])) {

    switch ($_GET['api']) {

        case 'validar':
            $db = new ADUsuario();
          $resultado = ADUsuario::buscarUser($_POST['correo'], $_POST['password']);
            echo json_encode($resultado);

            exit;

        case 'guardar':
            $db = new ADUsuario();
            $result = $db->guardar($_POST['nombre_completo'], $_POST['correo'], $_POST['password'], $_POST['edad'], $_POST['lugar_residencia']);

            if ($result === 1) {
                $response['msg'] = 1;
            } else if ($result === true) {
                $response['msg'] = true;
            } else {
                $response['msg'] = 0;
            }
            
            echo json_encode($response);
            exit;

        case 'consultarPorCorreo':
            $db = new ADUsuario();
            $response['msg'] = $db->consultarPorCorreo($_POST['correo']);
            echo json_encode($response);
            exit;
            
        case 'listar':
            $db = new ADUsuario();
            $response['data'] = $db->listarEventos();
            echo json_encode($response);
            exit;

        case 'verificarRegistroEvento':
        $id_evento = $_POST['id_evento'] ?? null;
        $id_usuario = $_POST['id_usuario'] ?? null;
    

    if (!$id_evento || !$id_usuario) {
        echo json_encode(["error" => "Datos incompletos"]);
        exit;
    }

    $db = new ADUsuario();
    $response['existe'] = $db->verificarRegistroEvento($id_evento, $id_usuario);
    echo json_encode($response);
         exit;


        case "actualizar":

    // 1️⃣ Obtener correo original
    $correoOriginal = $_POST["correo_original"];

    // 2️⃣ Buscar usuario para obtener el ID
    $usuario = ADUsuario::consultarPorCorreo($correoOriginal);

    if (!$usuario || count($usuario) === 0) {
        echo json_encode([
            "status" => false,
            "msg" => "Usuario no encontrado"
        ]);
        break;
    }

    $id_usuario = $usuario[0]["id_usuario"];

    // 3️⃣ Obtener datos del formulario
    $nombre = $_POST["nombre_completo"];
    $correo = $_POST["correo"];
    $edad = $_POST["edad"];
    $lugar = $_POST["lugar_residencia"];

    // 4️⃣ Actualizar perfil
    $ok = ADUsuario::actualizarPerfil(
        $correoOriginal,
        $nombre,
        $correo,
        $edad,
        $lugar
    );

    // 5️⃣ Si se actualizó, crear notificación
    if ($ok) {
        ADUsuario::crearNotificacion(
            $id_usuario,
            "Perfil actualizado correctamente"
        );
    }

    echo json_encode([
        "status" => $ok
    ]);

         break;

case 'registrarEvento':

    $id_usuario = $_POST['id_usuario'] ?? null;
    $id_evento  = $_POST['id_evento'] ?? null;

    if (!$id_usuario || !$id_evento) {
        echo json_encode([
            "success" => false,
            "msg" => "Datos incompletos"
        ]);
        exit;
    }

    // 1️⃣ Registrar asistencia
    $ok = ADUsuario::registrarEvento($id_usuario, $id_evento);

    // 2️⃣ Si fue exitoso → crear notificación
    if ($ok) {

        // 🔹 Obtener info del evento (título)
        $evento = ADUsuario::obtenerEventoPorId($id_evento);

        if ($evento) {
            ADUsuario::crearNotificacion(
                $id_usuario,
                "Te has registrado al evento: " . $evento["titulo"]
            );
        }
    }

    echo json_encode([
        "success" => $ok
    ]);
    exit;

case 'eliminarNotificacion':

    $id_notificacion = $_POST['id_notificacion'] ?? null;
    $correo = $_POST['correo'] ?? null;

    if (!$id_notificacion || !$correo) {
        echo json_encode(["status" => false]);
        exit;
    }

    $usuario = ADUsuario::consultarPorCorreo($correo);

    if (!$usuario || count($usuario) === 0) {
        echo json_encode(["status" => false]);
        exit;
    }

    $id_usuario = $usuario[0]['id_usuario'];

    $ok = ADUsuario::eliminarNotificacion($id_notificacion, $id_usuario);

    echo json_encode([
        "status" => $ok
    ]);
    exit;


case 'verNotificaciones':

    $correo = $_POST["correo"] ?? null;

    if (!$correo) {
        echo json_encode([
            "status" => false,
            "msg" => "Correo no enviado"
        ]);
        exit;
    }

    // 1️⃣ Buscar usuario por correo
    $usuario = ADUsuario::consultarPorCorreo($correo);

    if (!$usuario || count($usuario) === 0) {
        echo json_encode([
            "status" => false,
            "msg" => "Usuario no encontrado"
        ]);
        exit;
    }

    // 2️⃣ Obtener id_usuario
    $id_usuario = $usuario[0]["id_usuario"];

    // 3️⃣ Obtener notificaciones
    $notificaciones = ADUsuario::obtenerNotificaciones($id_usuario);

    echo json_encode([
        "status" => true,
        "notificaciones" => $notificaciones
    ]);
    exit;
case 'marcarLeida':

    if (!isset($_POST["id_usuario"]) || !isset($_POST["correo"])) {
        echo json_encode([
            "status" => false,
            "msg" => "Datos incompletos"
        ]);
        exit;
    }

    $idNotificacion = $_POST["id_notificacion"];
    $correo = $_POST["correo"];

    // 1️⃣ Obtener usuario por correo
    $usuario = ADUsuario::consultarPorCorreo($correo);

    if (!$usuario || count($usuario) === 0) {
        echo json_encode([
            "status" => false,
            "msg" => "Usuario no válido"
        ]);
        exit;
    }

    $id_usuario = $usuario[0]["id_usuario"];

    // 2️⃣ Marcar SOLO si pertenece al usuario
    $sql = "UPDATE notificaciones 
            SET leido = 1 
            WHERE id = :id AND id_usuario = :id_usuario";

    $stmt = Conexion::conectar()->prepare($sql);
    $stmt->bindParam(":id", $idNotificacion, PDO::PARAM_INT);
    $stmt->bindParam(":id_usuario", $id_usuario, PDO::PARAM_INT);

    echo json_encode([
        "status" => $stmt->execute()
    ]);
    exit;

    case "notificaciones_pendientes":
        $correo = $_GET['correo'] ?? '';
        $ad = new ADUsuario();
        $resultado = $ad->contarNotificacionesPendientes($correo);
        echo json_encode($resultado);
        break;

// PARA ADMINISTRADORES
   case 'verificarCrearEvento':
        $id_evento = $_POST['id_evento'] ?? null;
        $id_usuario = $_POST['id_usuario'] ?? null;
    

    if (!$id_evento || !$id_usuario) {
        echo json_encode(["error" => "Datos incompletos"]);
        exit;
    }

    $db = new ADUsuario();
    $response['existe'] = $db->verificarCrearEvento($id_evento, $id_usuario);
    echo json_encode($response);
         exit;
case 'CrearEvento':

    $id_usuario = $_POST['id_usuario'] ?? null;
    $id_evento  = $_POST['id_evento'] ?? null;

    if (!$id_usuario || !$id_evento) {
        echo json_encode([
            "success" => false,
            "msg" => "Datos incompletos"
        ]);
        exit;
    }

    // 1️⃣ Registrar asistencia
    $ok = ADUsuario::crearEvento($id_usuario, $id_evento);

    // 2️⃣ Si fue exitoso → crear notificación
    if ($ok) {

        // 🔹 Obtener info del evento (título)
        $evento = ADUsuario::obtenerEventoCreado($id_evento);

        if ($evento) {
            ADUsuario::crearNotificacion(
                $id_usuario,
                "Te has registrado al evento: " . $evento["titulo"]
            );
        }
    }

    echo json_encode([
        "success" => $ok
    ]);
    exit;


     case "listarBoletines":
    echo json_encode(ADUsuario::listarBoletines());
    exit;


     
    }

} else {

    $response['error'] = true;
    $response['aviso'] = 'No se llamo a Api';
    echo json_encode($response);
    exit;
}

?>

