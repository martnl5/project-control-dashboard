# Instagram Reel Insights — 11 november 2026

## Afgerond — live geverifieerd om 19:36 Nederlandse tijd

Na aanpassen van de Insights-machtiging en vernieuwen van de Instagram-tokens bevestigt `/me/permissions` voor beide opgeslagen tokens `instagram_manage_insights: granted` (HTTP 200). Rechtstreekse media-insightsaanvragen voor de nieuwste Reel van ieder portfolio geven HTTP 200: Klusrekentools 119 views / 105 reach; Aluvio 16 views / 13 reach.

De daaropvolgende alleen-lezencontrole van de productiebron (2026-11-11T18:36:22.543Z) bevestigt status `connected`, zonder Facebook- of Instagram-fouten. Alle vier Klusrekentools-Reels en alle zes Aluvio-Reels hebben echte numerieke views en reach. Views per Reel: Klusrekentools 119, 119, 134, 54; Aluvio 16, 6, 39, 108, 4, 12. Bereik wordt niet over Reels opgeteld.

De blokkade is opgelost door de gewijzigde autorisatie en nieuwe tokens; geen wijziging van accounttype, Reel-leeftijd of metrieknaam nodig voor de tien gecontroleerde Reels. Een tussentijds verlopen Facebook-token gaf HTTP 401 en is door de eigenaar vervangen; Facebook geeft weer data zonder fouten. De oorspronkelijke exacte tokengrants zijn niet vastgelegd, dus een vergelijking van alle oude en nieuwe scopes is niet mogelijk.

Geen code-uitrol nodig om de koppeling te herstellen. Diagnostische codeverbetering staat lokaal in commit `033c9f2` en is niet op productie uitgerold. Live API en productiebron gecontroleerd; de nieuwe dashboardweergave is niet met een browser bekeken. Hieronder staat de chronologische eerdere onderzoekssituatie.

## Actueel geverifieerd

- App-repository is de submap `Project`, hoofdmap heeft een aparte initiële Git-repository. App begon schoon op `4fb0f45`, versie 1.2.1.
- NAS-container `projectcontrol-dashboard-1` draait versie 1.2.1, Node 24.22.2, healthy. SHA-256 van integrations.mjs, server.mjs en public/app.js kwam vóór de wijzigingen exact overeen met de lokale bestanden.
- Alleen-lezencontrole van de bestaande Meta-bron in de productie-SQLite-database: status `partial`, gemeten 2026-11-11 17:48:43 UTC. Instagram-volgers 22 en 29; Facebook-volgers 3 en 4.
- Alle vier Klusrekentools-Reels en zes Aluvio-Reels bevatten dezelfde opgeslagen API-fout: `Meta HTTP 400: (#10) Application does not have permission for this action`. Views en reach zijn null.
- Ook Reels van 7 november falen; leeftijd alleen verklaart de huidige afwijzing niet. Profiel- en mediaopvragingen lukken. Dat bewijst nog geen Insights-toestemming of specifiek accounttype.

## Oorzaak en resterend bewijs

De huidige blokkade is een autorisatieafwijzing op het media-insightsendpoint, niet een succesvolle respons zonder cijfers. De opgeslagen fout bewijst niet welke afzonderlijke scope, appgoedkeuring, accounttoewijzing of Unified Login-configuratie ontbreekt. Tokenrechten en accounttype zijn niet opnieuw via Meta opgevraagd: een eerder gedeeld token moet eerst worden ingetrokken en vervangen. Geen eerder gedeeld token opnieuw gebruikt. De oude connector bewaarde alleen HTTP-status en een verkorte fouttekst; oorspronkelijke subcode en trace-ID zijn daardoor niet beschikbaar uit de cache.

Volgende controle na intrekken: actuele Unified Login-configuratie en beschikbare/toegekende Insights-permissies in de app bekijken; daarna nieuw token veilig via het dashboard opslaan. Pas vervolgens profieltype, tokenrechten en views/reach voor één recente Reel per portfolio controleren. Een generieke #10-fout is onvoldoende om een specifieke ontbrekende scope als bewezen aan te wijzen.

Officiële Meta-documentatie geprobeerd te raadplegen; developers.facebook.com gaf fetchfout/HTTP 429 en de Meta Postman-pagina leverde alleen een paginaschil. Geen niet-officiële zoekresultaten gebruikt als definitief bewijs voor Unified Login-rechten.

## Lokale verbetering

- Toon de daadwerkelijke Reel-fout in de Instagramkaart.
- Bewaar HTTP-status, foutcode, subcode, type en trace-ID bij nieuwe fouten; redigeer ingestelde tokens in Meta-foutteksten.
- Ontbrekende views/reach blijven null en maken de kaart onvolledig; echte nullen worden niet verzonnen, echte nulwaarden worden wel geaccepteerd.
- Frontend-testopstelling bijgewerkt voor de bestaande mobiele verversknop.

## Verificatie en deployment

- Lokaal Node 26.13.0: 94 tests geslaagd, 0 mislukt.
- Afzonderlijke NAS-testcontainer met Node 24.22.2, zonder netwerk of productievolumes: 93 tests geslaagd, 1 omgevingsfout (`spawnSync git ENOENT`, Git ontbreekt in de productie-image). Alle Meta- en frontendtests slagen.
- Geen productie-uitrol, geen nieuwe live Meta-aanvragen, geen wijzigingen aan productie-instellingen en geen browsercontrole van de aangepaste weergave. De Meta-koppeling is nog niet volledig gerepareerd.
