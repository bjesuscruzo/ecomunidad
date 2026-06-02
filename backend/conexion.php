<?php

/**
 * 
 */
class Conexion
{
	
	public static function conectar(){

		$localhost = "localhost";
		$database = "ecomunidad";
		$user = "root";
		$password = "";

		$link = new PDO("mysql:host=$localhost;dbname=$database",$user,$password);

		return $link;
	}
}

?>