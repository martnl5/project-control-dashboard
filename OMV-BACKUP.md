# Dagelijkse dashboardback-up via OpenMediaVault

Status: script en instellingen zijn voorbereid; er is nog geen taak op de NAS aangemaakt of uitgevoerd. De dashboardinstallatie en een aparte back-upmap moeten eerst gereed zijn. Er wordt niet rechtstreeks in systeem-crontabellen geschreven.

## Eenmalig instellen

1. Maak in **Storage → Shared Folders** een eigen map `dashboard-backup` op je andere back-upschijf. Gebruik niet de Kingston XS2000 zelf. Kies alleen administrator-toegang; publiceer de map niet via SMB. Deze keuze moet nog op jouw NAS worden bevestigd.
2. Kopieer het absolute pad van die nieuwe map. Vul dat pad hieronder in als `BACKUPMAP`. `APP_MAP` is de daadwerkelijke map op de XS2000 waarin `compose.yaml` en `backup.sh` zijn geïnstalleerd, niet automatisch de bovenliggende gedeelde map.
3. Controleer **System → Date & Time**: de planning volgt de NAS-tijdzone, bij voorkeur Europe/Amsterdam.
4. Open **System → Scheduled Tasks / Scheduled Jobs**, voeg één taak toe:

| Veld | Waarde |
|---|---|
| Enabled | Ja, na de eerste geslaagde test |
| User | `root` |
| Minute | `30` |
| Hour | `3` |
| Day of month | Iedere dag / `*` |
| Month | Iedere maand / `*` |
| Day of week | Iedere dag / `*` |
| Command | `/usr/bin/bash "APP_MAP/backup.sh" "BACKUPMAP"` |
| Comment | Project Control dagelijkse back-up |
| Send email | Aan als OMV Notifications al correct is ingesteld |

Vervang beide placeholders door de gecontroleerde **absolute** paden. Geen `sudo` in deze opdracht: de taak draait al als root. Sla op en pas alleen deze bedoelde wijziging toe. Test de taak eerst eenmalig met de OMV-uitvoerknop en controleer zowel het archief als dat het dashboard weer bereikbaar is. Activeer daarna dagelijks 03:30. Bestaande OMV-taken blijven ongewijzigd.

## Werking en grenzen

- Het script weigert een ontbrekend doel, een map binnen het project, het systeem-bestandssysteem en hetzelfde bestandssysteem als de dashboarddata. Controleer daarnaast eenmalig dat de gekozen map werkelijk op de bedoelde andere schijf staat.
- Een lock voorkomt twee gelijktijdige back-ups.
- Alleen de dashboardservice wordt kort gestopt voor een consistente SQLite-back-up. Alleen als hij vooraf draaide, wordt hij bij succes én bij fouten weer gestart. Andere containers worden niet gestopt.
- Het archief bevat `data/` (database, chatversies, geheugen, versleutelde instellingen en `master.key`), `.env`, `projects.json`, `compose.yaml` en `package.json`. De appbroncode staat apart in de privérepository.
- Onvolledige tijdelijke archieven worden opgeruimd; een geslaagd archief krijgt pas na voltooiing de extensie `.tar.gz`.
- Na elke geslaagde back-up blijven alleen de 7 nieuwste `projectcontrol-*.tar.gz`-archieven in de doelmap staan; oudere worden verwijderd. Een ander aantal kan met `KEEP=14` vóór de opdracht. Andere bestanden in de map worden niet aangeraakt. NAS en doelschijf moeten aanstaan op het geplande tijdstip.
- Het volledige archief is **niet als geheel versleuteld** en bevat ook ontsleutelsleutels en toegangssleutels. Root-only bestandsrechten zijn geen bescherming tegen verlies van de schijf; voeg voor externe opslag aanvullende versleuteling toe.

## Herstelcontrole

Een geslaagde taak is nog geen bewezen herstel. Test later het uitpakken naar een nieuwe, lege privémap, zonder de huidige installatie te overschrijven. Herstel alle bestanden samen, met de oorspronkelijke rechten/eigenaren. Gebruik dezelfde appversie en controleer daarna inloggen, taken, chatlogs en koppelingen. Die hersteltest is nog niet uitgevoerd.

Bron: [officiële OpenMediaVault-documentatie voor Scheduled Jobs](https://docs.openmediavault.org/en/8.x/administration/general/cron.html).
