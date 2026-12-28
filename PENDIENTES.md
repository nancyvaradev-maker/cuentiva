# Pendientes de Cuentiva

Lista al 28 de diciembre de 2026. Lo que ya funciona queda fuera: conversor de cuenta y tarjeta, portal, inbox, imputaciones, login, planes de prueba, facturación en homologación y VEPs con número cargado a mano.

## Publicar

- [ ] Actualizar Next.js. El proyecto está en `16.4.3` y el overlay de desarrollo marca esa versión como desactualizada.
- [x] Repo en GitHub: https://github.com/nancyvaradev-maker/cuentiva. El código local sigue en `C:\Users\pacu\Documents\proyectos\cuadre`.
- [ ] Deploy en Vercel, con las variables de `.env.local` cargadas en el hosting.
- [ ] Dominio propio. Google OAuth sigue en Testing: el login público pide un dominio HTTPS propio. Un `*.vercel.app` no alcanza.
- [ ] Pasar Google OAuth de Testing a producción, después del dominio. El ID del proyecto de Google Cloud sigue siendo `cuadre-519103` y no se puede cambiar.
- [ ] Cambiar el mail de contacto. El sitio, privacidad y el pie muestran `hola@cuadre.ar`.
- [ ] Renombrar la carpeta `cuadre` a Cuentiva, si se quiere alinear el disco con el nombre del producto.
- [ ] Sacar el secreto de desarrollo de la sesión. Si falta `AUTH_SECRET`, el código usa `cuadre-dev-secret-change-me`.

## Cobro y portal

- [ ] Cobro real de la suscripción. Freelance, Estudio y Cowork se activan sin pago. Precios, Cómo funciona y Términos lo dicen.
- [ ] Envío de archivos al Google Drive del estudio. Privacidad y el FAQ lo dejan para después.
- [ ] Borrador de asientos a partir de las imputaciones. Cowork hoy deja la base: inbox e imputaciones.

## Conversor

- [ ] Lectores dedicados por banco. El FAQ dice que todavía no hay uno por cada entidad: se detecta el banco y, si el PDF es tabular, se intenta leer igual.
- [ ] PDF escaneado o foto. Esta versión lee solo PDF digital con texto seleccionable.
- [ ] Soporte para calibrar un banco, que Estudio y Cowork prometen. Hoy el pedido queda en Contacto.

## Facturación y VEPs

- [ ] Probar un CAE real en homologación. Hace falta el certificado de ARCA del cliente: el CSR ya se genera, pero sin certificado el pedido queda rechazado.
- [ ] Facturación en producción. El código ya tiene los endpoints de producción; el ambiente por defecto es `ARCA_ENV=homo`. Falta certificado de producción, punto de venta real y el paso de homologación a producción.
- [ ] Comprobante descargable de la factura. Hoy se guarda el CAE y el número; no hay PDF de la factura.
- [ ] Generación automática del VEP. La API oficial de ARCA es solo para organismos con convenio. Hoy Cuentiva arma el volante, lo programa y el estudio carga el número que saca en Presentación de DDJJ y Pagos.
- [ ] Seguimiento automático del pago del VEP. Hoy el estado pagado se marca a mano.

## Datos de prueba

- [ ] Limpiar en Neon el estudio de prueba de facturación y VEPs, cuando ya no haga falta. Quedó un cliente de homologación con CSR generado y VEPs de diciembre 2026.

## Orden sugerido

1. Actualizar Next.js.
2. Vercel y dominio.
3. Google OAuth en producción y mail de contacto.
4. Cobro real, antes de ofrecer los planes pagos.
5. Certificado de homologación y CAE de prueba.
6. Drive, lectores por banco y asientos.
7. Facturación en producción, cuando el estudio tenga certificado real.
