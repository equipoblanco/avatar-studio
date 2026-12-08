-- ==============================================================================
-- V5__add_mango_and_local_cosmetics.sql
-- Plataforma Modular de Identidad Digital (Avatar Studio 2D)
-- Sincronización de cosméticos de Mango: Rostro (Ojos y Bocas) y Cabello
-- ==============================================================================

-- 1. Actualizar categoría base para Mango
UPDATE categories SET name = 'Cuerpo', default_asset_id = 1 WHERE id = 1;
UPDATE categories SET name = 'Rostro' WHERE id = 4;
UPDATE categories SET name = 'Cabello' WHERE id = 7;

-- 2. Asegurar que las 7 categorías oficiales estén vigentes
-- 1: cuerpo_base, 2: calzado, 3: ropa_inferior, 4: rostro, 5: ropa_superior, 6: accesorios, 7: peinado

-- 2.1 Cuerpos de Mango (Maduro, Pintón y Verde)
INSERT INTO cosmetic_assets (id, category_id, name, sprite_url, thumbnail_url, z_index, tags, status, is_default, supports_tint, obtainable)
VALUES 
(1, 1, 'Mango Maduro', '/mango_base.png', '/mango_base.png', 10, '["mango", "maduro", "cuerpo"]', 'ACTIVE', TRUE, FALSE, FALSE),
(2, 1, 'Mango Pintón', '/mango_pinton.png', '/mango_pinton.png', 10, '["mango", "pinton", "cuerpo"]', 'ACTIVE', FALSE, FALSE, TRUE),
(3, 1, 'Mango Verde', '/mango_verde.png', '/mango_verde.png', 10, '["mango", "verde", "cuerpo"]', 'ACTIVE', FALSE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name), sprite_url=VALUES(sprite_url), thumbnail_url=VALUES(thumbnail_url);

-- 3. Insertar Activos de Rostro: Ojos (1..6) en categoría 4 (rostro)
INSERT INTO cosmetic_assets (id, category_id, name, sprite_url, thumbnail_url, z_index, tags, status, is_default, supports_tint, obtainable)
VALUES 
(9001, 4, 'Ojos 1', '/cosmetics/Rostro/ojos/ojos_1.png', '/cosmetics/Rostro/ojos/ojos_1_thumb.png', 40, '["ojos", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9002, 4, 'Ojos 2', '/cosmetics/Rostro/ojos/ojos_2.png', '/cosmetics/Rostro/ojos/ojos_2_thumb.png', 40, '["ojos", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9003, 4, 'Ojos 3', '/cosmetics/Rostro/ojos/ojos_3.png', '/cosmetics/Rostro/ojos/ojos_3_thumb.png', 40, '["ojos", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9004, 4, 'Ojos 4', '/cosmetics/Rostro/ojos/ojos_4.png', '/cosmetics/Rostro/ojos/ojos_4_thumb.png', 40, '["ojos", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9005, 4, 'Ojos 5', '/cosmetics/Rostro/ojos/ojos_5.png', '/cosmetics/Rostro/ojos/ojos_5_thumb.png', 40, '["ojos", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9006, 4, 'Ojos 6', '/cosmetics/Rostro/ojos/ojos_6.png', '/cosmetics/Rostro/ojos/ojos_6_thumb.png', 40, '["ojos", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name), sprite_url=VALUES(sprite_url), thumbnail_url=VALUES(thumbnail_url);

-- 4. Insertar Activos de Rostro: Bocas (1..6) en categoría 4 (rostro)
INSERT INTO cosmetic_assets (id, category_id, name, sprite_url, thumbnail_url, z_index, tags, status, is_default, supports_tint, obtainable)
VALUES 
(9101, 4, 'Boca 1', '/cosmetics/Rostro/bocas/boca_1.png', '/cosmetics/Rostro/bocas/boca_1_thumb.png', 41, '["boca", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9102, 4, 'Boca 2', '/cosmetics/Rostro/bocas/boca_2.png', '/cosmetics/Rostro/bocas/boca_2_thumb.png', 41, '["boca", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9103, 4, 'Boca 3', '/cosmetics/Rostro/bocas/boca_3.png', '/cosmetics/Rostro/bocas/boca_3_thumb.png', 41, '["boca", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9104, 4, 'Boca 4', '/cosmetics/Rostro/bocas/boca_4.png', '/cosmetics/Rostro/bocas/boca_4_thumb.png', 41, '["boca", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9105, 4, 'Boca 5', '/cosmetics/Rostro/bocas/boca_5.png', '/cosmetics/Rostro/bocas/boca_5_thumb.png', 41, '["boca", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9106, 4, 'Boca 6', '/cosmetics/Rostro/bocas/boca_6.png', '/cosmetics/Rostro/bocas/boca_6_thumb.png', 41, '["boca", "rostro"]', 'ACTIVE', FALSE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name), sprite_url=VALUES(sprite_url), thumbnail_url=VALUES(thumbnail_url);

-- 5. Insertar Activos de Cabello (1..4) en categoría 7 (peinado)
INSERT INTO cosmetic_assets (id, category_id, name, sprite_url, thumbnail_url, z_index, tags, status, is_default, supports_tint, obtainable)
VALUES 
(9201, 7, 'Cabello 1', '/cosmetics/cabello/cabello_1.png', '/cosmetics/cabello/cabello_1_thumb.png', 50, '["cabello", "mango"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9202, 7, 'Cabello 2', '/cosmetics/cabello/cabello_2.png', '/cosmetics/cabello/cabello_2_thumb.png', 50, '["cabello", "mango"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9203, 7, 'Cabello 3', '/cosmetics/cabello/cabello_3.png', '/cosmetics/cabello/cabello_3_thumb.png', 50, '["cabello", "mango"]', 'ACTIVE', FALSE, FALSE, TRUE),
(9204, 7, 'Cabello 4', '/cosmetics/cabello/cabello_4.png', '/cosmetics/cabello/cabello_4_thumb.png', 50, '["cabello", "mango"]', 'ACTIVE', FALSE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name), sprite_url=VALUES(sprite_url), thumbnail_url=VALUES(thumbnail_url);

-- 6. Desbloquear en inventario del Usuario 1
INSERT IGNORE INTO user_inventory (user_id, asset_id) VALUES
(1, 1), (1, 2), (1, 3),
(1, 9001), (1, 9002), (1, 9003), (1, 9004), (1, 9005), (1, 9006),
(1, 9101), (1, 9102), (1, 9103), (1, 9104), (1, 9105), (1, 9106),
(1, 9201), (1, 9202), (1, 9203), (1, 9204);
