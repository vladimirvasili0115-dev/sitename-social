-- paket-HJ-bax: bottle2_testers cədvəlinin sütunlarını və robot2_d68b nickinin profilini oxu.
SELECT column_name, data_type FROM information_schema.columns
WHERE table_name = 'bottle2_testers' ORDER BY ordinal_position;

SELECT id, name, handle FROM profiles WHERE handle = 'robot2_d68b' OR name = 'robot2_d68b';
