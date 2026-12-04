-- ==========================================================
-- BASE DE DATOS: KULT STUDIO
-- ==========================================================
CREATE DATABASE IF NOT EXISTS kult_studio;
USE kult_studio;

-- 1. Crear las tablas independientes (las que no dependen de otras)
CREATE TABLE IF NOT EXISTS categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(45) NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    clave_hash VARCHAR(255) NOT NULL,
    celular VARCHAR(15),
    talla_habitual VARCHAR(45)
);

-- 2. Crear las tablas que dependen de las anteriores
CREATE TABLE IF NOT EXISTS direcciones (
    id_direccion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    ciudad VARCHAR(60) NOT NULL,
    direccion VARCHAR(150) NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    precio DECIMAL(10,0) NOT NULL,
    gramaje_gsm INT,
    id_categoria INT NOT NULL,
    FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria) ON DELETE RESTRICT
);

-- 3. Crear tablas con dependencias intermedias
CREATE TABLE IF NOT EXISTS variantes (
    id_variante INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    talla VARCHAR(4),
    color VARCHAR(30),
    stock INT DEFAULT 0,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pedidos (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME NOT NULL,
    estado VARCHAR(20) NOT NULL,
    costo_envio DECIMAL(10,2),
    total DECIMAL(12,0) NOT NULL,
    id_usuario INT NOT NULL,
    id_direccion INT NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE RESTRICT,
    FOREIGN KEY (id_direccion) REFERENCES direcciones(id_direccion) ON DELETE RESTRICT
);

-- 4. Crear las tablas dependientes finales (tablas pivote o detalles)
CREATE TABLE IF NOT EXISTS detalle_pedido (
    id_pedido INT NOT NULL,
    id_variante INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,0) NOT NULL,
    PRIMARY KEY (id_pedido, id_variante),
    FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
    FOREIGN KEY (id_variante) REFERENCES variantes(id_variante) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS pagos (
    id_pago INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    medio VARCHAR(20) NOT NULL,
    valor DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido) ON DELETE CASCADE
);

-- ==========================================================
-- 5. PRUEBAS DE MANIPULACIÓN DE DATOS (CRUD)
-- ==========================================================

-- INSERT: Poblar las tablas
INSERT INTO categorias (nombre) VALUES ('Camisetas'), ('Hoodies'), ('Pantalones');

INSERT INTO usuarios (nombre, correo, clave_hash, celular, talla_habitual) VALUES
('Luis Ramirez', 'luis@kultstudio.com', 'hash_seguro_123', '3101234567', 'L');

INSERT INTO direcciones (id_usuario, ciudad, direccion) VALUES
(1, 'Honda', 'Calle 10 # 12-34');

INSERT INTO productos (nombre, precio, gramaje_gsm, id_categoria) VALUES
('Camiseta Oversize Heavy', 85000, 240, 1);

INSERT INTO variantes (id_producto, talla, color, stock) VALUES
(1, 'L', 'Negro', 15);

INSERT INTO pedidos (fecha, estado, costo_envio, total, id_usuario, id_direccion) VALUES
(NOW(), 'PAGADO', 12000, 182000, 1, 1);

INSERT INTO detalle_pedido (id_pedido, id_variante, cantidad, precio_unitario) VALUES
(1, 1, 2, 85000);

INSERT INTO pagos (id_pedido, medio, valor) VALUES
(1, 'Nequi', 182000);

-- SELECT: Verificar cruce relacional
SELECT p.id_pedido, u.nombre AS cliente, pr.nombre AS producto, v.talla, dp.cantidad, p.total
FROM pedidos p
JOIN usuarios u ON p.id_usuario = u.id_usuario
JOIN detalle_pedido dp ON p.id_pedido = dp.id_pedido
JOIN variantes v ON dp.id_variante = v.id_variante
JOIN productos pr ON v.id_producto = pr.id_producto;

-- UPDATE: Actualizar stock y estado
UPDATE variantes SET stock = stock - 2 WHERE id_variante = 1;
UPDATE pedidos SET estado = 'ENVIADO' WHERE id_pedido = 1;

-- DELETE: Eliminar registro sin dependencias
DELETE FROM categorias WHERE id_categoria = 3;
