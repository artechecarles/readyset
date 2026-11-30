# ReadySet

**ReadySet** és una aplicació web per gestionar les reserves de recursos d’una empresa: sales de reunions, vehicles i equipaments. Els treballadors poden consultar els recursos, veure’n la disponibilitat, reservar-los i cancel·lar o transferir les seves reserves; els responsables, a més, aproven o rebutgen les sol·licituds.

Aquest repositori és la part **frontend** d’una prova tècnica. No hi ha backend real: les dades se simulen al navegador i es desen a `localStorage`.

**Demo en línia:** https://readyset-iota.vercel.app

Cada navegador té les seves pròpies dades. Si s’hi torna un altre dia, convé fer servir **Rellotge → «Restaurar dades»** perquè les reserves d’exemple tornin a ser relatives a la data actual.

---

## Tecnologies

- **Angular 20** amb components *standalone*, *signals*, Angular Router i Reactive Forms.
- **RxJS** per simular la comunicació amb un backend.
- **TypeScript** en mode estricte.
- **CSS** propi amb variables de disseny, sense frameworks. Tipografia IBM Plex (Google Fonts).
- Icones SVG pròpies basades en [Lucide](https://lucide.dev) (llicència ISC).

No s’utilitza cap llibreria addicional a les que genera Angular CLI.

## Requisits previs

- **Node.js** 20.19+, 22.12+ o 24+ (requisit d’Angular 20).
- **npm**.
- Connexió a internet per carregar la tipografia. Sense connexió, l’aplicació funciona igual amb les fonts del sistema.

## Instal·lació i execució

```bash
npm install      # Instal·la les dependències
npm start        # Servidor de desenvolupament a http://localhost:4200
npm run build    # Build de producció a dist/readyset
```

---

## Funcionalitats

### Recursos

- Llistat de tots els recursos amb la imatge del tipus, la descripció, els atributs específics, la política de cancel·lació i un indicador de disponibilitat del dia.
- Cerca per nom (sense tenir en compte els accents) i filtre per tipus: sales, vehicles i equipaments.
- En clicar un recurs s’obre un **panell lateral** amb:
  - Totes les característiques del recurs.
  - La **disponibilitat** per a una data: franges horàries o dia complet segons el tipus, places o unitats lliures, **quines reserves aprovades bloquegen** cada franja i quines **sol·licituds pendents** hi ha.
  - El botó **«Reservar aquest recurs»**, que obre el formulari dins del mateix panell.

### Tipus de recurs

| Tipus | Com es reserva | Atributs |
|---|---|---|
| Sala de reunions | Per hores dins d’un dia (08:00–20:00) | Capacitat, aforament compartit o exclusiu, ubicació |
| Vehicle | Per dies complets | Matrícula, canvi (manual o automàtic) |
| Equipament | Per hores, per dies o totes dues opcions (`bookingMode`) | Categoria, unitats totals, ubicació |

### Crear reserves

- El formulari s’adapta al tipus: data i hores per a les sales; data d’inici i de fi per als vehicles; selector «Per hores / Dies complets» per als equipaments que ho permeten.
- Si el recurs té capacitat compartida o diverses unitats, es pot indicar la **quantitat**. També es poden afegir **observacions**.
- Validacions: dates vàlides, no reservar en el passat, horari reservable, quantitat permesa, capacitat i solapaments.
- Un **treballador** crea una sol·licitud **pendent**; un **responsable** crea una reserva **aprovada** directament.

### Les meves reserves

- Reserves en curs i properes de l’usuari actiu, de la més propera a la més llunyana. Les que ja han finalitzat no es mostren.
- Filtre per estat (pendents, aprovades, rebutjades, cancel·lades) i cerca per recurs.
- **Cancel·lar o retirar** una reserva, amb confirmació, segons la política del recurs.
- **Transferir** una reserva aprovada a un altre usuari, amb confirmació. Només canvia el titular; la resta de dades es conserva.
- Quan una acció no està permesa, es mostra el motiu.

### Aprovacions (només responsables)

- Llista de sol·licituds pendents que encara no han començat, de la més propera a la més llunyana, amb qui la demana. Les que ja han començat sense ser revisades no es mostren, perquè ja no es poden aprovar; el treballador les continua veient a «Les meves reserves».
- Cada sol·licitud indica si **es pot aprovar** o si té un **conflicte**, i quines reserves aprovades hi coincideixen.
- Aprovar (es torna a comprovar la disponibilitat) o rebutjar, amb confirmació.
- El menú lateral mostra el nombre de sol·licituds pendents.

### Polítiques de cancel·lació i transferència

| Política | Cancel·lar | Transferir |
|---|---|---|
| **Flexible** | Fins a 1 h abans de l’inici | Mentre la reserva no hagi finalitzat |
| **Moderada** | Fins a 24 h abans de l’inici | Durant les últimes 24 h i fins a l’inici |
| **Bloquejada** | No | No |

Altres regles:
- Només el titular pot cancel·lar o transferir la seva reserva.
- Una sol·licitud **pendent** es pot retirar en qualsevol moment abans que comenci, independentment de la política.
- Només es poden transferir reserves **aprovades**, i no a un mateix.

---

## Guia de la demo

### Usuaris i rols

No hi ha inici de sessió. L’usuari actiu es canvia des de la capçalera:

| Usuari | Rol |
|---|---|
| Treballador 1 | Treballador (usuari per defecte) |
| Treballador 2 | Treballador |
| Treballador 3 | Treballador |
| Responsable 1 | Responsable |

- El selector **Treballador / Responsable** canvia el rol.
- Amb el rol Treballador apareix un desplegable per triar entre els tres treballadors.
- L’apartat **Aprovacions** només és visible per al responsable.

### Rellotge simulat i dades de demostració

El botó del **rellotge** de la capçalera obre els controls de demo:

- **Data i hora simulades**: totes les regles de temps (reserves en el passat, franges passades, límits de cancel·lació i transferència, sol·licituds ja començades) utilitzen aquesta data. Hi ha dreceres **+1 h**, **+1 dia** i **−1 dia**, i el botó **Hora real** per tornar a l’hora actual. Mentre el temps és simulat, el botó es mostra en color ambre.
- **Restaurar dades**: torna a generar les reserves d’exemple (amb confirmació). Les dates de demo es calculen a partir del dia actual; si hi ha dades desades d’un altre dia, convé restaurar-les.

La data simulada no es desa: en recarregar la pàgina es torna a l’hora real.

### Dades d’exemple

- **15 recursos**: 5 sales (dues amb aforament compartit), 5 vehicles (un fora de servei) i 5 equipaments.
- **26 reserves** amb estats variats, relatives al dia actual. Inclouen casos preparats per a la demo:
  - Sala Montseny: una sol·licitud pendent que se solapa amb una reserva aprovada, i que per tant **no es pot aprovar**.
  - Aula Delta: una sol·licitud de 8 places quan en queden 6, que **supera la capacitat**.
  - Espai Mediterrani i el projector: ocupació parcial amb reserves aprovades i pendents alhora.

Alguns d’aquests casos són d’avui al matí (per exemple, Sala Montseny de 10:00 a 12:00). Com que Aprovacions no mostra les sol·licituds que ja han començat, per ensenyar-los convé posar el **rellotge simulat** a primera hora del dia (per exemple, a les 07:00).

---

## Arquitectura

```
src/app/
├── core/                    Peces úniques de l’aplicació
│   ├── models/              Tipus del domini: Resource, Booking, Availability
│   ├── services/            Backend simulat i regles de negoci
│   │   ├── booking-rules.ts         Regles com a funcions pures
│   │   ├── booking.service.ts       Estat de les reserves i casos d’ús
│   │   ├── availability.service.ts  Càlcul de disponibilitat
│   │   ├── resource.service.ts      Catàleg de recursos
│   │   ├── clock.service.ts         "Ara" (real o simulat)
│   │   └── storage.service.ts       Únic accés a localStorage
│   ├── demo-data/           Usuaris, recursos i reserves inicials
│   ├── session/             Usuari actiu i rols
│   ├── navigation/          Rutes i menú
│   └── layout/              App shell, menú lateral, capçalera i controls de demo
├── features/                Una carpeta per pantalla
│   ├── resources/           Llistat, panell de detall i formulari de reserva
│   ├── my-bookings/         Les meves reserves i diàleg de transferència
│   └── approvals/           Aprovacions
└── shared/                  Reutilitzable i sense lògica de negoci
    ├── ui/                  Targeta de reserva, etiqueta d’estat, avisos, icones…
    └── utils/               Format de dates i cerca de text
```

**Flux de dades:** els components mostren dades i recullen accions → els serveis apliquen les regles i actualitzen l’estat → els components es tornen a pintar automàticament.

## API (backend simulat)

No hi ha servidor: els serveis fan de backend simulat. Cada mètode públic correspon a un endpoint de l’API que l’aplicació faria servir amb un backend real, de manera que canviar a una API només afectaria els serveis.

| Mètode | Endpoint | Funcionalitat | Servei |
|---|---|---|---|
| GET | `/api/resources` | Llistar recursos | `ResourceService.getResources()` |
| GET | `/api/resources/:id` | Detall d’un recurs | `ResourceService.findById(id)` |
| GET | `/api/resources/:id/availability?date=2026-12-12` | Disponibilitat d’un dia | `AvailabilityService.getAvailability(id, date)` |
| GET | `/api/bookings?userId=…&status=…` | Llistar reserves (filtres opcionals) | `BookingService.getBookings(filtres)` |
| POST | `/api/bookings` | Crear reserva | `BookingService.createBooking(peticio)` |
| POST | `/api/bookings/:id/approve` | Aprovar | `BookingService.approveBooking(id)` |
| POST | `/api/bookings/:id/reject` | Rebutjar | `BookingService.rejectBooking(id)` |
| POST | `/api/bookings/:id/cancel` | Cancel·lar (la reserva es conserva amb estat CANCEL·LADA) | `BookingService.cancelBooking(id)` |
| POST | `/api/bookings/:id/transfer` | Transferir, amb `{ userId }` | `BookingService.transferBooking(id, userId)` |

Notes:
- La disponibilitat d’un dia ja inclou totes les franges horàries amb la capacitat lliure; la comprovació d’un interval concret la fa `POST /api/bookings` en crear la reserva.
- L’usuari que fa cada petició (i el seu rol) vindria de l’autenticació; en aquesta demo el proporciona `SessionService`.

## Decisions tècniques

1. **Model amb unions discriminades.** `Resource = RoomResource | VehicleResource | EquipmentResource`, diferenciats pel camp `type`. Cada tipus té només els seus atributs i TypeScript impedeix accedir als d’un altre tipus.
2. **Tota reserva és un interval `[startAt, endAt)`** amb dates ISO; el final no s’inclou. Les reserves de dia complet van de les 00:00 del primer dia a les 00:00 del dia següent a l’últim. Així el càlcul de solapaments és el mateix per a tots els tipus, i una reserva de 9 a 11 no xoca amb una d’11 a 13.
3. **`quantity` sempre informada**, amb valor 1 en els recursos exclusius. L’aforament compartit, les unitats d’equipament i els recursos exclusius es resolen amb la mateixa operació: sumar les quantitats que se solapen i comparar-les amb la capacitat.
4. **Regles de negoci centralitzades** en funcions pures (`booking-rules.ts`). `BookingService` les aplica sempre abans de modificar dades, i la interfície les reutilitza per mostrar avisos i habilitar o deshabilitar accions. Cap regla està duplicada.
5. **Backend simulat amb RxJS.** L’estat de les reserves viu en un `BehaviorSubject` que es desa a `localStorage`. Les operacions són Observables diferits amb una latència simulada de 300 ms i errors amb missatges en català, com faria un `HttpClient`. Canviar a una API real només afectaria els serveis (vegeu «API (backend simulat)»).
6. **Signals a la interfície** per a filtres, selecció i estat dels formularis, amb `toSignal` com a pont des de RxJS. Components *standalone* amb `OnPush` i les API `input()` / `output()`.
7. **Un únic rellotge** (`ClockService`). Cap regla utilitza `new Date()` directament, cosa que permet simular el pas del temps i que tot es recalculi en canviar-lo.

## Disponibilitat i reserves pendents

- **Només les reserves APROVADES consumeixen capacitat** i bloquegen la disponibilitat.
- Les **PENDENTS** es mostren a la disponibilitat com a informació, però **no bloquegen** noves reserves.
- Les **REBUTJADES** i **CANCEL·LADES** no compten.
- En **aprovar** una sol·licitud es torna a comprovar que hi càpiga respecte a les reserves aprovades existents; si no, no es pot aprovar.
- Per això un responsable pot reservar directament un recurs encara que tingui sol·licituds pendents. Aquestes sol·licituds poden quedar en conflicte i es mostren així a Aprovacions.
- La disponibilitat d’una data es calcula per franges d’una hora (08:00–20:00) per als recursos per hores, i per al dia complet per als recursos per dies. Per a cada període s’indica la capacitat lliure, les reserves que el bloquegen i les sol·licituds pendents.

## Limitacions conegudes

- **Sense backend real:** les dades se simulen al navegador.
- **Persistència a `localStorage`:** les dades només existeixen en aquell navegador i es poden perdre si s’esborren les dades del lloc. Els recursos i els usuaris són fixos i no es poden editar.
- **Sense autenticació:** l’usuari i el rol es canvien lliurement des de la capçalera, pensat per a la demostració.
- Les reserves de **dia complet** comencen a les 00:00, de manera que el dia en curs ja no es pot reservar per dies.
- La **data simulada** no es desa en recarregar la pàgina.
- El projecte no inclou tests automatitzats, per decisió d’abast de la prova.

---

La interfície és en català; el codi (components, serveis, interfícies i variables) és en anglès.
