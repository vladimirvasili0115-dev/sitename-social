-- bottle2_gift_rules sutunlari + 1 numune sətir
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'bottle2_gift_rules'
ORDER BY ordinal_position;

-- numune: hazirda olan "dance" jesti nece saxlanilir?
SELECT * FROM bottle2_gift_rules WHERE gift = 'g:dance' OR gift LIKE 'g:%' LIMIT 3;
