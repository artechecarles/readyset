# ReadySet

**ReadySet** és una aplicació web per a la gestió de reserves de recursos empresarials: sales de reunions, equips, vehicles i altres recursos compartits dins d'una organització.

## Objectiu

Facilitar que els membres d'una empresa puguin:

- Consultar els recursos disponibles.
- Reservar un recurs per a una franja horària concreta, evitant solapaments.
- Revisar, modificar o cancel·lar les seves reserves.

## Tecnologia

- Frontend: [Angular 20](https://angular.dev/) (standalone components, signals, Angular Router, RxJS, Reactive Forms)
- TypeScript en mode estricte
- CSS modern sense frameworks addicionals
- Control de versions: Git

## Estat

🚧 Projecte en fase inicial. Aquest repositori forma part d'una prova tècnica.

## Posada en marxa

Requisits: Node.js 20.19+ o 22.12+ i npm.

```bash
npm install      # Instal·la les dependències
npm start        # Servidor de desenvolupament a http://localhost:4200
npm run build    # Build de producció a dist/readyset
npm test         # Tests unitaris (Karma + Jasmine)
```

## Estructura

```
src/app/
├── core/
│   ├── layout/        # App shell, sidebar i header
│   └── navigation/    # Rutes de l'aplicació i elements del menú
├── features/          # Una carpeta per apartat (recursos, reserves, aprovacions)
└── shared/ui/         # Components de presentació reutilitzables
```

La interfície és en català; el codi (components, serveis, interfícies i variables) és en anglès.
