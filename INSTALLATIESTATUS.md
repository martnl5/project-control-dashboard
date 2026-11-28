## Mobiele bediening — 11 november 2026

Versie 1.1.7 maakt de onderste navigatie één compacte rij met Overzicht, Verkoop, Groei, Taken en Projecten; overige pagina's staan in het hamburgermenu. Het menu sluit via de donkere achtergrond, een paginakeuze of Escape. Terwijl het menu open is, staat de achtergrondpagina stil en scrolt alleen het menu. Op telefoon negeert het dashboard vaste desktopkaart-hoogtes en toont kaarten op natuurlijke hoogte, zodat inhoud niet in kleine interne scrollvakken verdwijnt. Het overzicht groepeert minder vaak gebruikte kaartreeksen in uitklapbare onderdelen en toont Google Play-installaties ook bij de kerncijfers. De desktopindeling, zichtbaarheid en kaartvolgorde blijven op NAS opgeslagen en gedeeld.

Nieuwe bol-openstaande bestellingen verschijnen bovenaan met een knop naar Bol; nieuwe bestellingen worden elke vijf minuten via een lichte ordercontrole nagekeken. Shopify-bestellingen en Google Play-pro-aankopen/installaties worden met de vorige bronmeting vergeleken wanneer de rapporten worden opgehaald. Play-cijfers zijn niet realtime en kunnen meerdere dagen achterlopen. Meldingen blijven op desktop en mobiel zichtbaar tot ze als gezien zijn gemarkeerd; deze status wordt op de NAS gedeeld.

## Compacte bewerkknop — 11 november 2026

Versie 1.1.6 plaatst Kaarten bewerken naast het zoekveld in de bovenbalk. De brede indelingsbalk verschijnt alleen tijdens bewerken. Op telefoon wordt de knop verkort tot Kaarten en past het zoekveld zich aan.

## Alle kaarten bewerken — 11 november 2026

Versie 1.1.5 voegt één editor toe op alle pagina's voor gehele kaarten: hoek verslepen, breedtekeuze, hoogte, verbergen/terugzetten en volgorde binnen de kaartgroep. Opslaan bewaart de indeling in de NAS-database; herladen en telefoon gebruiken dezelfde voorkeuren. Op telefoon wordt de breedte aangepast aan het scherm. Browsercontrole: 35 kaarten op Overzicht bewerkbaar; kaart naar 280 px versleept, andere verborgen, opgeslagen en op 412 px telefoonviewport opnieuw geladen: 280 px hoogte behouden, verborgen kaart behouden en geen horizontale overloop. Alle tien pagina's gecontroleerd.

Vervolg op verzoek: overige koppelingen, daarna LinkedIn-opdrachten uit de persoonlijke startfeed selecteren, AI-reactie en eventueel een persoonlijk bericht voorbereiden. AI-aanbieder/model later kiezen. Er is nog geen LinkedIn-feed gekoppeld of bericht verzonden. Persoonlijke LinkedIn-social-leesrechten zijn beperkt; de standaard Posts API biedt geen vrij toegankelijke persoonlijke startfeed. Eerst een haalbare browser-/API-werkwijze afspreken; geen automatische feed beloven.

## Schermbreedte — 11 november 2026

ScanToNAS.eu is nu ook geverifieerd in Bing. De API geeft nog geen dagregels: status gegevens voorbereiden. De sitelijst en statistieken worden elke 30 minuten opnieuw opgehaald, zodat toegevoegde sites bij de volgende controle verschijnen.

Versie 1.1.4 gebruikt de volledige beschikbare inhoudsbreedte. Appkaarten: vijf kolommen vanaf 1800 px, vier vanaf 1500 px, drie op kleinere desktops, twee op tablets en één op telefoons. Persoonlijk ingestelde middelgrote en grote kaarten behouden hun kolomspan. Grafiekkeuzes en kaartbediening kunnen doorlopen naar de volgende regel.

## Bing voor alle websites — 11 november 2026

Versie 1.1.3 gebruikt GetUserSites en één API-key voor alle geverifieerde accountsites. Eigen kaarten per site, inclusief martnl.nl. www-varianten worden aan hetzelfde dashboardproject gekoppeld. Sites zonder gegevens tonen een voorbereidingsstatus; ontbrekende verificatie en API-fouten blijven per site zichtbaar. De oude historische screenshotkaart is vervangen door de live sitekaarten.

## Totaal aantal installaties — 11 november 2026

NAS-import gecontroleerd: rapporten t/m 5 november 2026. Cumulatieve apparaatinstallaties: FilesToNAS 108, FilesToEuro 11, ScanToNAS 11, Klusrekentools 33 en Woningonderhoud 1.

Versie 1.1.2 telt Daily Device Installs over alle beschikbare maandrapporten op. De appkaarten tonen dit totaal, de toevoegingen in de laatste 28 rapportdagen en een cumulatieve grafiek met periodekeuze. De eerste en laatste rapportdatum staan bij de bron. Een afwijking tegenover Play Console blijft mogelijk door ontbrekende historie of recentere Console-data. Total User Installs wordt hiervoor niet gebruikt omdat de huidige rapporten daar nul leveren.

## Verkoop en groei — 10 november 2026

### Instelbare app- en verkeerweergave — live op NAS

Het centrale groeioverzicht kan nu dag, week, maand en jaar tonen. Verkeer per Klusrekentools-site kan per dag of week worden bekeken met een periodekeuze; de bovenliggende cijfers blijven 28 dagen met de voorafgaande 28 dagen vergelijken. Grafiekpunten hebben een grotere aanraakzone, hover-/focusmarkering en tonen na aantikken de datum/periode en waarde.

Project Control is versie 1.1.2. Op Overzicht en Verkeer en groei kun je via **Apps bewerken** per app tonen/verbergen, de kaartvolgorde wijzigen en de blokgrootte klein, middel of groot instellen. Desktop ondersteunt slepen; touchapparaten gebruiken de ↑/↓-knoppen. De actieve grootte en indeling zijn zichtbaar gemarkeerd en staan in localStorage van de gebruikte browser. Play-installatierapporten worden over de volledige beschikbare historie opgehaald; kaarten tonen huidige apparaatinstallaties als Play die kolom levert, anders installaties op actieve apparaten (apparaten die Play in de laatste 30 dagen actief heeft gezien). Dit laatste is geen bewijs dat iemand de app heeft geopend.

Play Console-import: DAU, MAU en actieve apparaten kunnen als CSV per app in het dashboard worden gezet. De aangeleverde actieve-apparatenexport loopt van 13 oktober t/m 9 november 2026; de niet-lege regels leveren waarden t/m 8 november en worden als actieve apparaten behandeld, niet als DAU/MAU. De server leest `stats/installs/`, `stats/ratings/` en `stats/store_performance/` periodiek automatisch in. De appkaarten tonen daarom installaties, actieve apparaatinstallaties, huidige installaties, gemiddelde beoordeling en winkelbezoekers, store-installaties en gewogen conversie over 28 dagen wanneer die rapportregels beschikbaar zijn. Deze statistiekrapporten leveren geen app-open-DAU/MAU. GA4 kan unieke actieve appgebruikers over 28 dagen en een daggrafiek tonen wanneer de property Firebase/Android-appgebeurtenissen bevat; voor de apps is nog geen live GA4 Android-data bevestigd. Verkoopkaartjes gebruiken alle vijf product-ID's uit de Android-appconfiguratie.

### Meta voor Klusrekentools en Aluvio.store — lokaal voorbereid, nog niet gekoppeld

De lokale code ondersteunt Meta Graph API v26.0 voor Facebook-unieke mediakijkers en weergaven en Instagram-Reels-views/bereikte accounts per Reel voor Klusrekentools en Aluvio.store. Facebook `page_total_media_view_unique` is de actuele vervangende mediakijkersmaat, niet dezelfde definitie als historisch bereik. Facebook Page Insights kan ontbreken op pagina’s met minder dan 100 likes. De Meta Developer-app, token, Insights-rechten en numerieke pagina-/profiel-ID’s bestaan nog niet; live cijfers zijn daarom nog niet gecontroleerd. De token wordt als geheim versleuteld opgeslagen. Screenshots tonen Klusrekentools met 3 Facebook- en 22 Instagram-volgers en Aluvio met 4 en 29; de datum is onbekend en deze oude momentopnamen zijn niet geïmporteerd.

Slimster heeft nu een zichtbare Leads & commissies-pagina op desktop en mobiel en een handmatige JSON-rapportimport met een downloadbaar sjabloon. De app leest geen Slimster-rapporten automatisch uit. De import toont nog geen regels omdat er geen rapportbestand of rapporttoegang is aangeleverd. De publieke Slimster-partnerinformatie beschrijft leadinzending via de API; leesrechten voor commissies/rapportages moeten apart worden verkregen.

Bing Webmaster is nu lokaal voorbereid als aparte alleen-lezen bron op Verkeer en groei. Na invullen van een Bing Webmaster API-key en de geverifieerde `https://klusrekentools.nl/`-site haalt de connector dagelijkse klikken en vertoningen op. De gedeelde export toont voor oktober 2026 19 klikken en 696 vertoningen; dit blijft apart gelabeld als historische screenshot-samenvatting, zonder dagverdeling of bekende opnamedatum. De API-key is nog niet ingesteld en live Bing-data is nog niet gecontroleerd.

Uitgevoerd en gepusht als commit fc1d33f. Alle 72 lokale tests slagen. De 44 backend- en frontendtests die geen lokale Git-installatie nodig hebben slagen ook in de Node 24-container op de NAS. De laatste containercontrole is healthy. De verkoopweergave heeft vier afzonderlijke panelen en Verkeer en groei heeft drie websitepanelen en vijf apppanelen. Play Console is ingesteld maar de eerste echte rapportimport blijft geblokkeerd door 403.

De NAS-versie is uitgebreid met aparte verkoop-, verkeer- en groeipagina's. Verkoop heeft projectpanelen voor bol/ALUVIO en de Pro-versies van FilesToNAS, FilesToEuro en ScanToNAS. Periodekeuze: 7/28/90 dagen en alle beschikbare historie. Bol levert in de gecontroleerde beschikbare historie van 11 augustus t/m 8 november 2026 zes verzonden artikelen en EUR 154,94 verkoopwaarde. De 28-dagentelling bevat drie artikelen en EUR 84,97. Dat zijn verzonden artikelen inclusief btw, vóór retouren en platformkosten.

Search Console werkt bij de controle voor Klusrekentools Nederland, Vlaanderen en Duitsland. De nieuwe query vergelijkt 28 definitieve dagen met de vorige 28 dagen. GA4 werkt met vergelijking voor ALUVIO en Klusrekentools Nederland. GA4-properties voor Vlaanderen en Duitsland moeten nog worden ingevuld. ScanToNAS Search Console ontbreekt nog.

Google Play-rapportbucket pubsite_prod_8632148476590651444 is opgeslagen. Het bestaande serviceaccount krijgt bij de laatste controle 403 op sales/ en stats/installs/. Bulkrapport- en financiële leesrechten op accountniveau moeten nog worden geverifieerd. De verkoopimport leest alle beschikbare maandrapporten, houdt valuta apart en onderscheidt aankopen, volledige en gedeeltelijke terugbetalingen. De groeikoppeling is voorbereid voor de vijf apps uit Play Console. Ongewijzigde rapportversies worden uit geheugen hergebruikt.

Na de eerste installatiecontrole zijn de bestaande taak en 388 logregels nog aanwezig. Technische weergavecontrole van Overzicht, Verkoop, Verkeer en groei, Projecten en Koppelingen slaagt met live brongegevens. Visuele browsercontrole is door de platformbeperking van Windows/Firefox geblokkeerd.

Vervolg staat in Dashboard/docs/STATUS.md: Play Console-rechten, ChangeToBrand-inkoop, btw-velden, maandresultaat per product en centraal, daarna controle van alle koppelingen inclusief Bing. Het aangeleverde bol-CSV bevat alleen de header. De Play Console-screenshots zijn gedeeltelijke voorbeelden en worden niet als volledige verkooptelling gebruikt.

## Controle-intervallen — 10 november 2026

Op verzoek gewijzigd naar 30 minuten voor websites, bereikbaarheid, taalversies en gekoppelde diensten. De pc-logger wacht na iedere cyclus 15 minuten. Telegram en automatische AI-extractie controleren iedere 5 minuten zodra ze zijn ingesteld. De eerste gegevenscontrole bij starten en de eerste pc-loggercyclus blijven direct na het starten plaatsvinden. De tekst in het dashboard vermeldt 30 minuten. Deze intervallen vervangen de oudere frequenties hieronder.

## Mappenindeling — 9 november 2026
Tien hoofdprojecten staan in OpenClaw. Administratie en de algemene Cowork-map staan weer fysiek in websiteklus en worden op het dashboard als lokaal vermeld. Media staat per project onder websiteklus/Media. De notities op de NAS zijn bijgewerkt. De eerdere telling hieronder beschrijft de situatie vóór deze correctie.

## Projectmigratie — 8 november 2026
12 actieve projecten zijn naar C:\Users\user\Shared\Projecten georganiseerd en in OpenClaw geregistreerd. Fruitkast is op verzoek verwijderd. NAS-projectlijst en twaalf statusnotities bijgewerkt; bestaande taken en chats behouden. Windows-logger volgt de echte nieuwe Git-bronnen; de registratiecontainers worden niet als broncode gelogd. Laatste loggercontrole: nul waarschuwingen. Taal-/landversies blijven apart. Bouwcaches en drie schone oude FilesToNAS-checkouts opgeruimd; branchgeschiedenis en uniek controlebewijs behouden. Zie het actuele overzicht in iedere projecthoofdmap bij docs/STATUS.md. Er zijn geen apps of websites gepubliceerd.

# Installatiecheckpoint — 8 november 2026

## Actuele stand na installatie

Onderstaande stand vervangt de eerdere voorbereidingsstatus verderop.

- Dashboard draait op de XS2000 in Docker, bereikbaar op http://192.168.178.142:3080/. Aanmelden en de echte projectkaarten zijn gecontroleerd.
- De zeven websites horen bij ALUVIO, Klusrekentools (NL/BE/DE), FilesToNAS, FilesToEuro en ScanToNAS. Iedere 15 minuten controleert de NAS de bereikbaarheid en leest de homepage-taal en aanwezige hreflang-verwijzingen opnieuw.
- Website-taalverwijzingen geven de gepubliceerde verwijzingen weer. De afzonderlijke vertaalde subpagina's worden nog niet allemaal functioneel getest.
- De Windows-taak ProjectControlLogger haalt lokale Codex-/Claude Code-chats en Git-metadata op. Eerste import 14 dagen, daarna per cyclus met een minuut wachttijd. Appversies en talen worden uit lokale projectbestanden gelezen. Dat zijn werkmapversies, geen geverifieerde Play Store-releases.
- De logger start bij aanmelden en controleert elke vijf minuten of opnieuw starten nodig is. Het venster blijft verborgen. De pc moet aan en aangemeld zijn. Er worden momenteel drie waarschuwingen bij Git-bronnen gemeld; oorzaak nog niet afzonderlijk vastgesteld.
- Amazon.nl staat als open opvolgtaak bij ALUVIO. Een Amazon-accountkoppeling en automatische goedkeuringscontrole ontbreken nog.
- Bol is verbonden. Google is ingesteld, maar Search Console geeft 403 forbidden en Analytics Data API geeft SERVICE_DISABLED. Shopify, e-mail, Telegram en AI zijn nog niet gekoppeld. Automatische AI-extractie vereist eenmalige configuratie.
- OMV Scheduled Jobs voert dagelijks om 03:30 Europe/Amsterdam backup.sh uit naar de aparte Samsung-schijf, map dashboard-backup. Eerste archief aangemaakt en de uitgepakte SQLite-database doorstaat integrity_check. Een volledige herstelde app is nog niet gestart.
- CTerm Enable en Host shell zijn via de OMV-configuratie als uitgeschakeld bevestigd.
- De bureaubladsnelkoppeling Project Control Dashboard bestaat. De telefoon kan hetzelfde LAN-adres gebruiken en via de browser een startschermsnelkoppeling toevoegen.
- De laatste functionele tests geven 57 geslaagd. Codewijzigingen zijn gepusht naar de private repository.

## Wat is bewaard en gecontroleerd?

- Werkmap: `C:\Users\user\websiteklus\dashboard`.
- GitHub: `https://github.com/martnl5/projectdashboard`, privé-instelling gecontroleerd.
- Appversie vóór dit document: commit `8f3812b` op `main`.
- Laatste volledige testuitvoering in deze chat: **54 geslaagd, 0 mislukt, 0 overgeslagen**. Geen echte betaalde API-aanvragen of NAS-back-ups uitgevoerd.
- De vijf reviewpunten en daarna Telegram `/log` plus back-upvoorbereiding zijn gepusht. Bestaande GitHub-startbestanden en geschiedenis zijn behouden.

## NAS en SSH

- NAS-adres: `192.168.178.142`; beheerinterface: `http://192.168.178.142/`.
- De naam `openmedia.internal` was vanaf Windows niet oplosbaar; daarom het IP-adres gebruiken.
- SSH staat volgens de getoonde instellingen aan op poort 22; root- en wachtwoordaanmelding waren al toegestaan.
- De oude Windows-hostvermelding gaf een waarschuwing over een gewijzigde hostsleutel. Niet omzeild met uitgeschakelde sleutelcontrole.
- De gebruiker heeft de ED25519-fingerprint in de NAS-Host-shell opgevraagd. Die kwam exact overeen met de aangeboden SSH-sleutel:

```text
SHA256:8R7unp5f4UTDZnhVB4li4wBzhUwq0U1oOmmcbi06+HM
```

- Daarna is alleen de oude hostvermelding voor dit IP vervangen. De bovenstaande fingerprint is vervolgens lokaal teruggelezen uit Windows `known_hosts` en komt overeen.
- De gebruiker heeft bevestigd dat de SSH-prompt `root@openmedia:~#` zichtbaar is. De root-aanmelding is door de gebruiker uitgevoerd; de assistent heeft het wachtwoord niet ontvangen.
- Opnieuw verbinden vanuit Windows: `ssh root@192.168.178.142`. De verbinding zelf hoeft niet open te blijven; de vertrouwde hostsleutel is opgeslagen.

## Tijdelijke terminaltoegang nog opruimen

CTerm is tijdelijk aangezet om de fingerprint op de NAS te bekijken: Enable en Host shell aan, Reverse proxy aan, base path `/cterm`. Auto-loginvelden zijn leeg gelaten. Voor het gebruikte NAS-account is terminaltoegang via de groep `cterm` toegevoegd; de accountnaam is niet vastgelegd.

Nu SSH werkt: CTerm en Host shell weer uitschakelen via OpenMediaVault, nadat is bevestigd dat de SSH-verbinding bruikbaar blijft. Verwijder alleen het tijdelijk toegevoegde `cterm`-lidmaatschap als dit account die toegang niet voor ander werk nodig heeft. Dit opruimen is **nog niet uitgevoerd of gecontroleerd**. Verander niet onnodig andere gebruikersgroepen, SSH-instellingen of routerpoorten.

## Opslag

- Gekozen schijf: **Kingston XS2000**, circa 476,94 GiB, op de eerdere schermen `/dev/sdb1`.
- Waargenomen bestandssysteem-UUID: `bff6183f-a341-4225-a401-2be8837b0410`. Controleer deze bij installeren opnieuw; apparaatletters kunnen na herstart veranderen.
- Gedeelde map `dashboard-compose` is op die schijf aangemaakt en bij Compose als locatie voor Compose-bestanden geselecteerd. De opslagfout is daarna verdwenen.
- Docker stond volgens OMV op **Installed and running**. De algemene Docker-opslag `/var/lib/docker` is niet verplaatst; appbestanden en appdata moeten op de XS2000 komen.
- Bestaande foto-, werk-, appdata-, back-up- en Bitwarden-mappen blijven ongemoeid.

## Wat is nog niet gedaan?

1. Dashboardpakket op de NAS plaatsen, schijf/mappen controleren en de Docker-build/installatie uitvoeren. Er is **nog geen draaiend projectdashboard op de NAS aangetoond**.
2. Dashboardgezondheid, inloggen en weergave in een echte browser controleren. Lokale tests en renderlogica zijn getest; er is nog geen visuele controle van de geïnstalleerde app.
3. Eenmalig de gegevensbronnen en eventuele betaalde Gemini API instellen. Standaardmodel: `gemini-2.5-flash-lite`; zonder sleutel en bevestiging van betaalde inzet worden geen Gemini-aanvragen gedaan. API-facturering kan de app niet zelf verifiëren.
4. Windows-pc-logger installeren en de aanlevering controleren. Eerste import standaard 14 dagen; daarna automatische updates. Alleen daadwerkelijk gekoppelde lokale chatbestanden/Git-bronnen worden gevolgd, niet automatisch alle ChatGPT-/Claude-webchats.
5. Aparte back-upmap op een andere schijf kiezen en de dagelijkse OMV Scheduled Job instellen en testen volgens `OMV-BACKUP.md`. Taak, echte back-up en hersteltest zijn **nog niet uitgevoerd**.

Geen wachtwoorden, API-sleutels, persoonlijke toegangstokens of chatinhoud zijn in dit checkpoint opgenomen. Bewaar wachtwoorden in je eigen wachtwoordmanager, niet in Git of in de chat.
# Bestelstatus en omzet — v1.1.8

- Permanente balk op desktop en mobiel: bol/Shopify groen bij nul open orders, rood bij open orders, geel bij ontbrekende/verouderde controle. Broncontroletijden blijven zichtbaar.
- Shopify telt vandaag mee en haalt ook open, nog niet volledig afgehandelde orders op. Beide winkels worden elke vijf minuten gecontroleerd; de browser ververst elke twintig seconden.
- Totale omzet vóór belastingen/platformkosten uit de beschikbare Shopify-, bol- en Play-rapporten. Terugbetalingen blijven verwerkt; valuta en beschikbare perioden worden expliciet getoond. Dit is geen volledige levensduuromzet of uitbetalingssaldo.
- Datum en tijd van de laatste succesvolle bronupdate naast Bijwerken. De detailtijden per winkel staan in de bestelbalk.
- Vervolg voor layoutfinetuning: behoud API-koppelingen, orderdetectie en omzetberekeningen; richt wijzigingen op presentatie en mobiele bediening.

# Omzet per kanaal — v1.1.9

- Vier omzetbedragen: bol, Shopify, Google Play en leads; daaronder één totaal in EUR. Zonder opbrengst blijft € 0,00 zichtbaar.
- Leads omvatten goedgekeurde en betaalde commissies, zonder dubbele telling. Afgewezen en nog te beoordelen leads tellen niet mee.
- Buitenlandse bedragen worden indicatief omgerekend tegen de laatst opgehaalde dagkoers van ExchangeRate-API (EUR als basis, bedrag gedeeld door de valutakoers). Bronvermelding en koersdatum staan onder omzetdetails. Dagelijkse cache op NAS, uurlijkse retry bij storing. Ontbrekende koersen geven geen misleidend compleet totaal; verouderde koersen worden vermeld.
- Geen aftrek van belastingen of platformkosten; gerapporteerde terugbetalingen blijven verwerkt. Beschikbare bronperioden blijven vermeld.
- bol-naam blauw, Shopify crème-wit; bestelstatus behoudt groen/rood. Omzetbedragen donkerder groen.

# Browserpush — v1.2.0

- Live gecontroleerd op 11 november 2026: één telefoon in Firefox geregistreerd, testbericht door de pushdienst geaccepteerd en ontvangst door de eigenaar bevestigd terwijl Firefox niet in beeld was. Dit is een echte achtergrondpush; geen nepbestelling of extra verkoopgebeurtenis aangemaakt.

- HTTPS via bestaande Tailscale Serve: `https://openmedia.tail6bca87.ts.net:8443/` (ook poort 443). Tailscale op telefoon inschakelen. LAN-HTTP blijft bruikbaar, maar browserpush vereist HTTPS.
- Bovenaan: Telefoonmeldingen inschakelen, daarna Test telefoonmelding en Uit. Toestemming geldt per browser/apparaat. Firefox/Chrome op Android worden ondersteund. Nieuwe order-, verkoop- en installatiegebeurtenissen gaan vanaf de NAS naar de geregistreerde apparaten, ook bij gesloten dashboard. Ordercontrole elke vijf minuten, pushwachtrij elke vijftien seconden; bronvertragingen blijven gelden.
- Geen oude gebeurtenissen bij eerste registratie. Per apparaat een blijvende verzendcursor; tijdelijk mislukte verzending wordt met wachttijd herhaald, verlopen registraties worden verwijderd. De testknop maakt geen neporder of dashboardgebeurtenis aan.
- VAPID-sleutels en apparaatregistraties worden met de bestaande NAS-sleutel versleuteld bewaard. API vereist login en CSRF; alleen bekende HTTPS-pushdiensten worden geaccepteerd. Geen klantgegevens of toegangsgegevens in meldingen. Pushdiensten vervoeren versleutelde berichten; de telefoon toont het bericht volgens zijn eigen privacyinstellingen.
- Serviceworker verwerkt uitsluitend push en kliks, zonder offline cache van cijfers. Een tik opent de bijbehorende dashboardpagina. De registratie blijft werken na het verlopen van de dashboardsessie; bij openen kan opnieuw inloggen nodig zijn.
- Tests: endpoint-/sleutelvalidatie, versleutelde opslag, herstart, oude gebeurtenissen overslaan, één verzending per gebeurtenis, retry en verlopen abonnementen, login/CSRF en statische bestanden.

