-- Clientes
SELECT *
FROM farmastock.cliente
ORDER BY id DESC;

-- Ventas con cliente
SELECT v.id AS venta_id,
       v.cliente_id,
       concat_ws(' ', c.nombre, c.apellido) AS cliente,
       v.total,
       v.estado
FROM farmastock.venta AS v
JOIN farmastock.cliente AS c ON c.id = v.cliente_id
ORDER BY v.id DESC;
