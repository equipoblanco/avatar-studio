-- ==============================================================================
-- V6__remove_calzado_and_ropa_inferior_cosmetics.sql
-- Eliminación de cosméticos de las categorías Ropa Inferior (3) y Calzado (2)
-- ==============================================================================

-- 1. Eliminar referencias de inventario de usuario de los activos en calzado (2) y ropa inferior (3)
DELETE FROM user_inventory 
WHERE asset_id IN (SELECT id FROM cosmetic_assets WHERE category_id IN (2, 3));

-- 2. Eliminar reglas de incompatibilidad asociadas a estos activos
DELETE FROM incompatibility_rules 
WHERE asset_a_id IN (SELECT id FROM cosmetic_assets WHERE category_id IN (2, 3))
   OR asset_b_id IN (SELECT id FROM cosmetic_assets WHERE category_id IN (2, 3));

-- 3. Limpiar activo por defecto de las categorías calzado y ropa inferior
UPDATE categories SET default_asset_id = NULL WHERE id IN (2, 3);

-- 4. Eliminar todos los activos cosméticos de calzado y ropa inferior
DELETE FROM cosmetic_assets WHERE category_id IN (2, 3);
