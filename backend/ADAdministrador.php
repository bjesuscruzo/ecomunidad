<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");

require_once "Conexion.php";
require_once "ADUsuario.php";

class ADAdministrador {

    /* =========================
       BUSCAR USUARIO POR CORREO
    ========================= */
    public static function buscarPorCorreo() {

        $correo = $_POST['correo'] ?? '';

        if (!$correo) {
            echo json_encode(null);
            return;
        }

        $stmt = Conexion::conectar()->prepare("
            SELECT id_usuario, nombre_completo
            FROM usuarios
            WHERE correo = :correo
            LIMIT 1
        ");

        $stmt->bindParam(":correo", $correo);
        $stmt->execute();

        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }

    /* =========================
       CREAR BOLETÍN
    ========================= */
    public static function crearBoletin() {

        try {

            if (
                empty($_POST['titulo']) ||
                empty($_POST['descripcion']) ||
                empty($_POST['correo']) ||
                empty($_FILES['imagen']['tmp_name'])
            ) {
                echo json_encode([
                    "success" => false,
                    "message" => "Datos incompletos"
                ]);
                return;
            }

            /* =========================
               DATOS
            ========================= */
            $titulo = $_POST['titulo'];
            $descripcion = $_POST['descripcion'];
            $video = $_POST['video'] ?? null;
            $correo = $_POST['correo'];

            /* =========================
               OBTENER USUARIO
            ========================= */
            $stmt = Conexion::conectar()->prepare("
                SELECT id_usuario, nombre_completo
                FROM usuarios
                WHERE correo = :correo
                LIMIT 1
            ");

            $stmt->bindParam(":correo", $correo);
            $stmt->execute();
            $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$usuario) {
                echo json_encode([
                    "success" => false,
                    "message" => "Usuario no encontrado"
                ]);
                return;
            }

            $id_usuario   = $usuario['id_usuario'];
            $nombre_autor = $usuario['nombre_completo'];
            $rol_autor    = "Administrador";

            /* =========================
               SUBIR IMAGEN
            ========================= */
            $carpeta = "uploads/";
            if (!is_dir($carpeta)) {
                mkdir($carpeta, 0777, true);
            }

            $nombreImg = uniqid() . "_" . basename($_FILES['imagen']['name']);
            $rutaImg = $carpeta . $nombreImg;

            if (!move_uploaded_file($_FILES['imagen']['tmp_name'], $rutaImg)) {
                echo json_encode([
                    "success" => false,
                    "message" => "Error al subir imagen"
                ]);
                return;
            }

            /* =========================
               INSERT BOLETÍN
            ========================= */
            $stmt = Conexion::conectar()->prepare("
                INSERT INTO boletines
                (titulo, descripcion, imagen, video, id_usuario, nombre_autor, rol_autor, fecha_creacion)
                VALUES
                (:titulo, :descripcion, :imagen, :video, :id_usuario, :nombre_autor, :rol_autor, NOW())
            ");

            $stmt->execute([
                ":titulo" => $titulo,
                ":descripcion" => $descripcion,
                ":imagen" => $rutaImg,
                ":video" => $video,
                ":id_usuario" => $id_usuario,
                ":nombre_autor" => $nombre_autor,
                ":rol_autor" => $rol_autor
            ]);

            /* =========================
               CREAR NOTIFICACIÓN
            ========================= */
            ADUsuario::crearNotificacion(
                $id_usuario,
                "Has creado una nueva publicación: \"$titulo\""
            );

            echo json_encode([
                "success" => true,
                "message" => "Boletín creado correctamente"
            ]);

        } catch (Exception $e) {
            echo json_encode([
                "success" => false,
                "message" => $e->getMessage()
            ]);
        }
    }

    /* =========================
       LISTAR BOLETINES
    ========================= */
    public static function listarBoletines() {

        $stmt = Conexion::conectar()->prepare("
            SELECT *
            FROM boletines
            ORDER BY fecha_creacion DESC
        ");

        $stmt->execute();
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
   
/* =========================
   CREAR EVENTO + NOTIFICACIÓN
========================= */
public static function crearEvento() {

    try {

        if (
            empty($_POST['titulo']) ||
            empty($_POST['descripcion']) ||
            empty($_POST['fecha_inicio']) ||
            empty($_POST['fecha_fin']) ||
            empty($_POST['tipo']) ||
            empty($_POST['id_tematica']) ||
            empty($_POST['correo'])
        ) {
            echo json_encode([
                "success" => false,
                "message" => "Datos incompletos"
            ]);
            return;
        }

        $titulo = $_POST['titulo'];
        $descripcion = $_POST['descripcion'];
        $fecha_inicio = $_POST['fecha_inicio'];
        $fecha_fin = $_POST['fecha_fin'];
        $tipo = $_POST['tipo'];
        $id_tematica = $_POST['id_tematica'];
        $correo = $_POST['correo'];

        /* =========================
           OBTENER USUARIO
        ========================= */
        $stmt = Conexion::conectar()->prepare("
            SELECT id_usuario
            FROM usuarios
            WHERE correo = :correo
            LIMIT 1
        ");
        $stmt->bindParam(":correo", $correo);
        $stmt->execute();
        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$usuario) {
            echo json_encode([
                "success" => false,
                "message" => "Usuario no encontrado"
            ]);
            return;
        }

        $id_usuario = $usuario['id_usuario'];

        /* =========================
           INSERT EVENTO
        ========================= */
        $stmt = Conexion::conectar()->prepare("
            INSERT INTO eventos
            (titulo, descripcion, fecha_inicio, fecha_fin, tipo, id_tematica)
            VALUES
            (:titulo, :descripcion, :fecha_inicio, :fecha_fin, :tipo, :id_tematica)
        ");

        $stmt->execute([
            ":titulo" => $titulo,
            ":descripcion" => $descripcion,
            ":fecha_inicio" => $fecha_inicio,
            ":fecha_fin" => $fecha_fin,
            ":tipo" => $tipo,
            ":id_tematica" => $id_tematica
        ]);

        /* =========================
           CREAR NOTIFICACIÓN
        ========================= */
        ADUsuario::crearNotificacion(
            $id_usuario,
            "Has creado un nuevo evento: \"$titulo\""
        );

        echo json_encode([
            "success" => true,
            "message" => "Evento creado correctamente"
        ]);

    } catch (Exception $e) {
        echo json_encode([
            "success" => false,
            "message" => $e->getMessage()
        ]);
    }
}


public static function eliminarBoletin() {

    if (!isset($_POST['id_boletin'])) {
        echo json_encode([
            "success" => false,
            "msg" => "ID no recibido"
        ]);
        return;
    }

    $id_boletin = $_POST['id_boletin'];

    try {

        $stmt = Conexion::conectar()->prepare("
            DELETE FROM boletines
            WHERE id_boletin = :id
        ");

        $stmt->bindParam(":id", $id_boletin);
        $stmt->execute();

        echo json_encode([
            "success" => $stmt->rowCount() > 0
        ]);

    } catch (PDOException $e) {

        echo json_encode([
            "success" => false
        ]);
    }
}
public static function eliminarEvento() {

    if (!isset($_POST['id_evento'])) {
        echo json_encode([
            "success" => false,
            "msg" => "ID no recibido"
        ]);
        return;
    }

    $id_evento = $_POST['id_evento'];

    try {

        $stmt = Conexion::conectar()->prepare("
            DELETE FROM eventos
            WHERE id_evento = :id
        ");

        $stmt->bindParam(":id", $id_evento);
        $stmt->execute();

        echo json_encode([
            "success" => $stmt->rowCount() > 0
        ]);

    } catch (PDOException $e) {

        echo json_encode([
            "success" => false
        ]);
    }
}

public static function listarUsuarios() {


$stmt = Conexion::conectar()->prepare(
"SELECT
id_usuario,
nombre_completo,
correo,
edad,
lugar_residencia,
foto_perfil,
id_rol
FROM USUARIOS"
);


$stmt->execute();
return $stmt->fetchAll(PDO::FETCH_ASSOC);
}


/* =========================
CAMBIAR ROL
========================= */
public static function cambiarRol($id_usuario, $id_rol) {


$stmt = Conexion::conectar()->prepare(
"UPDATE USUARIOS
SET id_rol = :rol
WHERE id_usuario = :id"
);


return $stmt->execute([
":rol" => $id_rol,
":id" => $id_usuario
]);
}
}
