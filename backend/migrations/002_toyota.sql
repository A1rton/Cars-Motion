INSERT INTO brands (id,name,sort_order)
SELECT 'toyota','Toyota',11 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE id='toyota' OR TRIM(name)='Toyota');
