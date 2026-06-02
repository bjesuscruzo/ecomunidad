<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: POST, GET");
header("Content-Type: application/json");

require_once "ADAdministrador.php";


$api = $_GET['api'] ?? '';

switch ($api) {

    case 'crearBoletin':
        ADAdministrador::crearBoletin();
    break;
    
    case "crearEvento":
    ADAdministrador::crearEvento();
    break;


    case 'listarBoletines':
        ADAdministrador::listarBoletines();
    break;

    case 'buscarPorCorreo':
        ADAdministrador::buscarPorCorreo();
    break;




case 'eliminarBoletin':
    ADAdministrador::eliminarBoletin();
break;

case 'eliminarEvento':
    ADAdministrador::eliminarEvento();
break;

    /* =========================
LISTAR USUARIOS
========================= */
case "listarUsuarios":
echo json_encode(ADAdministrador::listarUsuarios());
break;


/* =========================
CAMBIAR ROL
========================= */
case "cambiarRol":


$data = json_decode(file_get_contents("php://input"), true);


if (!isset($data['id_usuario'], $data['id_rol'])) {
echo json_encode(["ok" => false, "msg" => "Datos incompletos"]);
exit;
}


$ok = ADUsuario::cambiarRol(
$data['id_usuario'],
$data['id_rol']
);


echo json_encode(["ok" => $ok]);
break;

    default:
        echo json_encode([
            "success" => false,
            "message" => "API no válida"
        ]);
}
