# Cuentiva

Conversor de extractos bancarios de PDF a Excel para estudios contables, con portal de clientes.

## Desarrollo

```bash
npm install
npx next dev --port 3457
```

Abrí [http://localhost:3457](http://localhost:3457).

## Qué incluye esta versión

- Web de marketing
- Demo visual con datos de ejemplo
- Conversión real de PDF digitales a Excel
- Control de cadena de saldos y cierre de tarjeta
- Login del estudio (Google si hay credenciales; mail local en desarrollo)
- Planes pagos para activar el portal
- Link por cliente para que suba extractos o resúmenes
- Lista del estudio con los archivos recibidos
- Facturación electrónica en homologación de ARCA, con CSR y certificado por cliente
- VEPs del estudio: preparación manual, recordatorio mensual y seguimiento del número

## Variables

```
AUTH_SECRET=
ARCA_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
DATABASE_URL=
DATABASE_URL_UNPOOLED=
ARCA_ENV=homo
```

El nombre del producto es Cuentiva. El código está en https://github.com/nancyvaradev-maker/cuentiva.
