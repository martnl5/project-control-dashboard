# Mail lezen en aan projecten koppelen — 11 november 2026

Gebaseerd op de compacte frontend van commit b8a8486. Tien zakelijke Thunderbird-mailboxen; persoonlijke accounts en Klusrekentools Gmail blijven uitgesloten. De aparte pagina /mail opent vanuit de e-mailkoppeling.

QR-PNG's worden lokaal gedecodeerd en via de beveiligde import verwerkt. Alleen inkomende IMAP-gegevens voor de afgesproken accounts worden opgeslagen, versleuteld met de bestaande NAS-sleutel. Uitgaande instellingen en QR-afbeeldingen worden niet bewaard. Wachtwoorden komen nooit terug in API-antwoorden.

Elke controle leest uitsluitend INBOX, maximaal de laatste 100 berichten uit 28 dagen. De verbinding gebruikt TLS op 993 met certificaatcontrole en een alleen-lezen mailboxlock. Alleen berichttekst wordt opgehaald; geen bijlagen of externe afbeeldingen. Berichten krijgen het standaardproject van de mailbox; handmatige projectkeuzes blijven bij herhalen behouden. De bestaande periodieke verversing neemt de mailboxen mee. Mailinhoud wordt niet aan de AI-aanbieder meegegeven.

Gecontroleerde serverafwijkingen: FilesToNAS ondersteunt TLS op 993 ondanks de oude Thunderbird-instelling op 143. Voor Aluvio support verwijst de verbindingshost naar de geverifieerde providerhost met geldig certificaat; certificaatcontrole wordt niet uitgeschakeld.

Validatie vóór uitrol: 101 lokale tests geslaagd. In de Node 24 NAS-container slagen 100 tests; de test die een lokale Git-installatie vereist is daar niet uitgevoerd. Browsercontrole met synthetische mail op 1440 en 390 px: import, synchroniseren en tekst lezen zonder horizontale overloop of JavaScript-fouten. Werkelijke IMAP-controle: tien accounts bereikbaar, 97 recente berichten met leesbare tekst; geen berichtstatus gewijzigd.

Voor mailuitrol is een consistente back-up gemaakt op de afzonderlijke back-upschijf: projectcontrol-20261111-201631.1zANdy.tar.gz. De eerdere frontenduitrol had een eigen back-up en rollbackimage. AI-rapporten vallen buiten deze mailrelease en zijn hiermee nog niet gerealiseerd.
