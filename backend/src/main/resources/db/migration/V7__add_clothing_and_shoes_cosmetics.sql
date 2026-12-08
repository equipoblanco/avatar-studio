-- ==============================================================================
-- V7__add_clothing_and_shoes_cosmetics.sql
-- Plataforma Modular de Identidad Digital (Avatar Studio 2D)
-- Incorporación de nuevos cosméticos: Zapatos, Ropa Superior y Ropa Inferior
-- ==============================================================================

-- 1. Asegurar nombres actualizados de categorías y z_index_default
UPDATE categories SET name = 'Zapatos', z_index_default = 15 WHERE id = 2;
UPDATE categories SET name = 'Ropa Inferior', z_index_default = 20 WHERE id = 3;
UPDATE categories SET name = 'Ropa Superior', z_index_default = 30 WHERE id = 5;

-- 2. Insertar Activos de Calzado / Zapatos en categoría 2 (calzado)
INSERT INTO cosmetic_assets (id, category_id, name, sprite_url, thumbnail_url, z_index, tags, status, is_default, supports_tint, obtainable)
VALUES 
(9401, 2, 'Zapatos Negros Urbanos', '/cosmetics/zapatos/zapatos_1.png', '/cosmetics/zapatos/zapatos_1_thumb.png', 15, '["zapatos", "negro", "calzado"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9402, 2, 'Zapatos Guinda Urbanos', '/cosmetics/zapatos/zapatos_2.png', '/cosmetics/zapatos/zapatos_2_thumb.png', 15, '["zapatos", "guinda", "calzado"]', 'ACTIVE', FALSE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name), sprite_url=VALUES(sprite_url), thumbnail_url=VALUES(thumbnail_url), z_index=VALUES(z_index), status=VALUES(status);

-- 3. Insertar Activos de Ropa Inferior en categoría 3 (ropa_inferior)
INSERT INTO cosmetic_assets (id, category_id, name, sprite_url, thumbnail_url, z_index, tags, status, is_default, supports_tint, obtainable)
VALUES 
(9501, 3, 'Pantalón Negro Clásico', '/cosmetics/ropa_inferior/ropa_inf1.png', '/cosmetics/ropa_inferior/ropa_inf1_thumb.png', 20, '["pantalon", "negro", "ropa_inferior"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9502, 3, 'Bermuda Mostaza', '/cosmetics/ropa_inferior/ropa_inf2.png', '/cosmetics/ropa_inferior/ropa_inf2_thumb.png', 20, '["bermuda", "mostaza", "ropa_inferior"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9503, 3, 'Short Gris Claro', '/cosmetics/ropa_inferior/ropa_inf3.png', '/cosmetics/ropa_inferior/ropa_inf3_thumb.png', 20, '["short", "gris", "ropa_inferior"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9504, 3, 'Short Rosa', '/cosmetics/ropa_inferior/ropa_inf4.png', '/cosmetics/ropa_inferior/ropa_inf4_thumb.png', 20, '["short", "rosa", "ropa_inferior"]', 'ACTIVE', FALSE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name), sprite_url=VALUES(sprite_url), thumbnail_url=VALUES(thumbnail_url), z_index=VALUES(z_index), status=VALUES(status);

-- 4. Insertar Activos de Ropa Superior en categoría 5 (ropa_superior)
INSERT INTO cosmetic_assets (id, category_id, name, sprite_url, thumbnail_url, z_index, tags, status, is_default, supports_tint, obtainable)
VALUES 
(9301, 5, 'Camisa 1', '/cosmetics/ropa_superior/camisa1.png', '/cosmetics/ropa_superior/camisa1_thumb.png', 30, '["camisa", "1", "ropa"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9302, 5, 'Camisa 2', '/cosmetics/ropa_superior/camisa2.png', '/cosmetics/ropa_superior/camisa2_thumb.png', 30, '["camisa", "2", "ropa"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9303, 5, 'Camisa 3', '/cosmetics/ropa_superior/camisa3.png', '/cosmetics/ropa_superior/camisa3_thumb.png', 30, '["camisa", "3", "ropa"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9304, 5, 'Camisa 4', '/cosmetics/ropa_superior/camisa4.png', '/cosmetics/ropa_superior/camisa4_thumb.png', 30, '["camisa", "4", "ropa"]', 'ACTIVE', FALSE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name), sprite_url=VALUES(sprite_url), thumbnail_url=VALUES(thumbnail_url), z_index=VALUES(z_index), status=VALUES(status);

-- 5. Desbloquear en inventario del Usuario 1
INSERT IGNORE INTO user_inventory (user_id, asset_id) VALUES
(1, 9401), (1, 9402),
(1, 9501), (1, 9502), (1, 9503), (1, 9504),
(1, 9301), (1, 9302), (1, 9303), (1, 9304);
