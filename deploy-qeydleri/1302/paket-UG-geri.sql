-- paket-UG-geri: təmir bitdi, Butulka Global (V2) yenidən hamıya açılır. Sayta yükləmə lazım deyil.
-- Supabase SQL Editor: Ctrl+A, Run. Nəticə true olmalıdır. Yenidən bağlamaq: paket-UG.sql.
update public.bottle2_pause set closed = false;
select not closed as hamiya_aciqdir from public.bottle2_pause;
