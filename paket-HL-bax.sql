-- paket-HL-bax: bottle2 balans cədvəlinin adını və sütunlarını tap.
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND (table_name LIKE 'bottle2_wallet%' OR table_name LIKE 'bottle2_heart%' OR table_name LIKE 'bottle2_balance%' OR table_name LIKE 'bottle2_user%')
ORDER BY table_name;

-- robot2_d68b-in indiki balansı:
SELECT c.column_name, c.data_type
FROM information_schema.columns c
JOIN information_schema.tables t ON t.table_name = c.table_name
WHERE t.table_schema = 'public'
  AND t.table_name LIKE 'bottle2_%'
  AND (c.column_name LIKE '%heart%' OR c.column_name LIKE '%balance%' OR c.column_name LIKE '%coin%')
ORDER BY c.table_name, c.ordinal_position;
