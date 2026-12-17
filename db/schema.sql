-- Esquema común de la base de datos (MariaDB 11).
-- Cualquier cambio se avisa al grupo antes de hacerlo.
-- Identificadores: UUID v7 generados en Node con la librería uuid (CHAR(36)).
-- Fechas: DATETIME(3) en UTC.

CREATE TABLE IF NOT EXISTS companies (
  id                          CHAR(36)     NOT NULL,
  nif                         VARCHAR(9)   NOT NULL,
  legal_name                  VARCHAR(200) NOT NULL,
  address                     VARCHAR(300) NOT NULL,
  has_transport_authorization BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at                  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_companies_nif (nif)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parte 2
CREATE TABLE IF NOT EXISTS users (
  id            CHAR(36)               NOT NULL,
  company_id    CHAR(36)               NOT NULL,
  email         VARCHAR(254)           NOT NULL,
  password_hash VARCHAR(100)           NOT NULL,
  role          ENUM('admin','member') NOT NULL DEFAULT 'member',
  created_at    DATETIME(3)            NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  CONSTRAINT fk_users_company FOREIGN KEY (company_id) REFERENCES companies (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parte 3. Expedidor y transportista van por NIF para admitir empresas no registradas (R12).
CREATE TABLE IF NOT EXISTS decas (
  id                         CHAR(36)     NOT NULL,
  status                     ENUM('draft','issued','in_transit','completed') NOT NULL DEFAULT 'draft',
  shipper_nif                VARCHAR(9)   NOT NULL,
  shipper_name               VARCHAR(200) NOT NULL,
  shipper_address            VARCHAR(300) NOT NULL,
  carrier_nif                VARCHAR(9)   NOT NULL,
  carrier_name               VARCHAR(200) NOT NULL,
  transport_date             DATE         NULL,
  tractor_plate              VARCHAR(15)  NULL,
  trailer_plate              VARCHAR(15)  NULL,
  special_authorization      VARCHAR(200) NULL,
  remarks                    TEXT         NULL,
  created_by_company_id      CHAR(36)     NOT NULL,
  shipper_data_by_company_id CHAR(36)     NULL,
  carrier_data_by_company_id CHAR(36)     NULL,
  current_version            INT          NOT NULL DEFAULT 0,
  public_token               VARCHAR(64)  NULL,
  issued_at                  DATETIME(3)  NULL,
  completed_at               DATETIME(3)  NULL,
  created_at                 DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at                 DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_decas_public_token (public_token),
  KEY idx_decas_shipper_nif (shipper_nif),
  KEY idx_decas_carrier_nif (carrier_nif),
  CONSTRAINT fk_decas_created_by FOREIGN KEY (created_by_company_id) REFERENCES companies (id),
  CONSTRAINT fk_decas_shipper_data_by FOREIGN KEY (shipper_data_by_company_id) REFERENCES companies (id),
  CONSTRAINT fk_decas_carrier_data_by FOREIGN KEY (carrier_data_by_company_id) REFERENCES companies (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parte 3
CREATE TABLE IF NOT EXISTS shipments (
  id           CHAR(36)      NOT NULL,
  deca_id      CHAR(36)      NOT NULL,
  position     INT           NOT NULL,
  origin       VARCHAR(200)  NOT NULL,
  destination  VARCHAR(200)  NOT NULL,
  goods_nature VARCHAR(200)  NOT NULL,
  weight_kg    DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_shipments_position (deca_id, position),
  CONSTRAINT fk_shipments_deca FOREIGN KEY (deca_id) REFERENCES decas (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parte 3 escribe la versión; parte 4 rellena pdf_s3_key y pdf_sha256. Nunca se borra (R10).
CREATE TABLE IF NOT EXISTS deca_versions (
  id                    CHAR(36)     NOT NULL,
  deca_id               CHAR(36)     NOT NULL,
  version               INT          NOT NULL,
  reason                TEXT         NULL,
  changed_by_user_id    CHAR(36)     NOT NULL,
  changed_by_company_id CHAR(36)     NOT NULL,
  snapshot              JSON         NOT NULL,
  pdf_s3_key            VARCHAR(300) NULL,
  pdf_sha256            CHAR(64)     NULL,
  created_at            DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_deca_versions (deca_id, version),
  CONSTRAINT fk_versions_deca FOREIGN KEY (deca_id) REFERENCES decas (id),
  CONSTRAINT fk_versions_user FOREIGN KEY (changed_by_user_id) REFERENCES users (id),
  CONSTRAINT fk_versions_company FOREIGN KEY (changed_by_company_id) REFERENCES companies (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
