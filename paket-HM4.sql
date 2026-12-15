-- 10 GM jestini bottle2_gift_rules-a elave et (bottle2_gesture RPC bunlari qebul etsin)
INSERT INTO bottle2_gift_rules (gift, kind, n, price) VALUES
  ('g:gm_salam',   'free', 0, 1),
  ('g:gm_tezim',   'free', 0, 1),
  ('g:gm_sevinc',  'free', 0, 2),
  ('g:gm_qezeb',   'free', 0, 2),
  ('g:gm_dusunce', 'free', 0, 1),
  ('g:gm_gulus',   'free', 0, 2),
  ('g:gm_yuxu',    'free', 0, 1),
  ('g:gm_reqs',    'free', 0, 2),
  ('g:gm_alqis',   'free', 0, 1),
  ('g:gm_qorxu',   'free', 0, 1)
ON CONFLICT (gift) DO UPDATE SET kind = EXCLUDED.kind, n = EXCLUDED.n, price = EXCLUDED.price;
