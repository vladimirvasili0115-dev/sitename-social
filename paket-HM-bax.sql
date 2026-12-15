-- Oxumaq ucundur. Nəticəni bura qoyun.
-- 1) bottle_frame RPC-nin movcud mentini oxu
SELECT pg_get_functiondef(p.oid) AS src
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.proname = 'bottle_frame';

-- 2) bottle2-da da bir frame RPC var?
SELECT p.proname, pg_get_function_arguments(p.oid) AS args
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.proname LIKE '%frame%'
ORDER BY p.proname;
