-- paket-HK-bax: bottle2_testers sütunlarını göstər.
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'bottle2_testers'
ORDER BY ordinal_position;
