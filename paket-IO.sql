-- paket-IO: VIP+ masa #555 (id 1000555) daimi olur - sahibin VIP+ bitende de silinmir ve siyahida qalir.
update bottle_tables set permanent = true where id = 1000555;

select id, plus_owner, permanent as io_ok from bottle_tables where id = 1000555;
