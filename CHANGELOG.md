# Changelog

Todas las novedades relevantes de Yumi. Formato basado en [Keep a Changelog](https://keepachangelog.com/es/), versionado [SemVer](https://semver.org/lang/es/).

> Regla: cada tanda de features = bump de versión (MINOR), entrada en este archivo, tag de git (`vX.Y.Z`) y redeploy. `1.0.0` = lanzamiento del **asistente completo** (no solo finanzas).

## [Unreleased]

## [1.9.0] - 2026-12-29
### Added
- **Entrar con la cuenta Patio**, la misma de todas las apps (`vps_current/patio.py`). La primera vez se escribe el usuario y la clave de Yumi, y las dos cuentas quedan unidas. Apagado hasta cargar `PATIO_URL` y `PATIO_CLIENT_SECRET` (igual a `CLIENT_SECRET_YUMI` en la cuenta) en el `.env` del servidor. El ingreso de siempre sigue andando.
### Fixed
- **Reiniciar el servicio ya no cierra las sesiones de la web:** ahora se guardan en la base (`web_sessions`), con el hash del token.
- Cambiar la clave con `/password` cierra las sesiones abiertas con la anterior.

## [1.8.1] - 2026-12-29
### Changed
- **La app ya no muestra emojis:** categorías, listas, presupuestos y movimientos usan un ícono parecido al emoji guardado, y las categorías se eligen por ícono. Lo guardado no cambia y el bot sigue usando los emojis en sus mensajes.

## [1.8.0] - 2026-12-29
### Changed
- **Rediseño completo de la app, la web de presentación y el ingreso**, sobre la base visual compartida de Patio (`web-react/src/patio-ui/`, copiada sin cambios; lo propio de Yumi está en `src/styles/yumi.css`). Navegación nueva en celular y escritorio, modo claro y oscuro, gráficos, formularios en hojas, menús, avisos e íconos de la app.
- **Web de presentación nueva** (`landing/`): animaciones con el scroll, conversación de ejemplo para tocar y precios por mes o por año. Ya no usa GSAP, Lenis ni Google Fonts. Ahora son varios archivos: hay que copiar la carpeta entera (ver `deploy/README.md`).
- **Sin accesos a WhatsApp:** el ingreso, las invitaciones y la web de presentación llevan solo a Telegram. Sin `WHATSAPP_NUMBER` en el servidor, el bot tampoco ofrece enlaces ni `/vincular`.
- Borrar un movimiento muestra un solo aviso con "Deshacer" (antes salían dos seguidos).
### Fixed
- La web de presentación decía que el plan Familia es para 5 personas; es para 6.
- Un ingreso recurrente se guardaba como gasto.
- Al editar un pago fijo mensual se convertía en una sola cuota.
- La deuda de las tarjetas no contaba los planes pausados.
- Sin tarjetas cargadas no había forma de agregar la primera.
- Al editar un recordatorio la fecha aparecía vacía.
- Los eventos diarios con más de 400 días desaparecían de la agenda, y los mensuales del día 31 se corrían de fecha.
- Las tareas que vencen hoy figuraban como vencidas.
- Hábitos duplicados según tuvieran o no unidad; renombrar y borrar ahora alcanzan a todos los registros.
- Agregar un gasto o un evento sin cuenta elegida, o con un error del servidor, fallaba sin avisar.
- Un ingreso nuevo ya no arranca en una tarjeta de crédito, y los gastos sin descripción tienen título.

## [1.7.1] - 2026-08-18
### Fixed
- **Crear un evento con "repetir" desde la web ahora sí guarda la recurrencia.** El endpoint real de creación/edición de eventos vive en `crud_v2.py` (no en `web.py`); ahí faltaba el soporte de repetición, así que el evento se creaba pero sin repetirse. Se agregó `recurrence` en crear y editar → el evento **y su aviso** quedan recurrentes de verdad. (El 1.7.0 había puesto el soporte en un handler duplicado que quedaba tapado por el de crud_v2.)

## [1.7.0] - 2026-08-18
### Added
- **Crear y editar eventos desde la web:** el botón **"+ Evento"** de la Agenda ahora funciona (antes no tenía backend y no guardaba nada). Podés poner título, fecha y hora, lugar, aviso (1 h / 1 día antes) y **si se repite** (cada semana / día / mes). Los avisos se disparan igual que los del bot, y editar un evento también permite cambiar la repetición.

## [1.6.0] - 2026-08-18
### Added
- **Eventos recurrentes de verdad:** "un evento todos los martes a las 19 que se repita" ahora crea **un evento que se repite** (semanal/diario/mensual) con su aviso también recurrente — ya no un evento suelto + un recordatorio aparte para lo mismo. En la agenda web se ve **semana a semana** (varias fechas, hasta 8 por adelantado) con el cartel **"se repite cada semana"**, así queda claro que se repite. Borrar el evento borra toda la serie (y frena los avisos).
### Fixed
- **El aviso de un evento ya no aparece como card suelta:** el recordatorio ligado a un evento se muestra dentro del evento (o como "con aviso" en los recurrentes), no como una tarjeta separada que parecía un duplicado.

## [1.5.1] - 2026-08-18
### Fixed
- **Días de la semana (parte 2):** cuando hoy caía en el mismo día que pedías (p. ej. "todos los martes" un martes), a veces lo ubicaba un día antes (lunes). La tabla de fechas del parser ahora incluye también el día **de la semana que viene**, y se aclaró que "todos los X" arranca en el X más cercano (hoy incluido) → cae siempre en el día correcto.
### Added
- **Agenda: se ve que un recordatorio se repite.** Los recordatorios recurrentes muestran un cartelito **"se repite cada semana/día/mes"** en la web (como ya lo indicaba el bot).

## [1.5.0] - 2026-08-18
### Fixed
- **Días de la semana bien resueltos:** al pedirle al bot algo para "el jueves" (o varios días juntos, "martes y jueves"), a veces caía en el día equivocado (p. ej. el jueves lo ponía en viernes). Ahora el parser usa una **tabla de fechas exactas ya calculada** en vez de calcularlas él → cada día cae donde corresponde. (Los recordatorios recurrentes —"que se repita" semanal/diario— ya existían y siguen funcionando.)
### Added
- **Agenda — la tira de días ahora es un navegador real:** muestra **solo los días que tienen algo** (los días vacíos ya no aparecen) y **tocás un día para ver solo lo de ese día**, con un botón **"Todos"** para volver a la vista completa.

## [1.4.1] - 2026-08-18
### Fixed
- **Claves temporales legibles (no se podía iniciar sesión):** la contraseña temporal que da el bot al crear una cuenta ahora usa un alfabeto **sin caracteres ambiguos** (nada de `l`/`1`/`O`/`0`/`_`/`-`), así es fácil de copiar y tipear. Antes traía símbolos confusos y algunas personas no lograban entrar a la web con lo que el bot les había dado. La bienvenida además muestra **usuario y clave en líneas separadas**, cada uno para copiar de un toque.

## [1.4.0] - 2026-08-13
### Added
- **Registro autónomo (el bot deja entrar solo):** quien le escribe al bot de Telegram en frío (con `/start` o un mensaje) ahora **crea su cuenta solo** (hogar propio, plan free) sin necesitar un link de invitación. Los topes de costo (cap global diario + quota free) siguen protegiendo. Se puede apagar con `SELF_REGISTER=0`.
### Fixed
- **"¿Cómo invito a alguien?" ya no entra en loop:** el asistente reconoce el pedido de **invitar** en lenguaje natural (antes no existía ese intent → generaba una pregunta de aclaración distinta cada vez, sin seguir el hilo). Ahora responde con las dos formas: que la persona se registre sola, o el link para sumarla a tu hogar (o el aviso de "hogar completo" si tu plan no da para más).

## [1.3.0] - 2026-08-13
### Added
- **Rediseño completo de la app (estilo Mercado Pago, con atajos):** toda la interfaz se rehízo con un lenguaje visual consistente y soporte de **tema claro/oscuro**.
  - **Inicio:** disponible bien arriba con ojito para ocultar, **acciones rápidas** (Cargar gasto / Movimientos / Tarjetas), **riel de atajos personalizables** (elegís cuáles y en qué orden, hasta 6) y "Tu día".
  - **Cargar gasto en un toque:** hoja con **teclado numérico** y foco en el monto; cuenta y categoría se autocompletan con el último uso. "Cambiar tipo" lleva a la carga completa (ingreso/transferencia).
  - **Asistente:** Agenda (con modal de Nuevo evento y posponer), Tareas por integrante, Listas + plantillas, Hábitos y Notas, todo rediseñado.
  - **Finanzas:** Resumen con acciones rápidas, Movimientos con **drawer de filtros** y deshacer en línea, Detalle de tarjeta con progreso de cuotas + Registrar pago, Cuentas, Presupuestos/Metas con estado vivo, y Tendencias/Resúmenes.
  - **Transversal:** Buscar (con acciones), menú "Más" ordenado por uso, Categorías con gasto del mes, y "Yo".
- **Ingreso/egreso en varias monedas (Mercosur):** al agregar un gasto o ingreso podés elegir la **moneda** (ARS, USD, EUR, BRL, CLP, UYU, PYG, BOB). Se guarda y muestra en su moneda; el bot también las reconoce por chat. *(El total del patrimonio suma lo convertible —USD/ARS— y lista el resto por separado; la conversión de las demás es follow-up.)*
- **Feedback más claro:** aviso de **presupuesto al 80%+** en el Inicio y **"Deshacer"** al cargar un gasto.

### Changed
- **Invitar a la pareja ahora comparte un link de verdad:** tocar "Invitar por WhatsApp" abre el selector de contactos con el link listo para **mandárselo a tu pareja** (o "Compartir link" / Telegram). Antes abría tu propio chat con Yumi. Cuando la otra persona abre el link y manda el mensaje, se suma a tu hogar.

## [1.2.0] - 2026-08-13
### Added
- **Sección "Tu pareja / familia" en la web (Yo):** muestra los integrantes de tu hogar y, si tenés plan (Pareja+) y lugar, botones para invitar por **WhatsApp** o **Telegram** (o copiar el link). Antes solo se podía con el comando `/invitar` de Telegram.
### Changed
- **Invitar a la pareja es consistente en todas las superficies:** ahora "invitar" también funciona por **WhatsApp** por chat (antes los comandos no andaban igual). Núcleo compartido `family_invite()` para Telegram, WhatsApp y la web.

## [1.1.0] - 2026-08-13
### Added
- **Proactividad por WhatsApp (oficial):** los recordatorios/avisos ahora también llegan por WhatsApp (Cloud API de Meta). La ventana de servicio de 24h decide solo entre texto libre (gratis) y plantilla de utilidad. **Plan free:** recibe proactividad por WhatsApp solo si escribió en las últimas 24h (in-window, gratis; no requiere setup de Meta). De paso, se arreglan los recordatorios de usuarios WhatsApp-only que antes no se entregaban. *(Requiere setup de Meta —verificación + plantilla `yumi_aviso` + pago— para el envío fuera de ventana de planes de pago.)*
### Fixed
- **Bot caído (crash-loop):** `parse_local`/`fmt_dt` corrompían los datetimes con separador espacio (`YYYY-MM-DD HH:MM:SS`) agregándoles `T00:00` → el bot moría al arrancar y systemd lo reiniciaba en loop. Corregido (`dates.to_isoformat`, solo agrega hora a fechas solas) + test de regresión.
### Changed
- **Monitor de salud más robusto:** histéresis (no avisa por un blip o reinicio puntual) + detección de crash-loop (cuenta reinicios) → se terminó el flapeo de "caída/recuperó".

## [1.0.0] - 2026-07-02
Reescritura profunda del **módulo de Finanzas** (plan `docs/finanzas/`, 16 work packages). También incluye lo que había quedado pendiente de release en 0.12.0.

### Added
- **Transferencias y pago de tarjeta de primera clase:** tipo "Transferencia" en Agregar (Desde/Hacia) y flujo "Registrar pago" en la tarjeta. Se modelan como par de movimientos vinculados (`kind` = `transfer`/`card_payment`) que **no** contaminan los KPIs.
- **Historial completo:** navegador de mes ‹ ›, rango de fechas, presets, scroll infinito con "mostrando X de Y" (se acabó el truncado a 200) y agrupación por día con subtotal. Búsqueda de movimientos server-side sobre todo el historial.
- **Deshacer** en borrados de movimientos (papelera recuperable 30 días).
- **Presupuestos** por categoría con barras verde/ámbar/rojo, **Tendencias** (gráficos por mes y por categoría), **Resúmenes mensuales** (statements exportables), **Metas de ahorro** y **balance de pareja** ("te debe / le debés").
- **Notificaciones** de cierre y vencimiento de tarjeta y de presupuesto excedido (Telegram + push web), sin repetir.
- **Detalle de movimiento** (sheet con categoría editable, duplicar, auditoría "creado/editado"), **fecha editable** al crear/editar, **ojito** para ocultar montos, **límite de crédito** con disponible, **categorías con color y emoji**, y **sugerencia de categoría** al tipear.
- Proyección de fin de mes y aviso de gastos inusuales en Inicio; KPIs y categorías clickeables.

### Fixed
- Editar un recurrente ya no resetea su día de cobro; el "Ajuste de saldo" y las transferencias ya no inflan los KPIs del mes.
- Montos con coma decimal (formato es-AR), cotización de EUR con su propia tasa (nunca más EUR≈USD ni sumar monedas 1:1 sin cotización), cuenta solo-USD ya no se computa como pesos.
- Feedback visible (toasts de éxito/error), confirmación al compartir una cuenta, y validaciones/estados de carga que faltaban.

## [0.12.0] - 2026-06-30
### Added
- **Compartir eventos y recordatorios por integrante** (igual que notas/tareas/listas): botón Compartir → Privada / Todo el plan / Personas puntuales, con indicador. Editar = colabora quien lo recibe; borrar = solo el dueño.
- **Vincular recordatorios a eventos:** al crear/editar un recordatorio podés elegir un evento; queda enganchado debajo de ese evento en la Agenda.
### Fixed
- **Selectores (Categoría, etc.):** ya no se salen de la pantalla — tienen alto máximo y scroll.
- **Selectores en iPhone:** al tocar el desplegable abierto ya no se vuelve a abrir solo.
- **Inputs de fecha/hora en iPhone:** ya no se desbordan hacia la derecha fuera de los límites.

## [0.11.2] - 2026-06-30
### Changed
- **Iconos cargan casi al instante.** Antes se bajaba toda la tipografía de iconos (~447 KB, 5.800 iconos) y se veían en blanco hasta que terminaba; ahora se genera un **subset con solo los iconos en uso (~6 KB)** y se **precarga**. Mejora notoria en primera carga y al refrescar fuerte (típico tras deployar).
### Fixed
- Iconos que no se mostraban porque su clase no existía en la fuente: el check ✓ del selector de "Compartir" (usaba una variante *filled* no incluida) y el botón **Posponer** de Agenda (`ti-clock-snooze` → `ti-alarm-snooze`).

## [0.11.1] - 2026-06-30
### Changed
- **Todo nace privado.** Las **listas** ahora se crean **privadas** (antes nacían compartidas con todo el plan); después las compartís con el botón "Compartir". (Gastos/cuentas, notas, tareas, eventos y recordatorios ya nacían privados — sin cambios.)
### Fixed
- Al crear una lista por nombre ya existente, solo se reutiliza si es **tuya o está compartida con vos** (antes podía devolver una lista privada de otro integrante que no podías ver).

## [0.11.0] - 2026-06-30
### Added
- **Compartir notas, listas y tareas por integrante.** En cada ítem (botón "Compartir", solo el dueño) elegís: **Privada**, **Todo el plan** o **Personas puntuales** del hogar. Indicador de "Todos / N personas" en cada ítem.
- **Permisos "Colaborar":** quien recibe puede editar el texto de una nota, marcar tareas hechas/pendientes y agregar/tildar/quitar ítems de una lista. **Borrar o renombrar** queda **solo para el dueño**.
### Fixed
- **Privacidad reforzada (y fugas latentes corregidas):** la lista de tareas en vista "ambos" ya no cruza hogares y las notas en "ambos" ya no muestran notas privadas de otros integrantes. Visibilidad unificada (web, app y bot de Telegram) con la regla central del hogar.
### Notes
- El contenido compartido aparece en la vista **"ambos/compartido"** (igual que agenda y finanzas); las listas muestran lo compartido siempre. "Tiempo real" = al refrescar/cambiar de pantalla (sin push instantáneo).

## [0.10.9] - 2026-06-30
### Changed
- **Rediseño del hub "Yo".** Sin emojis (iconos Tabler consistentes en toda la pantalla), header de perfil con avatar, mejor jerarquía y espaciado, y filas de cuenta (admin/exportar/cerrar sesión) prolijas con icono.
- **Privacidad reescrita en lenguaje claro:** explica qué compartís, quién lo ve y qué pasa al activar/desactivar "Compartir todo".

## [0.10.8] - 2026-06-30
### Added
- **Modo oscuro.** Toggle **Sistema / Claro / Oscuro** en "Yo" (perfil y ajustes); recuerda tu preferencia y, en "Sistema", sigue al tema del dispositivo.
### Changed
- **Hoja "Más" con encabezado de perfil:** arriba tu nombre + "Ver perfil y ajustes →" (lleva a Yo), abajo la grilla de secciones (Tareas, Listas, Hábitos, Notas).

## [0.10.7] - 2026-06-30
### Fixed
- **Montos que se cortaban en la card "Plata" de Inicio** (ej. "Disponible $1.140.000") → ahora escalan y no desbordan el borde.
### Changed
- **Criterio unificado del botón "volver":** solo en pantallas de segundo nivel (a las que se entra desde otra). Agregado en Movimientos, Tarjetas, Cuentas, Categorías, Recurrentes, Admin y Buscar; quitado de Hábitos, Listas y Notas (son de primer nivel — viven en "Más").

## [0.10.6] - 2026-06-29
### Changed
- **Inicio rediseñado con barra "Más".** Inicio queda limpio (solo tu día + plata + pendientes). La barra inferior pasa a `Inicio · Finanzas · + · Agenda · Más`: el botón **"Más"** abre una hoja con **Tareas, Listas, Hábitos, Notas y Yo**. Se quitaron las cards de secciones de Inicio.

## [0.10.5] - 2026-06-29
### Changed
- **Finanzas con secciones como cards** (igual que Inicio): se reemplazó el riel de chips por **cards clickeables** (Movimientos, Tarjetas, Cuentas, Categorías, Recurrentes) con un resumen.
### Added
- **Hub "Yo": notificaciones y calendario.** Botón para **activar/desactivar notificaciones** en el dispositivo, y **suscribir tu calendario** (Google/Apple) con instrucciones más claras y un **link de un toque para iPhone** (webcal). El calendario se movió de Agenda a "Yo".

## [0.10.4] - 2026-06-29
### Changed
- **Inicio más simple (ex "Hoy").** La sección **"Hoy" pasó a llamarse "Inicio"**. Se quitó el riel de "chips" del tope. Ahora **Hábitos, Listas y Notas** aparecen como **cards clickeables** debajo de Pendientes (con un resumen) y llevan a su pantalla; esas pantallas ganaron un **botón de volver**. Se quitó "Suscribir a mi calendario" de Agenda.

## [0.10.3] - 2026-06-29
### Added
- **Rediseño de navegación (mobile): adiós al menú lateral.** Los usuarios no descubrían el cajón lateral (☰), así que se eliminó. Ahora:
  - **Barra inferior estilo *liquid glass*** (pill flotante translúcida con blur) con `Hoy · Finanzas · + · Agenda · Yo`.
  - **Nuevo hub "Yo"** que junta todo lo de cuenta: perfil, privacidad (compartir todo), panel admin, exportar CSV, cerrar sesión, dashboard viejo. `/perfil` redirige a `/yo`.
  - **Rieles de acceso visibles** dentro de cada hub: Hoy → Agenda/Tareas/Listas/Hábitos/Notas; Finanzas → Movimientos/Tarjetas/Cuentas/Categorías/Recurrentes.
  - **Navegación contextual** en Finanzas: "Patrimonio" → Cuentas, "En cuotas" → Recurrentes, "Cuotas y tarjetas" → Tarjetas, y cada barra de "Gastos por categoría" → Movimientos filtrado por esa categoría (Movimientos ahora lee filtros de la URL).

## [0.10.2] - 2026-06-29
### Fixed
- **Las listas no aparecían en la web (afectaba a todos).** `get_listas` generaba SQL con un alias (`t.owner_user_id`) que la query no declaraba → fallaba con "no such column" y la web mostraba "Sin listas aún" aunque hubiera listas con ítems (las creadas por WhatsApp/Telegram tampoco se veían). Corregido (alias vacío → columnas sin prefijo).
- **Selects estilizados (Radix) que ya no cierran el modal.** Se restauró el Select lindo (el `<select>` nativo se veía feo). Quedaba un bug: al re-tocar el trigger de un select abierto para cerrarlo, el modal se cerraba en desktop (y en móvil el select se reabría). Causa: el contenido del Select abre con `disableOutsidePointerEvents`, así que el Dialog leía el tap como "click afuera" (target `<html>`/`<body>`). Fix: mientras hay un Select abierto, el modal ignora los clicks afuera (flag global, independiente del target). *(El reopen del select en móvil queda por validar en dispositivo.)*

## [0.10.1] - 2026-06-28
### Fixed
- **Borrar un aviso de un evento (la ✕) no se reflejaba hasta refrescar.** El borrado de recordatorio solo invalidaba la lista de recordatorios, pero los avisos se muestran embebidos en el evento → ahora también se refresca la agenda (eventos) y desaparece al instante.
- **Inputs que llegaban al borde del modal en el celular.** El contenedor del sheet sumaba su padding al ancho (`width:100%` sin `box-sizing`), corriendo los inputs fuera de pantalla a la derecha. Se agregó un reset global de `box-sizing: border-box` + se emparejaron los estilos de input que faltaban (`width:100%`/`box-sizing`) en QuickAdd y editar-movimiento.

### Changed
- **Más tipos de cuenta:** se agregaron **Débito**, **Dólares (USD)** y **Cripto** (además de Efectivo, Billetera, Crédito, Banco, Inversión).
- **Borrar categorías default:** las categorías compartidas (las que vienen por defecto) ahora las puede borrar/editar el **admin** (para curar la lista global); cada hogar sigue gestionando solo las suyas. *(Para borrado por-hogar de las defaults haría falta un "ocultar por hogar" — pendiente si hace falta.)*

### Added
- **CI/CD + infra (en construcción).** Deploy automatizado por GitHub Actions: PRs con checks (build del frontend + tests del backend), `main` protegida, deploy a producción al crear una **release** (con backup de DB, health-check y **rollback** automático), versionado por releases, y monitoreo con **alerta de caída por Telegram (solo al owner)**. El repo pasa a ser el único source of truth y el VPS se actualiza desde git (se reconcilió `vps_current/` como espejo completo del backend, +44 archivos reales que faltaban, y se limpiaron los `.bak`). Scripts en `deploy/` (`deploy.sh`, `check.sh`, sudoers, units) y workflows en `.github/workflows/`. Endpoint `GET /api/health`. Spec/plan en `docs/superpowers/`.
- **Privacidad por hogar (todo privado por default).** Antes, dentro de un hogar la pareja se veía casi todo. Ahora **todo nace privado** y cada uno comparte lo que quiere: por **cuenta** (finanzas — los gastos/recurrentes heredan), o **todo** con el interruptor maestro (`share_all`). Regla de visibilidad central (`visibility.py`, con tests): ves lo tuyo siempre; lo ajeno solo si el dueño activó "compartir todo" o el ítem/cuenta está compartido. Aplicada en el **bot** (consultas, incl. lenguaje natural "cuánto gastó X") y en la **web** (cuentas, overview, movimientos, recurrentes, próximos pagos, listas) → el bot/web **no acceden a data privada ajena**. Reset inicial a privado, una sola vez. UI: switch "Compartir todo" en Perfil + toggle privada/compartida por cuenta. Comandos `/compartirtodo` y `/privadotodo`. *(De paso se taparon fugas cross-hogar en próximos-pagos y patrimonio.)* **Pendiente (próxima): toggle por ítem en la web (evento/tarea/nota) — por ahora se comparten con "compartir todo"; el patrimonio quedó personal; los hábitos siguen a nivel hogar.**
- **`/invitar` y `/vincular` en el menú de comandos de Telegram** (antes existían pero no figuraban en la lista del bot).
- **"Tu día" clickeable.** Cada item del inicio ahora lleva a su sección (evento/recordatorio → Agenda, tarea → Tareas, recurrente → Recurrentes).
- **Calendario suscribible (.ics).** Cada usuario puede suscribir su Google/Apple/Outlook Calendar a un feed de Yumi y ver ahí sus **eventos + recordatorios** (los recordatorios con **alarma dentro del mismo evento**, no eventos sueltos). URL secreta y revocable, desde la pantalla **Agenda** ("Suscribir a mi calendario"). Una vía (Yumi → calendario, solo lectura), ventana de 30 días, zona horaria Buenos Aires. Backend: módulo `calfeed.py` (+ tests), endpoints `/api/cal/{url,regenerate,{token}.ics}`, columna `users.cal_token`, dep `icalendar`. Spec/plan en `docs/superpowers/`.
- **Recordatorios por WhatsApp: aviso "en desarrollo" + salidas.** Cuando un usuario de WhatsApp (sin Telegram vinculado) crea un recordatorio, el bot lo guarda y le ofrece **(a) "Agregar a mi calendario"**: un link a un `.ics` de **ese** recordatorio (un evento con su **alarma adentro**, no eventos sueltos) que el calendario del teléfono agrega en un toque y avisa solo a la hora; o **(b)** un **link de Telegram que vincula las cuentas al instante** (`t.me/<bot>?start=link_<código>`). Endpoint `GET /api/cal/{token}/rec/{rid}.ics`. Nuevo deep-link `link_` en `start_cmd` + `link_telegram_via_code` (vincula la cuenta de WhatsApp al telegram_id que abre el link).
- **Renombrar usuarios desde el panel admin** (botón ✏️ junto al nombre) — útil para los que entran por WhatsApp sin nombre de perfil (quedaban como "Usuario"). `PATCH /api/admin/users/{id}` ahora acepta `name`.

### Fixed
- **WhatsApp decía "Esa fecha ya pasó" en recordatorios futuros.** En el shim de WhatsApp, `_WAJobQueue.run_once` devolvía `None`, y `schedule_reminder` lo tomaba como "no se pudo agendar" → el bot respondía "⚠️ Esa fecha ya pasó" aunque la fecha fuera futura (y por eso tampoco ofrecía el botón de calendario). El recordatorio igual se guardaba. Ahora devuelve OK (en WhatsApp el disparo lo hace el watchdog que lee la base).
- **"Tu día" mostraba un recordatorio por cada aviso de un evento.** Un evento con avisos a 60/30/10 min aparecía como 3 filas sueltas. Ahora los recordatorios **de un evento** no se listan sueltos: se muestran como un **badge 🔔 "te aviso HH:MM · …"** en el evento (un solo item). Los recordatorios sueltos (sin evento) siguen mostrándose normal.
- **El bot frenaba a TODOS tras pocos mensajes (tope global).** El tope diario global era US$5 y una sola búsqueda de precios lo había superado (US$6.79) → el `cost_gate` bloqueaba a cualquiera ("llegamos al límite de hoy"), sin registrar su uso (de ahí "0 msj hoy") y **sin importar su plan** (por eso cambiar a "pareja" no destrababa). Se subió el tope a **US$15** (la búsqueda de precios ya está apagada, que era la causa) → destrabado.

### Added
- **Notificaciones push en la web (PWA).** La app instalada ahora puede recibir **notificaciones del navegador** (Web Push / VAPID, sin costo). Nuevo módulo `push_notify.py`, tabla `push_subscriptions`, endpoints `/api/push/{vapid-public-key,subscribe,unsubscribe,test}` y handlers `push`/`notificationclick` en el service worker. En iPhone requiere instalar la app primero (iOS 16.4+).
- **Avisos de vencimiento también por push.** El job diario que ya avisaba por **Telegram** los vencimientos de tarjeta y recurrentes (3 y 1 días antes, `payment_calendar_daily`) ahora **también manda push web** a quien lo tenga activado.
- **Banner "Instalá Yumi / Activá notificaciones"** en la home: botón real de instalar (Android/escritorio), instrucciones para iPhone, y activar notificaciones. Descartable. **Aclara que en iPhone la instalación es solo desde Safari** (no Brave/Chrome — iOS reserva "Agregar a inicio" a Safari). Guía completa en [docs/guia-instalar-app.md](docs/guia-instalar-app.md).

### Fixed
- **Vencimiento mal calculado en tarjetas con cierre temprano y vencimiento más tarde en el mes.** El cálculo asumía *siempre* "vencimiento = mes siguiente al cierre". Ahora: si el día de vencimiento es **mayor** al de cierre, vence el **mismo mes** (ej. cierre 2 / venc 13 → cierra 02/03, vence 13/03); si es menor o igual, el mes siguiente (ej. cierre 28 / venc 5). Centralizado en `_venc_para_cierre` (afecta `/vencimientos` y las cuotas). Se corrigieron las 7 cuotas de Santander/Amex que habían quedado un mes tarde.

### Changed
- **Búsqueda de precios online: interruptor para apagarla.** Es la función más cara del bot (web search + mucho texto). Nuevo flag `PRECIO_ENABLED` en el `.env` (default prendido). Apagada (`PRECIO_ENABLED=0`), el bot responde "temporalmente deshabilitada" en vez de buscar. El resumen semanal (`digest`, costo ~0) queda activo.

### Fixed
- **Las cuotas de tarjeta ahora caen en el VENCIMIENTO, no en el cierre.** Antes una cuota se "cobraba" el día de cierre de la tarjeta (ej. Naranja X cierre 27) cuando la plata recién sale en el vencimiento (~día 10). Ahora la cuota se programa y figura en "Hoy" en la fecha de vencimiento del resumen donde postea la compra (foto de cuotas + alta por texto). Si la tarjeta no tiene vencimiento cargado, se mantiene el cierre. **Se migraron las 9 cuotas activas** que estaban fechadas en el cierre. *(Requiere `due_day` en la tarjeta.)*
- **Doble conteo de recurrentes en el "a pagar" de tarjetas — corregido.** Las cuotas/suscripciones se contaban dos veces (como transacción del ciclo **y** como plan). Ahora el cálculo del ciclo (`calcular_vencimiento`) **excluye** las transacciones generadas por recurrentes (`recurring_id`), y las cuotas se cuentan una sola vez vía el plan — tal como el front ya asumía. Efecto: las cuotas pasan a verse en "ciclo en curso" y dejan de inflar "a pagar ahora".
- **Costos del admin: el gasto por persona no sumaba el total.** Las búsquedas de precio (`precio`, web search) y el resumen diario (`digest`) se registraban con `user_id` nulo → contaban en el "tope global" y "uso por modelo" pero en la tarjeta de nadie (este mes: US$6,65 de US$7,63 estaban sin asignar, 87%). Ahora se **atribuyen al usuario** que las dispara.

### Changed
- **Costo del web search acotado.** La búsqueda de precios pasó a **Haiku** (más barato), con **`max_uses: 3`** en la herramienta `web_search` y el loop de `pause_turn` limitado, para que una sola consulta no dispare la cuenta (una búsqueda llegó a costar **US$6,65 / ~2,1M tokens de entrada** en Sonnet).
- **La estimación de costo ahora incluye el cargo del `web_search`** (~US$10/1000 búsquedas, que va aparte de los tokens) para acercarse a la factura real de la API.
- **Panel admin → fila "Sistema (sin usuario)"** con el costo no atribuible (búsquedas/digest), para que *por-usuario + sistema = total*.

## [0.10.0] - 2026-06-27
### Security
- **Fuga de datos financieros entre hogares por el bot (CRÍTICA) — cerrada.** Las consultas del bot (`resolve_scope`/`build_consulta_filter`/`_eventos_query`/`_distinct_keyword_candidates`) resolvían `scope:"user:X"` y `"ours"`/"compartido" **sin chequear el hogar** → un usuario podía leer finanzas/eventos de otro (incluso por lenguaje natural: "cuánto gastó X"). Ahora `user:X` solo se permite si X es del mismo hogar y "compartido" se acota a `user_id IN (miembros del hogar)`. Verificado en vivo.
- **IDOR en los botones del bot (CRÍTICA) — cerrada.** Los callbacks (`tdone/tdel/txdel/rectoggle/recdel/remdel/lscheck/lsclear/cardpay`) borraban/modificaban por id **sin verificar dueño** → cualquier usuario podía destruir tareas/transacciones/recurrentes/recordatorios/items de compra de otro. Ahora todos filtran por `user_id IN (hogar)` (o el hogar dueño de la lista) y responden "No es tuya" si el id es ajeno.
- **Items compartidos editables entre hogares (ALTA) — cerrada.** En la web, marcar/borrar tareas y borrar notas con `shared=1` solo chequeaba la bandera, no el hogar → un atacante podía tocar un item compartido de **otro** hogar (y un `id` inexistente pasaba la guarda). Ahora la regla es **propio, o compartido y del mismo hogar** (`_can_touch_shared`), y un `id` ajeno/inexistente da 403. Misma corrección de raíz en `crud_v2.assert_ownership` (el `shared` solo aplica si el dueño es del hogar; `user_id NULL` huérfano ya no pasa).
- **Papelera y auditoría acotadas al hogar (MEDIA) — cerrada.** `list_trash`/`list_audit`/`restore`/`soft_delete` mostraban/operaban filas con `user_id IS NULL` (legacy/huérfanas) para cualquiera. Ahora todo se scopea a `user_id IN (miembros del hogar)`.
- **Modo "ambos" ya no agrega datos globales (MEDIA) — cerrada.** Las ramas de scope sin usuario fijo (`user_filter`/`user_filter_eq` y el listado de cuentas en la web) cuando el cookie decía "ambos"/"compartido" devolvían **todos** los registros sin filtro de usuario. Ahora se acotan a `user_id IN (miembros del hogar)`.
- **Hashing de contraseñas reforzado (ALTA).** Se pasó de **SHA-256 salteado de una vuelta** (rápido de crackear) a **PBKDF2-HMAC-SHA256, 200k iteraciones** (stdlib, sin dependencias). Compatibilidad hacia atrás: las claves viejas siguen validando y se **re-hashean a PBKDF2 automáticamente en el próximo login**. Comparación en tiempo constante (`secrets.compare_digest`).
- **Rate limiting en el login (ALTA).** `/login` ahora corta a **10 intentos por IP** y **6 por usuario** cada 5 min (HTTP 429) → frena fuerza bruta / credential stuffing. Limiter en memoria, por IP real (`X-Forwarded-For` detrás de Caddy).
- **Headers de seguridad HTTP (MEDIA).** Caddy ahora manda **HSTS, CSP, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy, Permissions-Policy** y oculta el header `Server`. Mitiga clickjacking, sniffing y reduce superficie de XSS. *(Requiere aplicar el Caddyfile nuevo — ver DEPLOY.)*
- **IDOR en categorías (ALTA) — cerrada.** Las categorías de gastos eran **globales**: cualquier usuario logueado podía crear, renombrar o **borrar** las categorías de todos (`/api/categories` POST/PATCH/DELETE sin chequear dueño). Ahora son **por hogar**: las categorías default quedan compartidas (solo-lectura) y cada hogar ve/edita/borra **solo las suyas** (`household_id`; un id ajeno o una default → 403). Migración idempotente que reconstruye la tabla (quita el `UNIQUE` global de `name`, agrega `household_id`, índice `(household_id,name)`) **validada sobre copia de la base viva** (20→20 categorías, joins de transacciones intactos).
- **Credenciales fuera del repo.** `web-react/credenciales-whatsapp-yumi.txt` (tenía el App Secret en texto plano) quedó en `.gitignore` para que no se commitee. *(Pendiente del operador: rotar App Secret + token permanente de WhatsApp y mover el archivo a un gestor de contraseñas.)*

### Fixed
- **Los modales ya no se cierran al cambiar un Select.** El desplegable de Radix se portalea fuera del modal y el click se tomaba como "afuera" → se cerraba. Guard `onInteractOutside` en `Modal` y `Sheet` (QuickAdd).
- **Login más claro para quien llega por la web.** Explica que el usuario/clave los da el bot (Telegram/WhatsApp) y se cambian con `/password`, y agrega accesos directos al bot ("¿todavía no tenés cuenta? es por invitación") — antes era un form pelado sin salida.
- **Notas: el filtro "compartido" ya no cruza hogares** (se acota a miembros del hogar).

### Added
- **Renombrar cuentas desde el bot.** Nuevo intent `editar_cuenta`: «renombrá la cuenta Mercopal a Mercado Pago» ahora funciona (antes pedía un #ID que no existía).
- **Notas con descripción.** Además del título y las etiquetas, las notas tienen un campo de **descripción** (detalle más largo), editable en la web. Columna `notas.description`.
- **Vincular Telegram + WhatsApp en una sola cuenta.** Comando **`/vincular`** en Telegram genera un código de un solo uso (vence en 15 min); al mandarlo por WhatsApp (`vincular <código>`), ese WhatsApp queda enganchado a la misma cuenta (mismo `telegram_id` **y** `wa_id` en la fila) → ves lo mismo en los dos canales. Si había una cuenta de WhatsApp duplicada (creada al onboardear por separado), se fusiona/borra. Columnas nuevas `users.link_code`/`link_code_exp`.
- **Planes con límites reales (por hogar).** Cada plan define **cuántos integrantes** puede tener el hogar y **cuántos mensajes/día** por persona; el **mejor plan del hogar** manda (un miembro pago beneficia a toda la familia). Defaults (configurables por env): **free** = 1 integrante (solo) · 15 msj/día; **pareja** = 2 · 150 msj/día; **pro** = 6 · ~ilimitado. Se aplican en el bot: el `cost_gate` frena por la quota del plan del hogar, e **invitar a la familia** rechaza si el hogar ya llegó a su tope (`/invitar` avisa cuántos lugares quedan, o que el plan free no comparte).
- **Panel admin → Familias.** Nueva sección que muestra cada **hogar** con sus integrantes, el plan del hogar, ocupación (integrantes/tope) y mensajes/día. Endpoint `GET /api/admin/households`.
- **Invitar a la familia.** Cada usuario puede sumar a su familia a su **mismo hogar** (comparten listas, gastos y agenda) con el comando **`/invitar`** (alias `/familia`), que le da su link personal `t.me/<bot>?start=fam_<código>`. Quien lo abre se **une a ese hogar** (sin tope de 2 — es familia, no solo pareja). En WhatsApp funciona igual vía `wa.me/...fam_<código>`. Onboarding por referido (link de admin) sigue creando un **hogar nuevo**; el de familia **une al hogar existente**. *(Limitación: si el invitado ya tiene cuenta propia, no se fusiona automáticamente — recibe su bienvenida normal.)*
- **La bienvenida ahora dice cuál es la app web** (`APP_URL`, configurable) además del usuario y la clave temporal, y aclara que el bot también funciona en el chat.

### Security
- **Aislamiento de datos por hogar (multi-inquilino).** La app estaba construida como **un solo hogar compartido** (Emir + Lisa comparten todo). Al sumar el alta por referidos, un usuario nuevo quedaba dentro de ese hogar y **veía datos ajenos** (se detectó con las listas de compras). Ahora cada usuario tiene un **`household_id`**: la pareja comparte el hogar 1; **cada usuario nuevo queda solo en su propio hogar, totalmente aislado.** Se scopearon por hogar: listas de compras y plantillas (bot + web), resumen "compartido", `/compartido`, tareas y notas compartidas (bot), y el resolver de scope de la web (`resolve_scope_uid` + selector "ver datos de" en `/api/me`) — un usuario nuevo solo puede ver lo suyo y no puede seleccionar a otra persona. *(El modo "ambos" que antes agregaba global ya se acotó a miembros del hogar — ver arriba.)*

### Fixed
- **Inicio tardaba ~10s en cargar (request `overview2`).** El endpoint hacía una llamada **sincrónica** a la API del dólar (`dolarapi.com`) en el camino del request; con la **caché de DNS fría** (tras cada reinicio), la resolución de `getaddrinfo` tardaba ~9s y **no estaba acotada por el timeout del socket**, colgando toda la respuesta (confirmado con instrumentación: 9.28s, todos dentro de la llamada al dólar). Ahora la cotización se trae en un **hilo de fondo** que mantiene la caché tibia y se refresca cada 10 min; `get_dolar_rate` devuelve el valor cacheado al instante y **nunca bloquea** el request. El Inicio carga inmediato.

## [0.9.0] - 2026-06-25
### Added
- **WhatsApp (Meta Cloud API) — integración base (texto).** Yumi ahora también atiende por WhatsApp:
  webhook en `/api/whatsapp/webhook` (verificación + firma `X-Hub-Signature-256` con el App Secret),
  **onboarding por `wa.me`** (el primer mensaje trae el código de referido → da de alta al usuario),
  y **reutiliza el cerebro del bot** (parse + acciones) vía un *shim* que rutea las respuestas a WhatsApp.
  Mismo flujo de referidos que Telegram. El panel admin → Referidos ahora muestra **link de WhatsApp y de Telegram**.
- Usuarios de WhatsApp: se guardan con `telegram_id = -<teléfono>` (negativo, sin colisión) + nueva columna `wa_id`,
  para que toda la lógica existente (que indexa por `telegram_id`) funcione sin cambios.

### Pendiente (próximo incremento WhatsApp)
- **Audio** (notas de voz → Whisper, igual que Telegram).
- **Disparo de recordatorios/proactivos a WhatsApp** (hoy el watchdog envía solo por Telegram).
- Número de producción + verificación del negocio (el de prueba solo habla con destinatarios allow-listed).

## [0.8.0] - 2026-06-25
### Added
- **Onboarding por invitación + referidos (beta cerrada).** Yumi deja de ser whitelist fija: ahora
  "permitido" = **usuario registrado**. Entran **solo por link de referido** (`t.me/<bot>?start=<código>`):
  el bot da de alta al nuevo (crea su acceso web con clave temporal) y guarda **quién lo invitó**.
  Quien escribe sin invitación recibe un mensaje "Yumi es por invitación".
  - Solo **admins** reparten links durante la beta (configurable con `INVITE_MODE=all`).
  - Onboarding **channel-agnostic** (Telegram ya; WhatsApp en la próxima tanda, mismo flujo con `wa.me`).
  - **Panel admin → Referidos:** tu link copiable + "quién invitó a quién" + conteo por persona.

### Backend
- `users`: nuevas columnas `referral_code` (única, backfill para todos), `referred_by`, `channel`.
- `main.py`: helpers `gen_referral_code` / `get_user_by_referral_code` / `can_invite` / `onboard_user`;
  `is_allowed` pasa a "¿registrado?"; `start_cmd` maneja el deep-link `/start <code>`; handlers de
  texto/voz/foto responden el mensaje de invitación a no registrados.
- `web.py`: `GET /api/admin/referrals` (links + árbol de referidos), env `BOT_USERNAME` para armar los links.

## [0.7.0] - 2026-06-24
### Added
- **Panel de administrador** (`/app/admin`, solo para admins). Primera versión enfocada en **costos y usuarios**:
  - **Costos:** costo de hoy y del mes, mensajes/llamadas de hoy, y una barra del **tope diario global** (gastado vs US$5) con el recordatorio del límite free (15 msgs/día).
  - **Uso por modelo (mes):** llamadas, tokens in/out y costo por modelo (Haiku / Sonnet).
  - **Usuarios:** lista con plan editable (free / pareja / pro), mensajes de hoy y costo del mes por persona, y activar/desactivar cuenta (con confirmación; no podés desactivarte a vos mismo).
  - **Referidos:** sección preparada (próximamente).
  - Acceso: admin = `telegram_id` en `ADMIN_USER_IDS` (fallback a `ALLOWED_USER_IDS`, la pareja, para que funcione sin config). El link "Admin" aparece en el menú/sidebar solo si sos admin.

### Backend
- `GET /api/me` ahora incluye `is_admin`. Nuevos endpoints (gateados por admin): `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/{id}` (plan/activo), `GET /api/admin/usage`. Lectura defensiva de `api_usage`/`users.plan` (no rompe si el bot aún no migró).

### Fixed
- **Landing: animaciones muertas en celulares con "Reducir movimiento".** El código desactivaba **todas** las animaciones si el sistema pedía menos movimiento (iOS/Android lo aplican a Safari, Brave, etc.), dejando la página congelada. Ahora **degrada con elegancia**: mantiene reveals suaves (fades/slides cortos al entrar) y saltea solo lo pesado (smooth-scroll, floats infinitos, parallax de mouse, convergencia de tarjetas, secciones pineadas, crecimiento de la punta, loop del logo, drift de blobs). Los visitantes sin ese ajuste siguen viendo la versión completa.

## [0.6.0] - 2026-06-24
Primera tanda de **controles de costo** en el bot (rumbo a abrir Yumi a más usuarios).

### Backend (bot)
- **Tracking de uso de la API de Claude.** Nueva tabla `api_usage` que registra, por llamada, modelo, tipo (parser / parser_esc / foto / precio / digest), tokens (in/out + cache read/write) y **costo estimado en USD**. Base para el panel de admin y para los topes.
- **Prompt caching** en el parser (bloque `system` con `cache_control: ephemeral`): las consultas seguidas del mismo usuario reusan el prompt cacheado → menos costo por mensaje.
- **Tope global diario** (`DAILY_GLOBAL_CAP_USD`, default **US$5/día**): si el gasto del día llega al tope, el bot pausa con un aviso hasta el día siguiente (red de seguridad anti-abuso/bug). *Fail-open*: si el chequeo falla, deja pasar.
- **Quota por plan** (`FREE_DAILY_MSGS`, default **15 msgs/día** para plan `free`). Nueva columna `users.plan`; la pareja whitelisteada (`ALLOWED_USER_IDS`) queda en plan `pareja` (ilimitado) automáticamente al iniciar. Hoy el bot sigue siendo privado a la pareja; el quota entra en juego cuando se abra a otros.

## [0.5.2] - 2026-06-24
### Fixed
- **Editar precarga los datos.** Los formularios de edición (evento, recordatorio, tarea, cuota, nota, categoría, recurrente, cuenta, movimiento) abrían vacíos; ahora vienen con la info cargada (fix con `key` que remonta el form).
- **Cerrar sesión** ahora va al login de la app (`/app/login`) y vuelve a la app tras loguearte, en vez de caer en el login/dashboard viejo.
- **Hábitos:** se pueden **editar (renombrar) y borrar** desde cada hábito (antes no había forma).

## [0.5.1] - 2026-06-24
### Fixed
- **"A pagar este mes" / "ciclo en curso" ahora incluye las cuotas del mes.** Antes mostraba **$0** en tarjetas cuyo saldo son cuotas (porque las cuotas no son transacciones y el ciclo se calculaba solo desde transacciones). Ahora = compras del ciclo abierto + **una cuota de cada plan activo**, en Inicio, Tarjetas y Hoy. La deuda total (consumos + todas las cuotas) sigue solo en el detalle.
- **Detalle de cuota más claro:** "Cuota N de M · $X c/u" + "Te falta: $Y (N cuotas)". Se sacó el confuso "pagadas 0/M" y el "Total restante" duplicado.

## [0.5.0] - 2026-06-24
### Added
- **Recordatorios vinculados a eventos.** Al crear un evento podés elegir avisos ("avisarme antes": 10 min / 1 h / 2 h / 1 día / 2 días). En la Agenda los recordatorios aparecen **anidados bajo su evento** (con "te aviso 2 días antes"), en vez de como ítems sueltos, y se pueden quitar uno por uno.

### Backend
- `GET /api/eventos` incluye `reminders` (recordatorios linkeados por `event_id`); `POST /api/eventos` acepta `reminder_offsets`; `POST /api/recordatorios` acepta `event_id`.
- Bot: deja de nombrar los recordatorios de eventos como "En N min: …" (texto limpio; ya quedaban linkeados por `event_id`).

## [0.4.0] - 2026-06-24
### Changed
- **"A pagar" reemplaza a "deuda total" en todas las pantallas menos el detalle de la tarjeta.** Inicio, Tarjetas y Hoy muestran como número principal **lo que vence** (ciclo cerrado), no el total. La deuda total (consumos + cuotas por venir) queda solo en el detalle de cada tarjeta (`/tarjetas/:id`).

### Added
- **Home "Hoy" más completo:** nueva sección **"Lo que viene"** con los próximos eventos y recordatorios (después de hoy).

### Fixed
- **Recordatorios:** se limpia el prefijo "En 2880 min: …" que generaba el bot; ahora se ve el texto del recordatorio y la hora a la que avisa.

## [0.3.2] - 2026-06-24
### Added
- Las tarjetas en Inicio/Finanzas ahora son clickeables → abren el detalle de la tarjeta directo, sin pasar por el menú.

## [0.3.1] - 2026-06-24
Coherencia del modelo de plata de las tarjetas: una sola fuente de verdad en `lib/cards.ts`.

### Fixed
- **Contador de cuotas desfasado**: mostraba las cuotas pagadas (1/6) en vez de la cuota actual (2/6). Ahora cuenta igual que el bot: cuota actual = pagadas + 1.
- **“A pagar” inconsistente entre pantallas**: Hoy mostraba el saldo total mientras Tarjetas mostraba la deuda con cuotas. Ahora “A pagar” = ciclo cerrado (lo que vence) en todos lados, y “Deuda total” = consumos + cuotas por venir, por separado.
- **“En cuotas” no coincidía**: el stat de Inicio usaba un cálculo del backend (excluía las pausadas) distinto al de las tarjetas. Unificado: las cuotas pausadas también cuentan como deuda.

### Changed
- El detalle de la tarjeta muestra “A pagar ahora” (resumen cerrado + fecha de vencimiento) además del ciclo en curso.
- Todos los montos de tarjeta se calculan en un solo lugar (`lib/cards.ts`): consumos, cuotas por venir, deuda total, a pagar y cuota actual, con tests unitarios que lo blindan.

## [0.3.0] - 2026-06-24
### Added
- **App instalable (PWA)**: Yumi se puede "Agregar a inicio" en el celular y abre en pantalla completa, con su ícono propio. Incluye Web App Manifest, service worker (Workbox, `registerType: autoUpdate`, scope `/app/` — no toca `/api`), íconos 192/512 (`any maskable`) y `apple-touch-icon` para iOS. Precache del *app shell* (~1.5 MB) → carga aunque haya mala señal. En Android/Chrome aparece "Instalar"; en iPhone, Compartir → Agregar a inicio.

## [0.2.1] - 2026-06-24
### Fixed
- **Notas crasheaba** contra el backend real: `tags` se guarda como string JSON (`json.dumps`) y el front lo trataba como array (`tags.map is not a function`). Ahora `useNotas` normaliza `tags` a `string[]` (parsea el JSON, tolera `null` o coma-separado). Único campo JSON-string que consume la web (verificado contra `vps_current`).

## [0.2.0] - 2026-06-24
Yumi deja de ser solo finanzas: llega **el asistente**. Se suman las 6 secciones del bot a la app y un **Home "Hoy"** que unifica el día.

### Added
- **Home "Hoy"** (nueva pantalla de inicio): tu día (eventos, recordatorios, tareas y recurrentes que tocan hoy), resumen de plata (gastado / a pagar / disponible) y tareas pendientes.
- **Agenda**: eventos + recordatorios unificados, agrupados por día (Hoy / Mañana / fecha), con alta/edición/borrado y *posponer* recordatorios.
- **Tareas**: pendientes ordenadas por prioridad, completar/reabrir, editar y borrar.
- **Listas compartidas**: súper/farmacia/etc., ítems con cantidad, check, limpiar comprados y plantillas.
- **Hábitos**: registro diario, grilla de últimos 7 días y resumen.
- **Notas**: con tags y búsqueda.
- **Búsqueda global**: busca en tareas, notas, eventos, recordatorios y movimientos, agrupado por tipo.
- Botón **+** multi-tipo: cargar gasto, tarea, nota, evento o recordatorio desde un solo lugar.

### Changed
- **Navegación reorganizada** de "finanzas" a "asistente": bottom nav (Hoy · Finanzas · + · Agenda · Tareas), sidebar agrupado (Asistente / Finanzas) y buscador en la barra superior.
- El inicio financiero se movió a `/finanzas`; `/` ahora es el Home "Hoy".

### Fixed
- Agenda agrupaba por día en UTC: eventos de la noche (≥21:00 en Argentina) caían en "Mañana". Ahora usa hora local.
- La búsqueda global crasheaba al tipear (el endpoint de movimientos devuelve `{ items }`, no un array).
- Hábitos mostraba "vezes" → "veces".

## [0.1.0] - 2026-06-24
Base: el **asistente de finanzas de la pareja** (la cuña), web + landing, con marca Yumi.

### Added
- Dashboard React mobile-first (Vite + React 19 + TS + Tailwind v4 + TanStack Query + Radix), estética editorial "NewForm".
- **Finanzas:** Inicio (gastado del mes, a pagar, cuotas, categorías), Movimientos (filtros, selección múltiple, mover/editar/borrar), Tarjetas + detalle de tarjeta (deuda = consumos + cuotas, ciclos, gestión de cuotas con "pagado/falta"), Cuentas (multi-moneda, ajustar saldo), Categorías, Recurrentes y cuotas, Perfil.
- Modelo de plata coherente entre secciones (misma "deuda" en Tarjetas/Detalle/Cuentas/Inicio); centavos; skeletons a medida; modales/desplegables Radix.
- Marca **Yumi**: wordmark, logo y favicon SVG.
- **Landing** animada (GSAP + ScrollTrigger + Lenis, scroll estilo Jeton).
- Deploy: app en `/app`, landing en `/`, dashboard viejo en `/legacy` (Caddy); runbook en `DEPLOY.md`.

### Backend
- `POST/PATCH /api/accounts` acepta `closing_day`/`due_day`; `POST/PATCH /api/recurring` acepta `installments_fired`.

### Pendiente (rumbo a 1.0 — el asistente completo)
- Agenda (eventos + recordatorios), Tareas, Listas compartidas, Hábitos, Notas, Búsqueda global, Home "Hoy" unificado.
