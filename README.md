# DeCA_Platform

Plataforma de gestión de DeCA (Documento electrónico de Control Administrativo) para Computación
Concurrente y Distribuida en la Nube. API REST en Node.js desplegada en AWS.

## Requisitos

- Node.js 22 (`nvm use` lee la versión de `.nvmrc`)
- Docker (para la base de datos local)

## Arrancar en local

```bash
npm install
cp .env.example .env          # y cambia JWT_SECRET
docker compose up -d          # MariaDB 11 en localhost:3307; crea las tablas de db/schema.sql
npm run dev                   # API en http://localhost:3000
```

Comprobación rápida: `GET http://localhost:3000/health` debe devolver `{ "status": "ok" }`.

## Estructura

| Carpeta          | Parte | Contenido                                       |
| ---------------- | ----- | ----------------------------------------------- |
| `infra/`         | 1     | Infraestructura y despliegue en AWS             |
| `src/signing/`   | 1     | `signPdf` (firma PAdES)                         |
| `src/auth/`      | 2     | Empresas, usuarios, login, búsqueda de DeCAs    |
| `public/`        | 2     | Front-end simple                                |
| `src/decas/`     | 3     | DeCAs, envíos y versiones                       |
| `src/documents/` | 4     | PDF, QR, S3 y enlace público `/d/:token`        |
| `src/common/`    | Todas | Configuración, pool de MariaDB y errores        |
| `db/`            | Todas | `schema.sql`: esquema común de la base de datos |

Cada módulo de `src/` tiene `*.routes.js`, `*.controller.js`, `*.service.js` y `*.repository.js`.

Si cambia `db/schema.sql`, hay que recrear la base de datos local con `npm run db:reset`
(borra los datos locales).

## Normas

- Nunca se sube un `.env`, contraseñas, claves de AWS ni certificados.
- Cada uno trabaja en su rama y entra en `main` con pull request.
- Commits con prefijo: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.

## Despliegue en AWS

Pendiente (parte 1).
