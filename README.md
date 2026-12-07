# juleliste

Administrere juleønsker til de ansatte

Appen er en SPA med Express-backend, laget med Claude-skillen `spk-intern-web`. Reglene for koden står i Claude-skillene
`spk-pattern-react`, `spk-pattern-redux`, `spk-pattern-express` og `spk-pattern-repository`.

## Forutsetninger

- **Node 24.** Det er versjonen i `.nvmrc`, `engines` i `package.json`, pipeline og base-imaget. Backend kjøres direkte
  med Node sin innebygde TypeScript-støtte. Bruker du nvm, plukker `nvm use` opp versjonen fra `.nvmrc`.
- **Tilgang til GitHub Packages.** Pakker fra `@statens-pensjonskasse` hentes fra `npm.pkg.github.com`. Følg
  [Installasjon av private NPM-pakker](https://utviklerhandbok.spk.no/bygg-og-deploy/installasjon_npm_fra_github_packages/):
  lag en _classic_ token med `read:packages` (fine-grained tokens virker ikke mot GitHub Packages), velg
  _Configure SSO_ › statens-pensjonskasse på tokenet, og legg den i `~/.npmrc`:

  ```
  @statens-pensjonskasse:registry=https://npm.pkg.github.com
  //npm.pkg.github.com/:_authToken=<token>
  ```

- **En editor med støtte for TypeScript 7.** `node_modules/typescript` er TypeScript 7 og har ingen `tsserver`.
  - VS Code: installer utvidelsen «TypeScript 7» (`TypeScriptTeam.native-preview`). VS Code har foreløpig bare
    TypeScript 6 innebygd, og uten utvidelsen kan editoren vise litt andre feil enn `npm test`. Utvidelsen slår seg på
    selv første gang; ellers kjør «TypeScript: Enable TypeScript 7 Language Server» fra kommandopaletten.
  - IntelliJ IDEA og WebStorm: bruk 2026.2 eller nyere, som tar i bruk TypeScript 7 fra `node_modules` automatisk.

## Før første deploy

1. Lag en [signert commit](https://utviklerhandbok.spk.no/kom-i-gang/tilganger/hvordan_signere_commits/) og push
   branchen. Pipeline bygger imaget, men deployer ikke ennå.
2. Lag deployment-oppsettet i repoet ``, som bestilles med self-service (se
   [Deployment Configuration Repository](https://github.com/statens-pensjonskasse/github-actions-library/blob/main/docs/deployments-configuration-repository.md)).
   Backend krever `API_GATEWAY_URL` og `SIKKERHET_TILGANG_URL` i alle miljøer.
3. Slå på miljøene i `.github/workflows/build.yaml` (`deploy-to-utv` og `deploy-to-prod`).
4. Lag en PR til `main`, og merge når den er godkjent.

## Kjør appen lokalt

Installer avhengigheter, og start backend og frontend i hver sin terminal:

```
npm install
npm run backend:utvikling
npm start
```

Åpne https://juleliste.localhostdev.spk.no:8090. Dev-serveren bruker et selvsignert sertifikat, så første
gang må du godta advarselen i nettleseren. Sertifikatet byttes etter 30 dager, og da må du godta det på nytt.
`*.localhostdev.spk.no` peker på `127.0.0.1`.

- Frontend kjører på Vite og oppdateres automatisk ved endringer. Kall til `/admin`, `/api` og `/api-gateway`
  videresendes til backend på port 8080 (se `vite.config.ts`).
- Kall til `/api-gateway` krever innlogging. Lokalt må du derfor være logget inn i miljøet som `.env` peker på, ellers
  sender appen deg til innloggingen. `/api/oensker` krever ikke innlogging, siden appen brukes i en workshop.
- Backend krever miljøvariablene `API_GATEWAY_URL` og `SIKKERHET_TILGANG_URL`. Mangler en av dem, stopper backend ved
  oppstart og skriver hvilke som mangler. Sett dem i deployment-oppsettet for alle miljøer og i `.env` for lokal
  utvikling.
- Backend leser miljøvariabler fra `.env`, og variabler du setter i terminalen, vinner over `.env`. `.env` er bare for
  backend; Vite leser den ikke (se `envDir` i `vite.config.ts`). `.env` ligger i git og deles av alle. Ikke legg
  hemmeligheter eller tokens der.
- Sett `ROOT_URL_BACKEND` for å bruke en annen backend. Er for eksempel port 8080 opptatt, kan du kjøre backend på en
  annen port:

  ```
  PORT=8081 npm run backend:utvikling
  ROOT_URL_BACKEND=http://localhost:8081 npm start
  ```

- Backend starter på nytt ved endringer (`node --watch`) og startes med `--inspect`, så du kan koble til en debugger på
  port 9229.
- Bruk React Developer Tools-utvidelsen i nettleseren for å se komponenter og state.
- Typefeil vises i editoren og når du kjører `npm test`. Vite typesjekker ikke. Bruk `tsc -b` (som `npm test` gjør),
  ikke `tsc --noEmit`: `tsconfig.json` i rota har bare `references`, så `tsc --noEmit` sjekker ingen filer og blir
  alltid grønn. Det samme gjelder `vite-plugin-checker` med `typescript: true`.
- Vil du sjekke produksjonsbygget lokalt, kjør `npm run build` og så
  `NODE_ENV=production node --env-file=.env backend/index.ts`, og åpne http://juleliste.localhostdev.spk.no:8080
  (på localhost sendes ikke innloggingscookien for spk.no). Imaget har i tillegg bare `dependencies`; det sjekker
  pipeline med `backend:smoke` etter `npm prune --omit=dev`.

## Tester og sjekker

```
npm test               # typesjekk og enhetstester med Vitest
npm run test:watch     # kjører testene på nytt ved endringer
npm run lint           # sjekker kode og CSS med Biome og Stylelint, uten å endre noe
npm run lint:fix       # retter det som kan rettes automatisk
npm run backend:smoke  # starter backend slik imaget gjør, og avslutter når serveren lytter
npm run tbv            # lint, typesjekk, tester, røyktest av backend og bygg: samme sjekker som pipeline
```

Enhetstester skrives med Vitest og ligger ved siden av koden de tester, som `*.test.ts`. Integrasjonstester skrives med
Cypress, som ikke er satt opp ennå. Hva som testes, står i Claude-skillen `spk-pattern-react`.

- I `backend/` og `shared/` fanger `npm run lint` (Biome) `.js`-endelser og manglende endelser, typeimporter uten
  `import type`, og `__dirname`, `__filename`, `require`, `module` og `exports`. `npm run lint:fix` retter endelsene og
  typeimportene. I `app/` og `shared/` fanger den også `process`, `Buffer`, `global` og `require`, som ikke finnes i
  nettleseren. `npm test` (`tsc -b`) fanger `app/*`-aliaset utenfor `app/` og syntaks som ikke kan fjernes. Vitest gir
  koden `__dirname` og `require`, så en grønn test betyr ikke at koden virker i Node. `npm run backend:smoke` starter
  `backend/index.ts` slik imaget gjør, og fanger feil som skjer ved oppstart.
- Typesjekken i `npm test` dekker bare filene i `include` i `tsconfig.app.json` (`app/`), `tsconfig.node.json`
  (`backend/` og `vite.config.ts`) og `tsconfig.shared.json` (`shared/`), og filene de importerer. Nye mapper og
  konfigfiler på toppnivå, for eksempel `cypress/` og `cypress.config.ts`, må legges til der, eller i en egen tsconfig
  under `references` i `tsconfig.json`. Ellers blir de ikke typesjekket, og ingenting feiler.
- `npm test` feiler med «No test files found» hvis Vitest ikke finner noen `*.test.ts(x)` i `app/`, `backend/` eller
  `shared/`. Det er med vilje: da merker du det hvis testene har feil navn (f.eks. `_test.ts`) eller ligger i en annen
  mappe. Har appen ingen enhetstester i det hele tatt, legg til `--passWithNoTests` etter `vitest run` i
  `test`-scriptet.
- Produksjonsbygget har ingen source maps (Vites standard), så feil fra produksjon har minifiserte stack traces. Bygget
  er for nettlesere i Vites standard «Baseline Widely Available»: Chrome og Edge 111+, Firefox 114+ og Safari 16.4+.

## Slik er prosjektet bygd opp

`app/` er React-appen: `components/` har komponentene, `store/` har Redux-storen med én katalog per domene,
`konstanter.ts` har konstanter som deles, og `utils/`, `types.ts` og `hooks/` (lag dem ved behov) har hjelpefunksjoner,
typer og egne hooks som deles. Nettverkskall og state fra serveren går gjennom Redux. Kodemønstrene står i
Claude-skillene `spk-pattern-react` og `spk-pattern-redux`.

`backend/` er Express: `index.ts` starter, `config.ts` leser miljøvariablene, `server.ts` setter opp middleware, og
`routes.ts` definerer alle rutene og proxyen til api-gateway. `middleware/` har middleware, `utils/` har
hjelpefunksjoner som deles, og hvert domene har sin egen katalog med controller, service og repository, for eksempel
`oenske/OenskeController.ts`. Kodemønstrene for backend står i Claude-skillene `spk-pattern-repository` og
`spk-pattern-express`. `shared/` har kode som app og backend deler. Vite styres av `vite.config.ts`.

## Legg til en side

Legg siden til som en `<Route>` inni `<Route element={<Layout />}>` i `app/index.tsx`; da får
den menyen og feilgrensen i `app/components/Layout.tsx`. Backend svarer med `index.html` på adresser som nettleseren
åpner, unntatt `/api`, `/api-gateway`, `/admin` og `/assets`, slik Vite gjør. Egne backend-ruter legges under `/api`: skriv
handleren i `<domene>/<Domene>Controller.ts`, og registrer ruten i `backend/routes.ts`, for eksempel
`app.get('/api/oensker/:id', OenskeController.hent)`.

## Ønskelisten

Appen er en ønskeliste med juletema. Brukeren kan opprette, vise, redigere og slette ønsker, krysse av for at et ønske er
mottatt, og skrive hvem gaven var fra. Appen bruker ikke designsystemet, bortsett fra `Toast` for feilmeldinger fra
Redux-actionene. Fargene, skriftene og avstandene er definert som CSS-variabler (`--jul-…`) i `app/style/index.css`.

`backend/oenske/` følger lagdelingen Controller → Service → Repository. `OenskeRepository` later som det er en database,
men lagrer ønskene i en variabel i minnet. Listen starter derfor med eksempeldataene i repositoryet hver gang backend
starter, også når `node --watch` starter backend på nytt etter en endring.

| Metode   | Sti                                      | Svar                                         |
| -------- | ---------------------------------------- | -------------------------------------------- |
| `GET`    | `/api/oensker`                           | Alle ønskene                                 |
| `GET`    | `/api/oensker/:id`                       | Ett ønske, eller 404                         |
| `POST`   | `/api/oensker`                           | 201 med det nye ønsket, eller 400            |
| `PATCH`  | `/api/oensker/:id?sistEndretTidspunkt=…` | Det endrede ønsket, eller 400, 404 eller 409 |
| `DELETE` | `/api/oensker/:id`                       | 204, eller 404                               |

`PATCH` tar bare feltene som endres (`tittel`, `beskrivelse`, `lenke`, `mottatt`, `gittAv`). `sistEndretTidspunkt` er
optimistisk låsing: er ønsket endret siden klienten hentet det, svarer backend 409. Fjernes avkrysningen for mottatt,
fjernes også giveren, og skrives en giver, blir ønsket markert som mottatt (`OenskeServiceUtil.ts`).

## Kall et API

Kall tjenester mot `/api-gateway/<tjeneste>/…` fra Redux-actions, som beskrevet i Claude-skillen `spk-pattern-redux`.
`app/store/oensker/` viser hent-, opprett-, endre- og slett-actions med slice og selectors, og
`app/components/oensker/Oensker.tsx` viser hvordan en komponent sender actionen og viser dataene.
Backend krever innlogging (ellers sendes brukeren til innloggingen), legger på `Authorization` og sender kallet videre
til `API_GATEWAY_URL`. Ikke legg `express.json()` foran proxyen; legg den på `/api` eller på ruten.

## Kode som deles

Kode som både `app/` og `backend/` bruker, legges i `shared/` og importeres uten filendelse, for eksempel
`import { APPLIKASJON_ID } from '#shared/applikasjon';`. I `backend/` virker `#backend/…` på samme måte. Backend-reglene
gjelder i `shared/`, og koden kan ikke bruke `window`, `document`, `process`, `Buffer`, `console`, React eller CSS.

## Backend uten byggesteg

Node kjører filene i `backend/` og `shared/` direkte og fjerner bare typene (type stripping). Derfor:

- Relative importer må ha endelsen `.ts`, for eksempel `import { start } from './server.ts'`. Skriv `.ts`, ikke `.js`
  som TypeScript foreslår.
- `app/*`-aliaset virker bare i `app/`. I `backend/` og `shared/` bruker du relative importer med `.ts`, eller
  `#backend/…` og `#shared/…` (se «Kode som deles»).
- Backend er ESM. Bruk `import.meta.dirname` i stedet for `__dirname`, og `import` i stedet for `require`.
- TypeScript-syntaks som må oversettes til JavaScript, som `enum`, `namespace` med kode og parameter properties
  (`constructor(private navn: string)`), er ikke lov noe sted i prosjektet (`erasableSyntaxOnly`). Bare typer i
  `declare global { namespace Express { … } }` er lov, siden det ikke blir kode av dem. Se Claude-skillen
  `spk-pattern-react`.

## Avhengigheter

Biblioteker som bare brukes i `app/`, bygges inn i bundelen av Vite og hører hjemme i `devDependencies`
(`npm install -D <pakke>`). Pakker som backend trenger når den kjører, hører hjemme i `dependencies`: imaget bygges
etter `npm prune --omit=dev`, så en backend-pakke i `devDependencies` får appen til å krasje ved oppstart.
`npm run lint` feiler hvis kode i `backend/` eller `shared/` importerer en pakke som ikke står i `dependencies`
(testfiler, `*.test.ts`, kan bruke `devDependencies`), og pipeline kjører `backend:smoke` på nytt etter
`npm prune --omit=dev`.

## Imaget

Pipeline bygger imaget med containerify, som bare bruker nøklene i `containerify.json` og ikke leser `.dockerignore`.
Imaget har bare det som står i `customContent`: `package.json`, `node_modules` uten devDependencies, `backend/`,
`shared/` og `dist/`. Backend kan derfor ikke importere fra `app/`, og andre filer som backend leser, må legges til der.

## Produksjonssette din nye applikasjon?

- Se [Utviklerhandboka](https://utviklerhandbok.spk.no/) for generell informasjon om utvikling i SPK.
- For bygging av applikasjonen, se [Node.js Build Workflows](https://github.com/statens-pensjonskasse/github-actions-library/blob/main/docs/builds-nodejs.md).
- For oppsett av deployment, se [Deployment Documentation](https://github.com/statens-pensjonskasse/github-actions-library/blob/main/docs/deployment.md).
- Kibana er et overvåkingsverktøy som brukes for å hente ut logging fra blant annet [@statens-pensjonskasse/puma-logg](https://github.com/statens-pensjonskasse/puma-logg) i miljøene [test](http://kibana-test.spk.no/) og [prod](http://kibana.spk.no/).
