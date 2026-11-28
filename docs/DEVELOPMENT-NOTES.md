# projectdashboard

Privéprojectdashboard voor Docker op de OpenMediaVault-NAS. Broncode en configuratie staan in deze repository; wachtwoorden, runtimegegevens en chatinhoud niet.

## Status

Vanaf versie 1.1.5 heeft iedere pagina **Kaarten bewerken**. Kaarten kunnen via de rechteronderhoek worden vergroot/verkleind, verborgen, teruggezet en binnen hun groep verplaatst. **Indeling opslaan** bewaart breedte, hoogte, zichtbaarheid en volgorde op de NAS. Dezelfde ingelogde dashboardomgeving gebruikt die voorkeuren ook op de telefoon; kaarten passen daar binnen de schermbreedte. **Annuleren** herstelt de opgeslagen indeling. Een kleinere kaart kan intern scrollen; brongegevens worden niet verwijderd.

Actueel installatiecheckpoint en nog uit te voeren stappen: [INSTALLATIESTATUS.md](INSTALLATIESTATUS.md).

Het dashboard draait in Docker op de NAS. Het instellen van API-toegang en de pc-logger is eenmalig. Daarna werken de aangesloten gegevenscontroles en logging automatisch. Tests gebruiken tijdelijke databases en testgegevens. Het installatiecheckpoint vermeldt welke externe koppelingen met echte gegevens zijn gecontroleerd.

## Verkoop, verkeer en appgroei

Bing gebruikt één account-API-key voor alle websites. De connector ontdekt geverifieerde sites automatisch, koppelt www-varianten aan de dashboardprojecten en toont ook extra sites uit het Bing-account. Elke site krijgt een eigen grafiek en periodekeuze; ontbrekende verificatie, lege rapporten en API-fouten blijven afzonderlijk zichtbaar.

De appkaarten tonen **Totaal aantal installaties** door `Daily Device Installs` over alle beschikbare maandrapporten op te tellen. De cumulatieve grafiek heeft periodekeuze en toont de groei in de laatste 28 rapportdagen. De bron vermeldt de eerste en laatste rapportdatum; een verschil met Play Console kan komen door ontbrekende rapporthistorie of recentere Console-data. De nulwaarden in `Total User Installs` worden hiervoor niet gebruikt.

De verkoopweergave heeft afzonderlijke panelen voor bol/ALUVIO, FilesToNAS, FilesToEuro en ScanToNAS. Aantallen en omzet zijn te wisselen met 7, 28, 90 dagen of alle beschikbare historie. bol gebruikt verzonden artikelen en verkoopwaarde op verzenddatum, inclusief btw en vóór retouren en kosten. De Retailer API biedt ongeveer drie maanden verzendhistorie. Een leeg CSV-bestand bewijst geen nulverkopen.

Google Play gebruikt de maandelijkse geschatte verkooprapporten voor Pro-aankopen en terugbetalingen. De bedragen blijven per valuta gescheiden. Verkoopregels zijn aan alle vijf apps gekoppeld met de product-ID's uit de appconfiguratie: FilesToNAS (`filestonas_pro`), FilesToEuro (`filestoeuro_pro_lifetime`), ScanToNAS (`scantonas_pro`), Klusrekentools (`klusrekentools_pro`) en Woningonderhoud (`pro_unlock`). De appgroei toont ook alle vijf apps. De dashboardserver leest de Play-buckets automatisch bij het starten en iedere 30 minuten; je hoeft installaties en apparaatinstallaties niet handmatig te verversen. Het rapport bevat nieuwe gebruikersinstallaties, huidige apparaatinstallaties en huidige/totale gebruikersinstallaties waar die kolommen beschikbaar zijn. Dit bewijst geen appopening. DAU/MAU-appopeningen staan niet in deze GCS-statistiekrapporten. Play-rapporten kunnen 3–7 dagen achterlopen.

Google Play's `stats/installs/`-bucket levert installatie- en apparaatrapporten, geen dagelijks of maandelijks app-open-gebruik. De dashboardknop **Play-statistiek importeren** leest daarom CSV-exports uit Play Console Statistics in voor MAU, DAU of actieve apparaten, per app en datum. De metriek blijft expliciet gelabeld: actieve apparaten met een installatie zijn geen actieve gebruikers. De dashboardserver leest ook automatisch `stats/ratings/`-beoordelingsrapporten en `stats/store_performance/`-winkelrapporten in: gemiddelde beoordeling, storebezoekers, store-installaties en gewogen winkelconversie. De appkaarten tonen de winkelcijfers over 28 dagen van de beschikbare rapportdata. Deze bronnen leveren geen DAU/MAU. GA4 kan daarnaast actieve appgebruikers tonen als de property Firebase/Android-appgebeurtenissen ontvangt; hiervoor gebruikt het dashboard `appGa4PropertyId` uit `projects.json`, met `ga4PropertyId` als terugval.

Op Overzicht en Verkeer en groei kun je **Apps · downloads en gebruik** aanpassen: per app tonen/verbergen, de kaartvolgorde wijzigen en het blok klein, middel of groot maken. Desktop ondersteunt slepen; op telefoon en tablet werken de verplaatsknoppen. De gekozen grootte en volgorde lichten zichtbaar op en worden in de lokale browser opgeslagen. Verkooplijnen blijven afzonderlijk aanklikbaar. Het centrale groeioverzicht kan per dag, week, maand of jaar worden weergegeven. Websiteverkeer per Klusrekentools-site heeft dag/week-grafiekkeuze en een instelbare meetperiode; de kerncijfers blijven 28 dagen met de voorgaande 28 dagen vergelijken. Op telefoons vallen de blokken onder elkaar en blijven de puntselecties met vinger en toetsenbord bruikbaar.

De pagina Verkeer en groei toont Klusrekentools Nederland, Vlaanderen en HeimwerkRechner afzonderlijk. Search Console vergelijkt 28 definitieve dagen met de voorafgaande 28 dagen. GA4 gebruikt afzonderlijke periode-totalen en een verwerkingsmarge van twee dagen. Dagelijkse actieve gebruikers worden niet bij elkaar opgeteld tot een periode-totaal. GA4-query's filteren op de bijbehorende hostnaam, ook bij gedeelde properties.

Bing Webmaster staat apart van Google Search Console op Verkeer en groei. De alleen-lezenkoppeling leest dagelijkse klikken en vertoningen via de Bing Webmaster API. Vul de API-key en geverifieerde site-URL in bij Koppelingen; de key wordt versleuteld opgeslagen. Een screenshot-export meldt voor Klusrekentools.nl in oktober 2026 19 klikken en 696 vertoningen. Dit maandtotaal staat apart als historische screenshot-samenvatting; er zijn geen dagelijkse waarden of opnamedatum beschikbaar, dus het is geen API-meting.

Meta (voorbereid, nog niet gekoppeld) ondersteunt voor beide portfolio’s Facebook-unieke mediakijkers en dagelijkse mediaweergaven, plus Instagram-Reels-weergaven, bereikte accounts en likes/reacties per recente Reel. De actuele Facebook-maat `page_total_media_view_unique` vervangt de oudere bereikmaat, maar heeft niet exact dezelfde definitie. Facebook-Page-Insights kan onbeschikbaar zijn voor pagina’s met minder dan 100 likes. Instagram vereist professionele accounts en passende Insights-toegang; ontbrekende waarden blijven onbekend. Maak eerst een Meta Developer-app met Facebook Login en de alleen-lezenrechten `pages_show_list`, `pages_read_engagement`, `read_insights`, `instagram_basic` en `instagram_manage_insights`. Sla het gebruikerstoegangstoken alleen op via Koppelingen; het wordt versleuteld opgeslagen. Vul de numerieke pagina- en profiel-ID’s in voor Klusrekentools en Aluvio.store. De app, token en accountrechten zijn nog niet ingesteld of live gecontroleerd.

Slimster heeft een zichtbare pagina **Leads & commissies** op desktop en mobiel, plus een handmatige JSON-rapportimport. De import slaat alleen bron-ID, domein, datum, status, commissie en valuta op; klantgegevens worden niet geïmporteerd. Automatische rapportlezing is niet gekoppeld en er zijn nog geen Slimster-rapportregels beschikbaar. De Slimster Partner API-informatie die publiek beschikbaar is beschrijft leadinzendingen; toegang tot rapportage voor deze partneraccount moet apart worden verkregen.

Bronnen: [bol-verzendingen](https://api.bol.com/retailer/public/redoc/v10/retailer.html), [Google Play-rapporten](https://support.google.com/googleplay/android-developer/answer/6135870?hl=nl), [Search Console-datastatus](https://developers.google.com/webmaster-tools/v1/searchanalytics/query).

Automatische controles lopen iedere 30 minuten voor websites en gekoppelde diensten. De pc-logger wacht na iedere cyclus 15 minuten. Telegram en automatische AI-extractie controleren iedere 5 minuten op nieuwe berichten of te verwerken chats zodra die koppelingen zijn ingesteld.

## Projecten instellen

`projects.json` is de gezamenlijke projectlijst voor dashboard, Telegram en logger. Je kunt namen, omschrijvingen, `aliases`, `workspaces` en HTTPS-websites wijzigen of projecten toevoegen. Iedere `id` is uniek, lowercase en zonder spaties; behoud bestaande ids en het project `overig`. Die ids zijn ook de Telegram-projectnamen. Herstart het dashboard na een wijziging. De logger haalt de lijst automatisch via de beveiligde NAS-koppeling op.

De toewijzing gebruikt eerst de werkmap: Codex `session_meta.payload.cwd`, bij Claude Code de gecodeerde mapnaam onder `.claude/projects`. De meest specifieke passende werkmap wint. Alleen bij geen werkmapmatch worden de ingestelde tekstaliases gebruikt; bij twijfel wordt het `overig`. Git-bronnen gebruiken dezelfde werkmapregels. Voor een extra GA4-site kan `ga4PropertyId` in het project worden ingesteld; de bestaande ALUVIO-/klusinstellingen blijven werken.

## Telegram

Alleen de ingestelde gebruiker in een privégesprek wordt toegelaten. Gebruik bijvoorbeeld:

```text
/taak klus Thuisbatterijcalculator onderzoeken
/taak nas Uploadprobleem nalopen
/log klus Besluit: eerst de invoergegevens van de thuisbatterijcalculator onderbouwen
/klaar 12
/overzicht
```

Een onbekend project, ontbrekende titel of te lange titel maakt geen taak aan. `/overzicht` toont de geldige project-ids.

`/log <project> <tekst>` bewaart een projectnotitie van maximaal 4000 tekens zonder een taak aan te maken. Alleen de toegestane privégebruiker kan dit doen. Alle toegestane gesprekken blijven automatisch gelogd; een onbekend project wordt niet stilzwijgend als geldig behandeld.

## Pc-logger en eerste import

`logger-installeren.ps1` installeert de logger eenmalig voor de aangemelde Windows-gebruiker. De pc moet aanstaan. Hij leest alleen ondersteunde gebruiker-/assistenttekst uit lokale Codex- en Claude Code-bestanden en lokale Git-metadata, geen tooluitvoer of interne redeneertekst. De startperiode is standaard **14 dagen**, via de installatievraag of `historyDays` in `bridge-config.json` instelbaar van 1 tot 3650 dagen.

De ondergrens wordt in `bridge-state.json` bewaard, zodat een herstart of internetstoring geen schuivend venster veroorzaakt en nieuwe updates worden ingehaald. Een wijziging van `historyDays` stelt die ondergrens opnieuw in; eerder opgeslagen dashboardgegevens worden niet gewist. Berichten worden op hun eigen tijdstip gefilterd; zonder tijdstip wordt de wijzigingstijd van het bestand gebruikt. Git gebruikt de commitdatum (niet de auteursdatum). Niet-gecommitte werkmapwijzigingen blijven als huidige toestand zichtbaar.

Nieuwe chat-chunks bevatten maximaal **10.000 tekens**. De hele aangeleverde chunk wordt geanalyseerd. Bestaande langere imports worden volledig geanalyseerd; er gaat geen beginstuk verloren. Alle AI-extracties blijven binnen dezelfde maandelijkse aanvraaglimiet. De oorspronkelijke tekst blijft lokaal versleuteld opgeslagen; herkenning/verwijdering van geheimen is best-effort en geen garantie.

## AI: betaalde Gemini API als standaard

De standaard is `gemini` met model `gemini-2.5-flash-lite`. Er wordt niets aangeroepen zonder API-sleutel. Gebruik een Google-project met **actieve Cloud Billing / betaalde Gemini API**, en bevestig dat bij `aiGeminiPaid` met `ja`; het dashboard kan de factureringsstatus niet zelf verifiëren en kiest geen gratis fallback. OpenAI en Anthropic blijven beschikbaar met hun eigen model-ID en sleutel. Bij wisselen van aanbieder moet je een nieuwe sleutel invullen; de oude wordt niet doorgestuurd naar een andere aanbieder.

De limiet is een aantal aanvragen, geen gegarandeerd eurobedrag. Ook mislukte pogingen en automatische extracties tellen mee. De logger stuurt chatinhoud alleen naar AI als je automatische extractie eenmalig hebt toegestaan. Letterlijke broncitaten onderbouwen wat is gemeld, niet dat tests, publicatie of uitvoering echt geslaagd zijn. Taken worden nooit door extractie automatisch afgevinkt.

Officiële documentatie: [Gemini tekstgeneratie](https://ai.google.dev/gemini-api/docs/text-generation), [Gemini billing](https://ai.google.dev/gemini-api/docs/billing), [Gemini 2.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-lite).

## Docker

Node.js 24 LTS, zonder externe npm-afhankelijkheden. Test lokaal met `npm test`. `compose.yaml` bouwt de app en bewaart gegevens via een bind mount in `./data`. Projectbestanden staan op de Kingston XS2000; de algemene Docker-imageslocatie wordt niet verplaatst. `installeren.sh` controleert de eerder vastgestelde schijf-UUID en weigert op een andere schijf. Het script maakt een sterk wachtwoord en een aparte logger-sleutel, en bindt alleen aan het gekozen NAS-LAN-adres.

Gebruik alleen je vertrouwde LAN zolang HTTP wordt gebruikt. Stel voor toegang buiten dat LAN eerst een beveiligde VPN of HTTPS in. Open geen routerpoorten. `master.key` beschermt de versleutelde database-inhoud en instellingen; wie zowel die sleutel als de gegevensbestanden heeft, kan ontsleutelen. Bewaar back-ups daarom privé en bij voorkeur aanvullend versleuteld.

## Dagelijkse back-up

De stappen voor een dagelijkse taak om 03:30 via **OMV Scheduled Jobs** staan in [OMV-BACKUP.md](OMV-BACKUP.md). Het script en de instructies zijn voorbereid; de OMV-taak is nog niet aangemaakt en er is nog geen echte back-up of hersteltest op de NAS uitgevoerd. Activeer pas nadat de app en een aparte back-upmap zijn geïnstalleerd en gecontroleerd.
