# Instruksjoner for Claude

Appen er laget med Claude-skillen `spk-intern-web`. Les `README.md` for oppsett, kommandoer og hvordan prosjektet er bygd opp.

## Regler for koden

Reglene står i SPKs pattern-skills, som gjelder alle SPKs apper:

| Skill                    | Gjelder                                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `spk-pattern-react`      | `app/`: komponenter, kataloger og scope, navn, rekkefølge i komponenten, callbacks, CSS (BEM), util-filer og tester           |
| `spk-pattern-express`    | `backend/` og `shared/`: struktur, controllere i `routes.ts`, middleware, feil og logging, konfigurasjon, Node uten byggesteg |
| `spk-pattern-repository` | Lagdelingen Controller → Service → Repository i `backend/`                                                                    |
| `spk-pattern-redux`      | Nettverkskall og state fra serveren. Redux er standard for nettverkskall i SPKs apper.                                        |

- **Les skillene for de delene du endrer, før du skriver eller endrer kode.** Last dem med Skill-verktøyet.
- **Mangler en skill,** si fra til utvikleren før du skriver kode. Skillene er under utvikling og ligger foreløpig ikke på et felles sted. Spør Ada Frontendstøtte.
- **Gå gjennom koden mot reglene før du sier at du er ferdig,** og kjør `npm run tbv`. Si tydelig fra hvis du ikke fikk kjørt den.
