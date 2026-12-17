-- paket-IE: "z:rose" (damcılı qırmızı qızılgül, 1 ❤) foto üzərinə atılan hədiyyədir, sağ alt künc hədiyyəsi deyil.
-- Canlı bottle2_is_corner_gift siyahısından yalnız 'z:rose' çıxarılır: bundan sonra o, susdurucu dinamiti açmır.
-- Başqa heç nə dəyişmir. SQL Editor-da Ctrl+A, Run. SONRA deploy.

do $blk$
declare src text; old text := '''z:rose'',';
begin
  src := pg_get_functiondef('public.bottle2_is_corner_gift(text)'::regprocedure);
  if position(old in src) = 0 then raise notice 'z:rose artıq siyahıda yoxdur'; return; end if;
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then raise exception 'z:rose siyahıda bir dəfədən çox tapıldı, heç nə dəyişmədi'; end if;
  execute replace(src, old, '');
end $blk$;

-- Yoxlama: qizilgul_kunc = false, kunc_hediyye_sayi = 609, diger_qizilgul_kunc = true (z:roseinglass künc olaraq qalır)
select public.bottle2_is_corner_gift('z:rose') as qizilgul_kunc,
       cardinality(regexp_split_to_array(substring(pg_get_functiondef('public.bottle2_is_corner_gift(text)'::regprocedure) from 'array\[(.*)\]'), ',')) as kunc_hediyye_sayi,
       public.bottle2_is_corner_gift('z:roseinglass') as diger_qizilgul_kunc;
