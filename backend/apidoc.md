# API for ønskelisten

Dette er API-et frontend i `app/` bruker. En backend som svarer slik denne dokumentasjonen beskriver, får appen til å virke.

Alle endepunktene ligger under `/api/oensker`, tar imot og svarer med JSON (`Content-Type: application/json`), og krever ikke innlogging. Lokalt videresender Vite alle kall til `/api` til backend på port 8080 (`http://juleliste.localhostdev.spk.no:8080`, se `vite.config.ts`). Backend må derfor lytte på port 8080, eller så må du starte frontend med `ROOT_URL_BACKEND` satt til adressen backend lytter på.

Ønskene lagres bare i minnet på serveren. Det finnes ingen database, og listen starter på nytt hver gang backend starter.

## Ønske

Alle endepunktene som svarer med ønsker, bruker dette objektet.

| Felt                  | Type    | Beskrivelse                                                                                         |
| --------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `id`                  | string  | Unik id (UUID) som serveren lager når ønsket opprettes. Brukes i stien, f.eks. `/api/oensker/{id}`. |
| `tittel`              | string  | Hva brukeren ønsker seg. Aldri tom.                                                                 |
| `beskrivelse`         | string  | Mer om ønsket. Tom tekst (`""`) når den ikke er fylt ut.                                            |
| `lenke`               | string  | Lenke til butikken, `http://` eller `https://`. Tom tekst når den ikke er fylt ut.                  |
| `mottatt`             | boolean | `true` når brukeren har fått gaven.                                                                 |
| `gittAv`              | string  | Hvem gaven var fra. Tom tekst når ingen er oppgitt. Er alltid tom når `mottatt` er `false`.         |
| `opprettetTidspunkt`  | string  | Når ønsket ble opprettet, i ISO 8601 og UTC (`new Date().toISOString()`). Endres aldri.             |
| `sistEndretTidspunkt` | string  | Når ønsket sist ble endret, i samme format. Brukes til optimistisk låsing (se `PATCH`).             |

Alle feltene er alltid med i svaret. Tekstfelter som ikke er fylt ut, er tom tekst, aldri `null` eller utelatt.

```json
{
  "id": "6f1c2a3e-0b1d-4c5e-9f00-000000000003",
  "tittel": "Billetter til Nøtteknekkeren",
  "beskrivelse": "To billetter, så vi kan gå sammen.",
  "lenke": "",
  "mottatt": true,
  "gittAv": "Kjæresten",
  "opprettetTidspunkt": "2026-12-01T18:10:00.000Z",
  "sistEndretTidspunkt": "2026-12-01T18:10:00.000Z"
}
```

## Feil

Alle feil fra `/api` svarer med JSON i formatet `ErrorDetail`. Typen ligger i `shared/errorDetail.types.ts` og brukes også av frontend. Frontend viser `message`, så den skal være forståelig for brukeren. Svaret har aldri stacktrace eller andre interne detaljer.

| Felt        | Type   | Beskrivelse                                         |
| ----------- | ------ | --------------------------------------------------- |
| `status`    | number | HTTP-statusen, f.eks. `404`.                        |
| `error`     | string | Standardteksten for statusen, f.eks. `"Not Found"`. |
| `message`   | string | Hva som gikk galt.                                  |
| `timestamp` | string | Når feilen skjedde, i ISO 8601 og UTC.              |

```json
{
  "status": 404,
  "error": "Not Found",
  "message": "Fant ikke ønsket med id 6f1c2a3e-0b1d-4c5e-9f00-000000000099.",
  "timestamp": "2026-12-02T15:05:53.811Z"
}
```

Disse feilene kan alle endepunktene gi, i tillegg til feilene som står under hvert endepunkt:

| Status | Når                                                           | `message`                        |
| ------ | ------------------------------------------------------------- | -------------------------------- |
| 400    | Body er ikke gyldig JSON.                                     | Feilmeldingen fra JSON-parseren. |
| 404    | Stien finnes ikke under `/api`, f.eks. `GET /api/finnesikke`. | `Fant ikke ressursen`            |
| 500    | En uventet feil på serveren.                                  | `Noe gikk galt`                  |

## Endepunkter

| Metode   | Sti                                                 | Hva                 |
| -------- | --------------------------------------------------- | ------------------- |
| `GET`    | `/api/oensker`                                      | Henter alle ønskene |
| `GET`    | `/api/oensker/{id}`                                 | Henter ett ønske    |
| `POST`   | `/api/oensker`                                      | Oppretter et ønske  |
| `PATCH`  | `/api/oensker/{id}?sistEndretTidspunkt={tidspunkt}` | Endrer et ønske     |
| `DELETE` | `/api/oensker/{id}`                                 | Sletter et ønske    |

### `GET /api/oensker`

Henter alle ønskene, i den rekkefølgen de ble opprettet (eldste først). En tom liste gir `[]`.

| Status | Body               |
| ------ | ------------------ |
| 200    | Liste med `Ønske`. |

### `GET /api/oensker/{id}`

Henter ønsket med id-en i stien.

| Status | Body          | Når                                                                             |
| ------ | ------------- | ------------------------------------------------------------------------------- |
| 200    | `Ønske`       | Ønsket finnes.                                                                  |
| 404    | `ErrorDetail` | Det finnes ikke noe ønske med id-en. `message`: `Fant ikke ønsket med id {id}.` |

### `POST /api/oensker`

Oppretter et nytt ønske og svarer med det.

Body:

```json
{
  "tittel": "Varme ullsokker",
  "beskrivelse": "Helst strikket av mormor, i julerødt. Størrelse 40.",
  "lenke": "https://www.example.com/sokker"
}
```

| Felt          | Påkrevd | Regel                                                                                                                        |
| ------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `tittel`      | Ja      | Tekst med minst ett tegn som ikke er mellomrom, og maks 120 tegn.                                                            |
| `beskrivelse` | Nei     | Tekst med maks 1000 tegn. Mangler feltet, blir det tom tekst.                                                                |
| `lenke`       | Nei     | Tom tekst, eller en adresse som begynner med `http://` eller `https://`, maks 2000 tegn. Mangler feltet, blir det tom tekst. |

Serveren fjerner mellomrom før og etter verdiene, og maksgrensene gjelder etter at mellomrommene er fjernet. Andre felter i body ignoreres, også `id`, `mottatt`, `gittAv` og tidspunktene. Serveren lager selv `id`, setter `mottatt` til `false` og `gittAv` til tom tekst, og setter både `opprettetTidspunkt` og `sistEndretTidspunkt` til nå.

| Status | Body          | Når                                                                         | `message`                                                            |
| ------ | ------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 201    | `Ønske`       | Ønsket er opprettet. Body er det nye ønsket.                                |                                                                      |
| 400    | `ErrorDetail` | Body er ikke et JSON-objekt (f.eks. en tekst, `null` eller en liste).       | `Ønsket må sendes som et JSON-objekt.`                               |
| 400    | `ErrorDetail` | `tittel` mangler, er tom, ikke er tekst eller er for lang.                  | `Tittel må fylles ut og kan ha maks 120 tegn.`                       |
| 400    | `ErrorDetail` | `beskrivelse` er ikke tekst eller er for lang.                              | `Beskrivelsen kan ha maks 1000 tegn.`                                |
| 400    | `ErrorDetail` | `lenke` er ikke tekst, er for lang eller er ikke en `http`/`https`-adresse. | `Lenken må være en adresse som begynner med http:// eller https://.` |

Feltene sjekkes i rekkefølgen i tabellen, og svaret gjelder den første feilen.

### `PATCH /api/oensker/{id}?sistEndretTidspunkt={tidspunkt}`

Endrer ett eller flere felter på ønsket og svarer med det endrede ønsket. Body har bare feltene som skal endres. Felter som ikke er med, beholder verdien sin.

Body, for eksempel når brukeren krysser av for at gaven er mottatt:

```json
{ "mottatt": true }
```

eller når brukeren redigerer ønsket:

```json
{ "tittel": "Ullsokker", "beskrivelse": "Grønne", "lenke": "" }
```

| Felt          | Regel                                                                        |
| ------------- | ---------------------------------------------------------------------------- |
| `tittel`      | Som i `POST`: tekst med minst ett tegn som ikke er mellomrom, maks 120 tegn. |
| `beskrivelse` | Som i `POST`: tekst med maks 1000 tegn. Tom tekst fjerner beskrivelsen.      |
| `lenke`       | Som i `POST`: tom tekst eller `http`/`https`-adresse, maks 2000 tegn.        |
| `mottatt`     | `true` eller `false`.                                                        |
| `gittAv`      | Tekst med maks 100 tegn. Tom tekst fjerner giveren.                          |

Serveren fjerner mellomrom før og etter tekstene. Andre felter ignoreres, også `id` og tidspunktene. Body må ha minst ett av feltene over.

`sistEndretTidspunkt` i query er optimistisk låsing. Klienten sender `sistEndretTidspunkt` fra ønsket slik den hentet det. Er ønsket endret siden, er verdien en annen på serveren, og endringen avvises med 409, så en eldre versjon aldri skriver over en nyere. Verdiene sammenlignes som tekst og må være helt like.

Serveren følger to regler når den lagrer endringen:

Settes `mottatt` til `false`, settes `gittAv` til tom tekst, siden ingen kan ha gitt en gave brukeren ikke har fått. Det gjelder også når `gittAv` sendes i samme body.

Settes `gittAv` til en tekst som ikke er tom, og `mottatt` ikke settes til `false` i samme body, settes `mottatt` til `true`, siden brukeren har fått gaven når hen vet hvem den var fra.

Ved hver vellykket endring setter serveren `sistEndretTidspunkt` til nå. `opprettetTidspunkt` endres ikke.

| Status | Body          | Når                                                                         | `message`                                                                             |
| ------ | ------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 200    | `Ønske`       | Ønsket er endret. Body er ønsket etter endringen.                           |                                                                                       |
| 400    | `ErrorDetail` | `sistEndretTidspunkt` mangler i query.                                      | `Mangler sistEndretTidspunkt i query.`                                                |
| 400    | `ErrorDetail` | Body er ikke et JSON-objekt.                                                | `Endringene må sendes som et JSON-objekt.`                                            |
| 400    | `ErrorDetail` | `tittel` er tom, ikke er tekst eller er for lang.                           | `Tittel må fylles ut og kan ha maks 120 tegn.`                                        |
| 400    | `ErrorDetail` | `beskrivelse` er ikke tekst eller er for lang.                              | `Beskrivelsen kan ha maks 1000 tegn.`                                                 |
| 400    | `ErrorDetail` | `lenke` er ikke tekst, er for lang eller er ikke en `http`/`https`-adresse. | `Lenken må være en adresse som begynner med http:// eller https://.`                  |
| 400    | `ErrorDetail` | `mottatt` er ikke `true` eller `false`.                                     | `Mottatt må være true eller false.`                                                   |
| 400    | `ErrorDetail` | `gittAv` er ikke tekst eller er for lang.                                   | `Navnet på giveren kan ha maks 100 tegn.`                                             |
| 400    | `ErrorDetail` | Body har ingen av feltene som kan endres, f.eks. `{}`.                      | `Fant ingen endringer å lagre.`                                                       |
| 404    | `ErrorDetail` | Det finnes ikke noe ønske med id-en.                                        | `Fant ikke ønsket med id {id}.`                                                       |
| 409    | `ErrorDetail` | `sistEndretTidspunkt` er ikke det samme som på serveren.                    | `Ønsket med id {id} er endret siden du hentet det. Last siden på nytt og prøv igjen.` |

Sjekkene gjøres i rekkefølgen i tabellen, og svaret gjelder den første feilen. Alle 400-feilene sjekkes før serveren ser etter ønsket, så en ugyldig body til en id som ikke finnes, gir 400 og ikke 404.

### `DELETE /api/oensker/{id}`

Sletter ønsket.

| Status | Body          | Når                                                                             |
| ------ | ------------- | ------------------------------------------------------------------------------- |
| 204    | Ingen         | Ønsket er slettet.                                                              |
| 404    | `ErrorDetail` | Det finnes ikke noe ønske med id-en. `message`: `Fant ikke ønsket med id {id}.` |

## Slik bruker frontend API-et

Frontend henter alle ønskene med `GET /api/oensker` når siden åpnes. Etter hver `POST`, `PATCH` og `DELETE` henter den hele listen på nytt med `GET /api/oensker`, og bruker ikke body i svaret på selve endringen. Den sender `sistEndretTidspunkt` fra listen den sist hentet, så listen må ha med `sistEndretTidspunkt`, og verdien må endres ved hver endring.

`GET /api/oensker/{id}` brukes ikke av frontend i dag, men hører med til API-et.

Frontend bruker `@statens-pensjonskasse/webrequest`. Den godtar et svar med JSON eller uten body (som 204). Et svar med en annen body, for eksempel HTML, regnes som en feil, også når statusen er 200. Svarer backend med en feilstatus, viser frontend en feilmelding til brukeren. Feiler `GET /api/oensker` når siden åpnes, viser frontend `message` fra `ErrorDetail`.

## Startdata

Når backend starter, inneholder listen disse tre ønskene, så det er noe å se med en gang. Appen virker også med en tom liste.

```json
[
  {
    "id": "6f1c2a3e-0b1d-4c5e-9f00-000000000001",
    "tittel": "Varme ullsokker",
    "beskrivelse": "Helst strikket av mormor, i julerødt. Størrelse 40.",
    "lenke": "",
    "mottatt": false,
    "gittAv": "",
    "opprettetTidspunkt": "2026-12-01T18:00:00.000Z",
    "sistEndretTidspunkt": "2026-12-01T18:00:00.000Z"
  },
  {
    "id": "6f1c2a3e-0b1d-4c5e-9f00-000000000002",
    "tittel": "En god bok å lese foran peisen",
    "beskrivelse": "Noe hjertevarmt om en liten by der det alltid snør.",
    "lenke": "https://www.bokelskere.no",
    "mottatt": false,
    "gittAv": "",
    "opprettetTidspunkt": "2026-12-01T18:05:00.000Z",
    "sistEndretTidspunkt": "2026-12-01T18:05:00.000Z"
  },
  {
    "id": "6f1c2a3e-0b1d-4c5e-9f00-000000000003",
    "tittel": "Billetter til Nøtteknekkeren",
    "beskrivelse": "To billetter, så vi kan gå sammen.",
    "lenke": "",
    "mottatt": true,
    "gittAv": "Kjæresten",
    "opprettetTidspunkt": "2026-12-01T18:10:00.000Z",
    "sistEndretTidspunkt": "2026-12-01T18:10:00.000Z"
  }
]
```
