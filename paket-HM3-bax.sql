-- Oxumaq ucun: bottle2_gesture RPC-sin mentini ver, bilek gm_* ids qebul edir yoxsa yox
SELECT pg_get_functiondef(p.oid) AS src
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.proname = 'bottle2_gesture';
