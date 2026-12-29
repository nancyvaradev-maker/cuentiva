# Configuración de ARCA en Cuentiva

Fecha: 28 de diciembre de 2026.

Cuentiva usa un certificado por contribuyente emisor. El estudio carga la configuración. El CUIT emisor es el del cliente, no el mail de login.

No pegues claves fiscales, certificados ni claves privadas en chats, tickets o el repositorio.

## Variables

| Variable | Uso | Valor por defecto |
| --- | --- | --- |
| `AUTH_SECRET` | Firma de la sesión del estudio | En desarrollo hay un fallback local. En producción es obligatorio. |
| `ARCA_SECRET` | Cifrado de claves privadas y tickets | En desarrollo puede reutilizar `AUTH_SECRET`. En producción es obligatorio y distinto de `AUTH_SECRET`. |
| `ARCA_ENV` | Ambiente de WSAA y WSFE | `homo`. Solo `prod` cambia a producción. |
| `DATABASE_URL` | Persistencia | Obligatorio |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Login del estudio | En producción el ingreso solo con mail queda bloqueado. |

`.env.example` no trae secretos y deja `ARCA_ENV=homo`.

## Homologación

1. El cliente emisor tiene que tener CUIT en Cuentiva.
2. En Facturación, elegí ese cliente y generá el CSR.
3. El titular o representante entra a WSASS con su clave fiscal, crea el certificado de testing y autoriza `wsfe` para ese CUIT.
4. Pegá el certificado en Cuentiva y guardá el punto de venta de webservices de homologación.
5. Usá **Probar conexión**. Eso autentica y consulta el último número. No emite un comprobante.
6. Recién después pedí un CAE de prueba. La pantalla muestra: **Prueba: no es un comprobante fiscal de producción**.

Los certificados de WSASS no sirven en producción.

## Producción

No actives producción en esta etapa.

Cuando corresponda:

1. El contribuyente obtiene el certificado en Administrador de Certificados Digitales.
2. Asocia ese certificado a `wsfe` en Administrador de Relaciones de Clave Fiscal.
3. Habilita un punto de venta de comprobantes en línea / webservices.
4. Cuentiva tiene que pasar `ARCA_ENV=prod` y usar un certificado de producción. El de homologación no alcanza.

Cuentiva no tiene una autorización general para emitir a nombre de todos los estudios.

## VEPs

Cuentiva prepara y sigue el registro. No genera el VEP ni paga.

1. El estudio carga impuesto, período, importe y vencimientos.
2. El contribuyente o el estudio genera el VEP en Presentación de DDJJ y Pagos.
3. El número se carga en Cuentiva.
4. Si el estudio informa el pago, el estado queda **Pago informado por el estudio**. Eso no es una confirmación de ARCA.

La API `SETIWS-PAGO-API` es para organismos con convenio. No está habilitada para este uso.

## Qué hace cada parte

- **Cuentiva**: genera CSR, guarda certificado cifrado, pide ticket, solicita CAE en el ambiente configurado y guarda el resultado.
- **Estudio**: elige el cliente emisor, carga certificado y punto de venta, revisa la factura y opera VEPs a mano.
- **Contribuyente**: autoriza el certificado y el servicio en ARCA. En producción, también el punto de venta real.
