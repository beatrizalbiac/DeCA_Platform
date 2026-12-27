-- Datos de prueba solo para desarrollo local.
-- Requiere que la empresa B12345674 ya esté registrada (POST /companies).
DELETE FROM decas WHERE id LIKE 'seed-%';

INSERT INTO decas (id, status, shipper_nif, shipper_name, shipper_address,
                   carrier_nif, carrier_name, created_by_company_id, created_at)
VALUES
  ('seed-1', 'draft', 'B12345674', 'Transportes Prueba SL', 'Calle Mayor 1, Zaragoza',
   'B76543214', 'Transportes Norte SL',
   (SELECT id FROM companies WHERE nif = 'B12345674'), '2026-12-01 10:00:00'),
  ('seed-2', 'issued', 'B76543214', 'Transportes Norte SL', 'Calle Sur 5, Huesca',
   'B12345674', 'Transportes Prueba SL',
   (SELECT id FROM companies WHERE nif = 'B12345674'), '2026-12-15 10:00:00'),
  ('seed-3', 'issued', 'A58818501', 'Otra Empresa SA', 'Avenida 3, Teruel',
   'A58818501', 'Otra Empresa SA',
   (SELECT id FROM companies WHERE nif = 'B12345674'), '2026-12-10 10:00:00');
