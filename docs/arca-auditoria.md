# Auditoría de facturación y VEP

Fecha: 28 de diciembre de 2026.

Esta pasada completó el recorrido local de homologación y dejó el VEP como preparación manual. No se emitió un CAE real ni se generó un VEP en ARCA: en la base hay un CSR de homologación sin certificado.

## Fuentes consultadas

- [Webservices de factura electrónica](https://www.arca.gob.ar/ws/documentacion/ws-factura-electronica.asp), manual WSFEv1 v4.8 del 1 de diciembre de 2026.
- [WSAA](https://www.arca.gob.ar/ws/documentacion/wsaa.asp) y [manual del desarrollador](https://www.arca.gob.ar/ws/WSAA/WSAAmanualDev.pdf).
- [WSASS](https://www.arca.gob.ar/ws/WSASS/html/conceptos.html).
- [Emisión y autorización](https://www.arca.gob.ar/fe/emision-autorizacion/solicitud-autorizacion.asp).
- [Especificaciones del QR](https://www.arca.gob.ar/fe/qr/documentos/QRespecificaciones.pdf).
- [Pagos con VEP](https://www.arca.gob.ar/comoPagarImpuestos/ayuda/pagos-con-VEP.asp).
- [Obtener VEP](https://www.argentina.gob.ar/servicio/obtener-volante-electronico-de-pagos-vep).
- [Catálogo de WS](https://www.arca.gob.ar/ws/documentacion/catalogo.asp) y [SETIWS-PAGO-API](https://www.arca.gob.ar/ws/SETIWS-PAGO-API/Manual_para_el_desarrollador_setiws-pago-api.pdf).

## Matriz

| Componente | Estado | Evidencia en código | Verificación realizada | Falta o problema |
| --- | --- | --- | --- | --- |
| Login y permisos del estudio | Implementado y probado en local | `src/lib/arca/guard.ts`, `src/lib/session.ts`, `src/app/api/auth/local/route.ts` | El login local queda bloqueado en producción. Las APIs piden sesión y pertenencia al estudio. | En producción hace falta Google. |
| Vinculación del CUIT emisor | Parcial | `src/lib/arca/issue.ts`, `getClientForStudio` | El emisor es el cliente del estudio. | Falta certificado para emitir. |
| Certificados y secretos | Implementado sin verificar externamente | `src/lib/arca/certs.ts`, `src/lib/arca/secrets.ts` | Pruebas locales de clave, vencimiento y cifrado. | En la base hay 1 CSR sin certificado. |
| WSAA | Implementado sin verificar externamente | `src/lib/arca/wsaa.ts`, `src/lib/arca/session.ts` | El código pide ticket a homologación. | 0 tickets en base: no hubo autenticación real. |
| Autorización de comprobantes | Implementado sin verificar externamente | `src/lib/arca/wsfe.ts`, `src/lib/arca/issue.ts` | Fixtures de CAE, rechazo y consulta. | No hay CAE real. |
| Numeración y reintentos | Implementado y probado en local | `reserveInvoiceNumber`, `FECompConsultar` | El número se reserva con lock. Un timeout queda **Resultado por confirmar**. | Falta probarlo contra ARCA. |
| PDF y archivo fiscal | Implementado y probado en local | `src/lib/arca/invoice-pdf.ts`, `src/lib/arca/qr.ts` | El PDF sale solo si hay CAE persistido y lleva marca de homologación. | El PDF no reemplaza la autorización. |
| VEP preparado localmente | Implementado y probado en local | `src/app/api/veps/route.ts`, `src/components/veps-panel.tsx` | Estados: preparado, generado externamente, pago informado por el estudio. | Sigue siendo carga manual. |
| Generación externa de VEP | No implementado | No hay cliente de SETIWS-PAGO-API | La API oficial pide convenio de organismo. | Cuentiva no genera el VEP. |
| Seguimiento de pago | Parcial | `PATCH /api/veps/[vepId]` | El estudio puede informar el pago. | No hay confirmación oficial. |

Estados usados: **implementado y probado**, **implementado sin verificar externamente**, **parcial**, **simulado**, **no implementado**.

## Qué se corrigió o completó

- Revisión previa, estados de factura, reserva de número, consulta si se corta la respuesta y PDF de homologación.
- Validación de vencimiento del certificado.
- Cifrado de tickets y `ARCA_SECRET` separado en producción.
- Login local bloqueado en producción.
- VEP con aviso explícito, vencimientos separados y estados honestos.
- Textos de Precios: facturación en homologación y VEP como preparación manual.

## Qué se probó

- Local: tipos, tests de importes, validación, fixtures WSFE, certificados, cifrado, QR y estados de VEP.
- Contra ARCA: no se pidió CAE ni ticket, porque no hay certificado cargado.
- Base: migración compatible de columnas nuevas. No se reescribieron facturas ni VEPs existentes.

## Bloqueos

- Falta el certificado de homologación y la autorización de `wsfe` en WSASS.
- Producción queda apagada (`ARCA_ENV=homo`).
- La generación automática de VEP no está disponible para un estudio sin convenio.

## Próximo paso

Cuando el titular cargue el certificado de WSASS, probar conexión y un CAE de homologación. Recién entonces se puede cerrar la verificación externa.
