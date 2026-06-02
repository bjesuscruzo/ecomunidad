
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");



require_once "Conexion.php";

class ADUsuario {
    
    public static function buscarUser($correo, $password) {

    $stmt = Conexion::conectar()->prepare(
        "SELECT id_usuario, password, id_rol
         FROM USUARIOS
         WHERE correo = :correo"
    );

    $stmt->bindParam(":correo", $correo, PDO::PARAM_STR);
    $stmt->execute();

    // ❌ Correo no existe
    if ($stmt->rowCount() == 0) {
        return ["status" => 0];
    }

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // ❌ Contraseña incorrecta
    if (!password_verify($password, $user['password'])) {
        return ["status" => 1];
    }

    // ✅ Login correcto → el rol se obtiene AQUÍ
    return [
        "status" => 2,
        "id_usuario" => $user['id_usuario'],
        "id_rol" => $user['id_rol']
    ];
}

   public static function guardar($nombre_completo, $correo, $password, $edad, $lugar_residencia)
{
    // 1️⃣ Verificar correo
    $stmt = Conexion::conectar()->prepare(
        "SELECT COUNT(*) FROM USUARIOS WHERE correo = :correo"
    );
    $stmt->bindParam(":correo", $correo, PDO::PARAM_STR);
    $stmt->execute();

    if ($stmt->fetchColumn() > 0) {
        return 1;
    }

    // 2️⃣ FOTO
    $nombreFoto = null;

    if (!empty($_FILES["foto_perfil"]) && $_FILES["foto_perfil"]["error"] === 0) {

        $ruta = "uploads/";
        if (!file_exists($ruta)) {
            mkdir($ruta, 0777, true);
        }

        $ext = pathinfo($_FILES["foto_perfil"]["name"], PATHINFO_EXTENSION);
        $nombreFoto = uniqid("FOTO_", true) . "." . $ext;

        move_uploaded_file(
            $_FILES["foto_perfil"]["tmp_name"],
            $ruta . $nombreFoto
        );
    }

    // 3️⃣ INSERT
    $sql = "INSERT INTO USUARIOS
        (nombre_completo, correo, password, edad, lugar_residencia, foto_perfil)
        VALUES
        (:nombre_completo, :correo, :password, :edad, :lugar_residencia, :foto_perfil)";

    $stmt = Conexion::conectar()->prepare($sql);

    $hashed = password_hash($password, PASSWORD_ARGON2ID);

    $stmt->bindParam(":nombre_completo", $nombre_completo);
    $stmt->bindParam(":correo", $correo);
    $stmt->bindParam(":password", $hashed);
    $stmt->bindParam(":edad", $edad);
    $stmt->bindParam(":lugar_residencia", $lugar_residencia);
    $stmt->bindValue(":foto_perfil", $nombreFoto);

    return $stmt->execute();
}


public static function consultarPorCorreo($correo){
        try {
            $cnx = Conexion::conectar();
            $stmt = $cnx->prepare("SELECT 
                id_usuario, nombre_completo, correo, edad, lugar_residencia, foto_perfil
                FROM USUARIOS WHERE correo = :correo");
            $stmt->bindParam(":correo", $correo, PDO::PARAM_STR);
            $stmt->execute();  
            
            $stmt->bindColumn("id_usuario", $id_usuario);
            $stmt->bindColumn("nombre_completo", $nombre_completo);
            $stmt->bindColumn("correo", $correo);
            $stmt->bindColumn("edad", $edad);
            $stmt->bindColumn("lugar_residencia", $lugar_residencia);
            $stmt->bindColumn("foto_perfil", $foto_perfil);
         
            
            
            $lista = array();
            while ($fila = $stmt->fetch(PDO::FETCH_BOUND)){
                $modelo = array(
                    "id_usuario" => $id_usuario,
                    "nombre" => $nombre_completo,
                    "correo" => $correo,
                    "edad" => $edad,
                    "lugar_residencia" => $lugar_residencia,
                    "foto_perfil" => $foto_perfil
                    
                );
                array_push($lista, $modelo);
            }

            return $lista;
        } catch (PDOException $e) {           
            return false;
        }
    }

    public static function obtenerEventoPorId($id_evento) {
    try {
        $stmt = Conexion::conectar()->prepare(
            "SELECT titulo
             FROM eventos
             WHERE id_evento = :id_evento
             LIMIT 1"
        );

        $stmt->bindParam(":id_evento", $id_evento, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetch(PDO::FETCH_ASSOC);

    } catch (PDOException $e) {
        return false;
    }
}

public static function eliminarNotificacion($id_notificacion, $id_usuario) {
    try {
        $stmt = Conexion::conectar()->prepare(
            "DELETE FROM notificaciones
             WHERE id_notificacion = :id
             AND id_usuario = :usuario"
        );

        $stmt->bindParam(":id", $id_notificacion, PDO::PARAM_INT);
        $stmt->bindParam(":usuario", $id_usuario, PDO::PARAM_INT);

        return $stmt->execute();

    } catch (PDOException $e) {
        return false;
    }
}



public static function actualizarPerfil(
    $correoOriginal,
    $nombre_completo,
    $correo,
    $edad,
    $lugar_residencia
) {
    $cnx = Conexion::conectar();

    // 1️⃣ Obtener foto actual
    $stmtFoto = $cnx->prepare(
        "SELECT foto_perfil FROM USUARIOS WHERE correo = :correo"
    );
    $stmtFoto->bindParam(":correo", $correoOriginal);
    $stmtFoto->execute();
    $fotoActual = $stmtFoto->fetchColumn();

    // 2️⃣ Procesar nueva foto
    $nombreFoto = null;

    if (isset($_FILES["foto_perfil"]) && $_FILES["foto_perfil"]["error"] === 0) {

        $ruta = "uploads/";
        if (!file_exists($ruta)) {
            mkdir($ruta, 0777, true);
        }

        $ext = pathinfo($_FILES["foto_perfil"]["name"], PATHINFO_EXTENSION);
        $nombreFoto = uniqid("FOTO_", true) . "." . $ext;

        move_uploaded_file(
            $_FILES["foto_perfil"]["tmp_name"],
            $ruta . $nombreFoto
        );

        // 3️⃣ Borrar foto anterior
        if ($fotoActual && file_exists($ruta . $fotoActual)) {
            unlink($ruta . $fotoActual);
        }
    }

    // 4️⃣ UPDATE
    if ($nombreFoto) {
        $sql = "UPDATE USUARIOS SET
            nombre_completo = :nombre,
            correo = :correo,
            edad = :edad,
            lugar_residencia = :lugar,
            foto_perfil = :foto
            WHERE correo = :correoOriginal";
    } else {
        $sql = "UPDATE USUARIOS SET
            nombre_completo = :nombre,
            correo = :correo,
            edad = :edad,
            lugar_residencia = :lugar
            WHERE correo = :correoOriginal";
    }

    $stmt = $cnx->prepare($sql);

    $stmt->bindParam(":nombre", $nombre_completo);
    $stmt->bindParam(":correo", $correo);
    $stmt->bindParam(":edad", $edad);
    $stmt->bindParam(":lugar", $lugar_residencia);
    $stmt->bindParam(":correoOriginal", $correoOriginal);

    if ($nombreFoto) {
        $stmt->bindParam(":foto", $nombreFoto);
    }

    return $stmt->execute();
}
public static function crearNotificacion($id_usuario, $mensaje)
{
    $sql = "INSERT INTO notificaciones (id_usuario, mensaje, leido, fecha)
            VALUES (:id_usuario, :mensaje, 0, NOW())";

    $stmt = Conexion::conectar()->prepare($sql);
    $stmt->bindParam(":id_usuario", $id_usuario, PDO::PARAM_INT);
    $stmt->bindParam(":mensaje", $mensaje, PDO::PARAM_STR);

    return $stmt->execute();
}
public static function obtenerNotificaciones($id_usuario) {

        $sql = "SELECT id_notificacion, mensaje, leido, fecha
                FROM notificaciones
                WHERE id_usuario = :id_usuario
                ORDER BY fecha DESC";

        $stmt = Conexion::conectar()->prepare($sql);
        $stmt->bindParam(":id_usuario", $id_usuario, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
public static function listarEventos() {
        try {
            $stmt = Conexion::conectar()->prepare(
                "SELECT 
                    id_evento,
                    titulo,
                    descripcion,
                    fecha_inicio,
                    fecha_fin,
                    tipo,
                    id_tematica
                FROM eventos
                ORDER BY id_evento ASC"
            );

            $stmt->execute();
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
            
        } catch (PDOException $e) {
            return false;
        }
    }


public static function verificarRegistroEvento($id_evento, $id_usuario) {
    try {
        $stmt = Conexion::conectar()->prepare(
            "SELECT id_inscripcion
             FROM inscripciones_eventos
             WHERE id_evento = :evento 
             AND id_usuario = :usuario
             LIMIT 1"
        );

        $stmt->bindParam(":evento", $id_evento, PDO::PARAM_INT);
        $stmt->bindParam(":usuario", $id_usuario, PDO::PARAM_INT);
       
        $stmt->execute();

        return $stmt->fetch() ? true : false;

    } catch (PDOException $e) {
        return false;
    }
}
public static function registrarEvento($id_usuario, $id_evento) {
    try {
        $stmt = Conexion::conectar()->prepare(
            "INSERT INTO inscripciones_eventos (id_evento, id_usuario, fecha_inscripcion)
             VALUES (:evento, :usuario, NOW())"
        );

        $stmt->bindParam(":evento", $id_evento, PDO::PARAM_INT);
        $stmt->bindParam(":usuario", $id_usuario, PDO::PARAM_INT);

        return $stmt->execute();

    } catch (PDOException $e) {
        return false;
    }
}

//PARA ADMINISTRADORES 
public static function verificarCrearEvento($id_evento, $id_usuario) {
    try {
        $stmt = Conexion::conectar()->prepare(
            "SELECT id
             FROM eventos_registros
             WHERE usuario_id = :usuario 
             AND evento_id = :evento
             LIMIT 1"
        );

        $stmt->bindParam(":evento", $id_evento, PDO::PARAM_INT);
        $stmt->bindParam(":usuario", $id_usuario, PDO::PARAM_INT);
       
        $stmt->execute();

        return $stmt->fetch() ? true : false;

    } catch (PDOException $e) {
        return false;
    }
}
public static function crearEvento($id_usuario, $id_evento) {
    try {
        $stmt = Conexion::conectar()->prepare(
            "INSERT INTO eventos_registros (usuario_id, evento_id, fecha_registro)
             VALUES (:usuario, :evento, NOW())"
        );

        $stmt->bindParam(":evento", $id_evento, PDO::PARAM_INT);
        $stmt->bindParam(":usuario", $id_usuario, PDO::PARAM_INT);

        return $stmt->execute();

    } catch (PDOException $e) {
        return false;
    }
}


    public static function obtenerEventoCreado($id_evento) {
    try {
        $stmt = Conexion::conectar()->prepare(
            "SELECT titulo
             FROM eventos
             WHERE id_evento = :id_evento
             LIMIT 1"
        );

        $stmt->bindParam(":id_evento", $id_evento, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetch(PDO::FETCH_ASSOC);

    } catch (PDOException $e) {
        return false;
    }
}

  public function contarNotificacionesPendientes($correo) {

    $conexion = Conexion::conectar(); // ✅ MISMO PATRÓN QUE YA USAS

    // 1️⃣ Obtener ID del usuario
    $sqlUsuario = "SELECT id_usuario FROM usuarios WHERE correo = ?";
    $stmtUser = $conexion->prepare($sqlUsuario);
    $stmtUser->execute([$correo]);
    $usuario = $stmtUser->fetch(PDO::FETCH_ASSOC);

    if (!$usuario) {
        return ["total" => 0];
    }

    $idUsuario = $usuario['id_usuario'];

    // 2️⃣ Contar notificaciones no leídas
    $sql = "SELECT COUNT(*) AS total
            FROM notificaciones
            WHERE id_usuario = ? AND leido = 0";

    $stmt = $conexion->prepare($sql);
    $stmt->execute([$idUsuario]);
    $resultado = $stmt->fetch(PDO::FETCH_ASSOC);

    return [
        "total" => (int)$resultado['total']
    ];
}


public static function listarBoletines() {

    $sql = "SELECT 
                id_boletin,
                titulo,
                descripcion,
                imagen,
                video,
                fecha_creacion
            FROM boletines
            ORDER BY fecha_creacion DESC";

    $stmt = Conexion::conectar()->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}



}
?>