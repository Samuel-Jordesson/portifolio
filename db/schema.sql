-- Tabelas do site. Pode rodar pelo phpMyAdmin (hPanel) ou com: npm run db:setup

CREATE TABLE IF NOT EXISTS projects (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug        VARCHAR(160) NOT NULL UNIQUE,       -- endereço: /projetos/<slug>
  title       VARCHAR(200) NOT NULL,
  summary     TEXT,
  year        VARCHAR(10),
  tags        VARCHAR(500),                       -- separadas por vírgula: "React, Node.js"
  image       VARCHAR(500),                       -- URL ou caminho em public/
  site        VARCHAR(500),
  repo        VARCHAR(500),
  content     MEDIUMTEXT,                         -- texto da página (## título, - lista, ![alt](img))
  sort_order  INT NOT NULL DEFAULT 0,             -- maior aparece primeiro
  published   TINYINT(1) NOT NULL DEFAULT 1,      -- 0 = rascunho (não aparece no site)
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS posts (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug          VARCHAR(160) NOT NULL UNIQUE,     -- endereço: /blog/<slug>
  title         VARCHAR(200) NOT NULL,
  summary       TEXT,
  image         VARCHAR(500),
  content       MEDIUMTEXT,
  published_at  DATE NOT NULL,                    -- data que aparece no post; mais nova primeiro
  published     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
