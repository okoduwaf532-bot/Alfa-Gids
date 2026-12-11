# AlfaGids — Technisch Ontwerp

**Status:** conceptontwerp voor de geplande eindversie
**Versie:** 1.0
**Datum:** 9 december 2026
**Taal:** Nederlands
**Doelgroep:** projectteam Software Development (MBO 4), opdrachtgever en beoordelaars
**Belangrijke bronbeperking:** het afzonderlijke AlfaGids Project Plan en het genoemde voorbeeldbestand `Technisch_Ontwerp.pdf` waren niet aanwezig in de workspace. Dit ontwerp volgt daarom de functionele eisen en de verplichte technische basis die volledig in de aangeleverde masterprompt zijn opgenomen. Eisen T1–T9 worden daarin genoemd, maar niet afzonderlijk uitgewerkt; de volledige dekking daarvan moet met het Project Plan worden gecontroleerd.

> **Ontwerpstatus:** dit document beschrijft hoe de geplande eindversie ontworpen kan worden. Het is geen bewijs dat deze architectuur of functionaliteit al is gebouwd, getest, goedgekeurd of in productie draait. Waar een projectbesluit ontbreekt, staat `[NOG TE BEVESTIGEN]`.

## Inhoud

1. [Architecturale drivers](#1-architecturale-drivers)
2. [Architectuurprincipes](#2-architectuurprincipes)
3. [Technologiekeuzes](#3-technologiekeuzes)
4. [Architecture Decision Records](#4-architecture-decision-records-adrs)
5. [Architectuurdiagrammen](#5-architectuurdiagrammen-c4-model)
6. [API-ontwerp](#6-api-ontwerp)
7. [Databaseontwerp](#7-databaseontwerp)
8. [Frontend en design system](#8-frontend-en-design-system)
9. [Beveiligingsontwerp](#9-beveiligingsontwerp)
10. [Privacy by design](#10-privacy-by-design)
11. [Ontwerp van live communicatie](#11-ontwerp-van-live-communicatie)
12. [Ontwerp van bestandsopslag](#12-ontwerp-van-bestandsopslag)
13. [Deployment en beheer](#13-deployment-en-beheer)
14. [Teststrategie](#14-teststrategie)
15. [Technische risico's en beperkingen](#15-technische-risicos-en-beperkingen)
16. [Openstaande technische keuzes](#16-openstaande-technische-keuzes)
17. [Huidige situatie en geplande eindversie](#17-huidige-situatie-en-geplande-eindversie)
18. [Eisen-traceerbaarheid en afronding](#18-eisen-traceerbaarheid-en-afronding)

---

## 1. Architecturale drivers

Architecturale drivers zijn eisen die grote invloed hebben op de structuur en technische keuzes van het systeem.

| Driver | Betekenis voor AlfaGids | Architectuurgevolg |
|---|---|---|
| Privacy en beveiliging | Het platform verwerkt profielen, privéberichten, sollicitaties, bestanden en mogelijk locatiegegevens. | Authenticatie, rol- en objectautorisatie moeten centraal in de Express-backend plaatsvinden. Gevoelige gegevens worden beperkt opgeslagen en niet standaard in API-antwoorden opgenomen. |
| Vier accountsoorten | Studenten, docenten/moderators, beheerders en bedrijven hebben verschillende bevoegdheden. | Rollen en accountstatus worden door de server gecontroleerd. Bedrijven en docenten hebben een expliciete goedkeuringsstatus. |
| Betrouwbare gegevens | Connecties, sollicitaties, berichten en registraties moeten onderling consistent blijven. | MySQL is de bron van waarheid. Foreign keys, unieke regels, transacties en migraties bewaken de integriteit. |
| Live communicatie | Privé- en groepsgesprekken vragen om snelle updates en toegangscontrole. | Socket.IO wordt aan dezelfde Express-server gekoppeld. De server authenticeert verbindingen en controleert deelnemers per actie. |
| Bestanden delen | Bestanden kunnen aan verschillende soorten inhoud worden gekoppeld. | Bestandsmetadata staat in MySQL; bytes staan in een private opslagprovider `[NOG TE BEVESTIGEN]`. Uploads en downloads lopen via rechtencontroles. |
| Verschillende apparaten | Gebruikers werken op desktop, tablet en mobiel. | Responsive React-interface, toetsenbordbediening en consistente laad-, fout- en lege toestanden. |
| Meertaligheid | Nederlands en Engels zijn nodig. | Eén centraal vertaalsysteem met taalvoorkeur per account en een fallbacktaal `[NOG TE BEVESTIGEN]`. |
| Onderhoudbaarheid | De applicatie bevat veel domeinen en verschillende rollen. | Backendmodules scheiden domeinlogica, routes, validatie en opslag. Herbruikbare frontendcomponenten voorkomen duplicatie. |
| Beheer en controleerbaarheid | Bedrijven, content en accounts moeten worden beoordeeld of gemodereerd. | Beheeracties krijgen autorisatiechecks en auditregels met actor, actie, doel en tijdstip. |
| Projectomvang en teamcapaciteit | De eindversie is groter dan de huidige prototype-app. | Bouw in controleerbare fases; begin met identiteiten, rollen, kernschema, API-contract en beveiligingsbasis. Exacte planning `[NOG TE BEVESTIGEN]`. |
| Externe afhankelijkheden | E-mail en objectopslag zijn nodig; andere leveranciers zijn niet gekozen. | Integraties worden achter adapters geplaatst. Providers en beschikbaarheid zijn configureerbaar en moeten nog worden gekozen. |

## 2. Architectuurprincipes

1. **De server beslist.** Elke actie controleert authenticatie, accountstatus, rol én toegang tot het specifieke object.
2. **De database is de bron van waarheid.** De browser is geen gezaghebbende opslag voor rollen, connecties, lidmaatschappen of rechten.
3. **Frontendbeveiliging is alleen UX.** Een verborgen knop vervangt nooit een backend-autorisatiecheck.
4. **Minimale gegevensuitwisseling.** Een API retourneert alleen velden die de aanvrager voor de gevraagde functie mag zien.
5. **Echte backendfunctionaliteit.** Productieflows gebruiken API en MySQL; demo-inhoud wordt niet stilzwijgend als echte data gepresenteerd.
6. **Duidelijke modulegrenzen.** Elke backendmodule bezit zijn validatie, rechtenregels en databasebewerkingen voor één domein.
7. **Veilige standaard.** Nieuwe profielen, uploads en gesprekken zijn niet ruimer zichtbaar dan noodzakelijk.
8. **Consistente contracten.** API- en Socket.IO-antwoorden volgen vaste vormen en foutcodes.
9. **Geheimen blijven buiten Git.** Omgevingsinstellingen en credentials komen uit environment variables of een nog te kiezen secrets-oplossing.
10. **Migraties zijn versiebeheerbaar.** Elke databasestructuurwijziging wordt als migratie of gecontroleerd SQL-bestand vastgelegd.
11. **Live events volgen persistente acties.** Een bericht wordt eerst geautoriseerd en duurzaam opgeslagen; daarna wordt een event verzonden.
12. **Onbekende afspraken blijven zichtbaar.** Onbevestigde domeinen, bewaartermijnen, providers en beleidsregels worden niet als feiten ingevuld.

## 3. Technologiekeuzes

De onderstaande basis komt uit de meegeleverde masterprompt. Versies, concrete libraries en leveranciers zijn niet gespecificeerd.

| Onderdeel | Technologie | Doel | Reden voor de keuze |
|---|---|---|---|
| Frontend | React.js met JavaScript | Interactieve webapplicatie | Expliciet aangewezen in de geplande technische basis; gebruik van TypeScript is uitgesloten. |
| Styling en componenten | Herbruikbare React-componenten; concrete CSS/design-tokenoplossing `[NOG TE BEVESTIGEN]` | Consistente en responsive interface | Hergebruik ondersteunt een uniforme ervaring voor alle routes en rollen. |
| Backend | Node.js en Express.js | REST API, validatie, rechten, businesslogica en integraties | Expliciet aangewezen; modulaire serverstructuur is vereist. |
| API | REST over HTTPS | Normale verzoeken voor lezen en wijzigen | Eenvoudig te documenteren, testen en gebruiken vanuit React. |
| Realtime | Socket.IO | Live berichten, typindicator, online-status en leesbevestigingen | Expliciet aangewezen voor functionaliteit die direct moet worden bijgewerkt. |
| Database | MySQL | Relationele, genormaliseerde opslag | Expliciet aangewezen; foreign keys, transacties en unieke constraints ondersteunen consistente gegevens. |
| Authenticatie | bcrypt en JWT | Wachtwoordhashing en API-authenticatie | Expliciet aangewezen. Tokenopslag, levensduur en verversingsbeleid moeten worden vastgesteld. |
| Validatie | Server-side schema-validatiebibliotheek `[NOG TE BEVESTIGEN]` | Verzoekdata veilig en consistent controleren | De server moet invoer valideren; de concrete bibliotheek is niet opgegeven. |
| HTTP-beveiliging | Helmet en rate-limitingmiddleware | Veilige headers en bescherming tegen misbruik | Expliciet aangewezen in de beveiligingseisen. |
| Bestandsopslag | Private objectopslag `[NOG TE BEVESTIGEN]` | Bestandbytes opslaan buiten MySQL | Het Project Plan kiest geen provider. |
| E-mail | E-maildienst `[NOG TE BEVESTIGEN]` | Verificatie- en wachtwoordherstellinks | De dienst, afzender en domeinconfiguratie moeten worden bevestigd. |
| Logging | Gestructureerde serverlogging; implementatie `[NOG TE BEVESTIGEN]` | Fouten, operationele gebeurtenissen en beheeracties volgen | Logging is vereist; retentie en logplatform zijn onbekend. |
| Versiebeheer | GitHub | Samenwerking, code-review en versiebeheer | Expliciet aangewezen. |
| Testen | Testframeworks `[NOG TE BEVESTIGEN]` | Unit-, API-, realtime- en browsertests | Testtypen zijn vereist; concrete tooling is niet opgegeven. |

Versies, package manager, moduleformaat (ESM/CommonJS), procesbeheer, hosting, domeinnaam en CI/CD-provider blijven `[NOG TE BEVESTIGEN]`.

## 4. Architecture Decision Records (ADRs)

De ADR's leggen de ontwerpkeuzes vast die al uit de opdracht volgen. Waar implementatiedetails ontbreken, is dat expliciet aangegeven.

### ADR-01 — React met JavaScript voor de frontend

- **Situatie:** de geplande applicatie heeft een rijke, responsive gebruikersinterface met meerdere accountrollen.
- **Keuze:** React.js, uitsluitend JavaScript; componenten worden per domein en herbruikbare interfacefunctie ingedeeld.
- **Andere mogelijkheden:** server-rendered templates of een ander frontendframework. Deze vervangen de expliciet opgegeven React-basis niet.
- **Gevolgen:** browsercode bevat geen autoritatieve rol- of privacybeslissingen. De bundel- en buildtooling is `[NOG TE BEVESTIGEN]`.

### ADR-02 — Node.js en Express als modulaire backend

- **Situatie:** de applicatie heeft een centrale plek nodig voor REST, rechten, validatie en foutafhandeling.
- **Keuze:** één Express-backend met domeinmodules en gedeelde middleware.
- **Andere mogelijkheden:** Next.js server actions of losse services. Die passen niet bij de opgegeven React/Express REST-basis.
- **Gevolgen:** frontend en API kunnen apart worden gebouwd en getest; deploymenttopologie en schaalstrategie zijn `[NOG TE BEVESTIGEN]`.

### ADR-03 — REST voor verzoek/antwoordverkeer

- **Situatie:** profielen, feed, vacatures, communities en beheerfuncties bestaan vooral uit normale verzoeken.
- **Keuze:** versieerbare REST API onder `/api/v1`.
- **Andere mogelijkheden:** GraphQL of directe databaseverbinding vanuit de browser. De database blijft uitsluitend server-side en REST volgt de opdracht.
- **Gevolgen:** verzoek- en antwoordstructuren moeten gedocumenteerd zijn; paginering, sortering en compatibiliteitsbeleid worden hieronder voorgesteld.

### ADR-04 — Socket.IO voor live functionaliteit

- **Situatie:** berichten en statusupdates moeten zonder handmatig verversen verschijnen.
- **Keuze:** Socket.IO gekoppeld aan Express.
- **Andere mogelijkheden:** alleen periodiek pollen of een externe realtime-dienst. Geen van beide vervangt de opgegeven Socket.IO-richting.
- **Gevolgen:** socketverbindingen gebruiken dezelfde authenticatie- en toegangsregels als de REST API. Multi-instance schaalbaarheid, adapter en broker zijn `[NOG TE BEVESTIGEN]`.

### ADR-05 — MySQL als relationele bron van waarheid

- **Situatie:** het systeem kent relaties tussen gebruikers, rollen, berichten, communities, vacatures en meldingen.
- **Keuze:** genormaliseerde MySQL-tabellen met primary keys, foreign keys, unieke constraints, indexen en migraties.
- **Andere mogelijkheden:** MongoDB/Firestore uit de huidige app. Deze horen niet bij de geplande eindarchitectuur.
- **Gevolgen:** schemawijzigingen vragen migraties; transacties worden gebruikt bij samenhangende wijzigingen.

### ADR-06 — bcrypt voor wachtwoorden

- **Situatie:** gebruikers loggen in met een wachtwoord.
- **Keuze:** wachtwoorden worden gehasht met bcrypt; alleen de hash en noodzakelijke accountmetadata worden opgeslagen.
- **Andere mogelijkheden:** plaintext-opslag is nooit toegestaan; een andere hashmethode wijkt af van de opgegeven keuze en vereist expliciete bevestiging.
- **Gevolgen:** work factor en upgradebeleid zijn `[NOG TE BEVESTIGEN]`; wachtwoorden worden nooit gelogd of teruggegeven.

### ADR-07 — JWT voor API-authenticatie

- **Situatie:** REST- en realtimeverzoeken moeten aan een ingelogde gebruiker gekoppeld zijn.
- **Keuze:** backend geeft JWT's uit en verifieert handtekening, vervaltijd, issuer/audience en accountstatus.
- **Andere mogelijkheden:** sessieserver of third-party identity provider. Geen vervanging zonder projectbesluit.
- **Gevolgen:** transport en opslag van access/refresh tokens, expiratie, rotatie en intrekking zijn `[NOG TE BEVESTIGEN]`. Voorkeursvoorstel: korte access-tokenlevensduur en refresh-tokenrotatie, met tokens in beveiligde HttpOnly-cookies als dit met de frontenddeployment en CSRF-bescherming verenigbaar is.

### ADR-08 — Server-side RBAC en objectautorisatie

- **Situatie:** vier accountsoorten hebben verschillende bevoegdheden; gesprekstoegang is lidmaatschapsgebonden.
- **Keuze:** middleware controleert account, rol, status en resource-toegang; domeinservices controleren eigenaarschap en context.
- **Andere mogelijkheden:** alleen frontendknoppen verbergen is onvoldoende en wordt afgewezen.
- **Gevolgen:** permissies en uitzonderingen moeten in tests worden vastgelegd. Fijnmazig permissiemodel buiten de vier rollen is `[NOG TE BEVESTIGEN]`.

### ADR-09 — Provider-onafhankelijke bestandsopslag

- **Situatie:** media en documenten moeten beschikbaar zijn vanuit posts, berichten en discussies.
- **Keuze:** opslagadapter voor private objectopslag, met metadata en eigenaar/verwijzingen in MySQL.
- **Andere mogelijkheden:** MySQL BLOB-opslag is niet de voorkeursrichting voor algemene bestanden; gekozen opslagprovider ontbreekt.
- **Gevolgen:** provider, regio, encryptie, retentie, downloadmethode en kosten zijn `[NOG TE BEVESTIGEN]`.

### ADR-10 — Logging en audittrail scheiden

- **Situatie:** operationele fouten en gevoelige beheeracties hebben verschillende doelen en retentie.
- **Keuze:** technische logs voor diagnose en MySQL-auditregels voor belangrijke beheer-/moderatieacties.
- **Andere mogelijkheden:** alleen console-uitvoer is onvoldoende voor beheer en onderzoek.
- **Gevolgen:** logprovider, bewaartermijn, toegang en eventuele export zijn `[NOG TE BEVESTIGEN]`; geheimen en berichtinhoud worden niet onnodig gelogd.

### ADR-11 — Verificatie en goedkeuring zijn afzonderlijke accountstatussen

- **Situatie:** een student moet zijn e-mailadres verifiëren; een bedrijf moet bovendien door een beheerder worden goedgekeurd; docenten worden beheerd door een beheerder.
- **Keuze:** accountstatus en verificatiestatus worden afzonderlijk opgeslagen.
- **Andere mogelijkheden:** alle accounts automatisch actief maken is in strijd met de opgegeven eisen.
- **Gevolgen:** statusovergangen en notificaties worden expliciet getest; exact domein en bewijs voor bedrijfs-/docentstatus `[NOG TE BEVESTIGEN]`.

## 5. Architectuurdiagrammen (C4-model)

De diagrammen geven de **geplande** architectuur weer. E-mail- en objectopslagproviders zijn nog niet gekozen. De browser praat alleen met de API en Socket.IO; hij krijgt geen directe databaseverbinding.

### 5.1 Systeemcontextdiagram

```text
 [Student]       [Docent / Moderator]     [Beheerder]       [Bedrijf]
      \                    |                   |                 /
       \                   |                   |                /
        +------------------+-------------------+---------------+
                                   |
                                   v
                    +---------------------------+
                    | AlfaGids-platform         |
                    | studentennetwerk en       |
                    | samenwerkingsapp          |
                    +---------------------------+
                       |          |          |
        REST / HTTPS   |          | live     | e-mailverificatie,
                       |          | Socket.IO| wachtwoordherstel
                       v          v          v
                 [Webbrowser] [Socket.IO] [E-maildienst]
                                   |
                                   +------ [Private bestandsopslag]
                                            provider [NOG TE BEVESTIGEN]
```

### 5.2 Containerdiagram

```text
+----------------------------+       HTTPS / REST        +------------------------------+
| React-webclient            | <-----------------------> | Node.js + Express API        |
| JavaScript, responsive UI  |                           | auth, validatie, rechten,    |
| routes per rol             | <====== Socket.IO ======> | domeinservices, logging      |
+----------------------------+                           +---------------+--------------+
                                                                         |
                                                        SQL via driver   |
                                                                         v
                                                            +----------------------+
                                                            | MySQL                |
                                                            | relationele data,    |
                                                            | migraties, transacties|
                                                            +----------------------+
                                                                         |
                           signed/proxied upload/download                |
                        +---------------------------------+               |
                        v                                 v               |
               +------------------+            +------------------+       |
               | E-mailprovider   |            | Objectopslag     |       |
               | [NOG TE BEVESTIGEN]           | [NOG TE BEVESTIGEN]      |
               +------------------+            +------------------+       |
                                                        metadata ---------+
```

### 5.3 Componentdiagram backend

```text
Express application
|
+-- Middleware
|   +-- request-id / logging
|   +-- JWT authentication
|   +-- active/suspended account check
|   +-- role and permission checks
|   +-- request validation / rate limiting
|
+-- API routers
|   +-- auth       +-- profiles/privacy   +-- connections
|   +-- feed       +-- communities        +-- conversations/messages
|   +-- jobs       +-- events              +-- notifications/announcements
|   +-- files      +-- search              +-- admin/moderation
|
+-- Domain services (business rules and object authorization)
|
+-- Repositories (parameterized MySQL queries / transactions)
|
+-- Adapters: email provider, private object storage, Socket.IO
|
+-- MySQL
```

### 5.4 Realtime authorization flow

```text
Browser --JWT handshake--> Socket.IO middleware --verify token/status--> user identity
Browser --join conversation--> conversation service --check participant in MySQL
                                                               |
                                                      allowed room membership
                                                               |
Browser --send message--> validate + authorize + save in MySQL --> emit to room
```

Een eventnaam is geen autorisatiebewijs. Bij iedere join, send, read, typing en group-membershipactie wordt opnieuw gecontroleerd of de gebruiker toegang heeft.

## 6. API-ontwerp

### 6.1 Algemene afspraken

- Basis-URL: `/api/v1`; HTTPS is vereist buiten lokale ontwikkeling.
- JSON request- en responsebody's, behalve streaming van bestanden.
- REST-verzoeken sturen de JWT mee via de nog vast te stellen veilige transportmethode. De voorkeur voor HttpOnly-cookie vereist CSRF-bescherming; `Authorization: Bearer` vereist veilige opslag aan de clientzijde.
- De backend bepaalt gebruiker, rol en accountstatus uit de geverifieerde token en actuele serverdata. Vertrouw geen `userId`, rol of `companyId` uit de browser zonder autorisatiecontrole.
- Collecties gebruiken cursorpaginering met `limit` en `cursor`. Maximale limiet `[NOG TE BEVESTIGEN]`.
- Mutaties retourneren de representatie van de gewijzigde resource of een expliciet resultaat; gevoelige velden zoals wachtwoordhashes worden nooit teruggegeven.
- Datums zijn ISO 8601 UTC. Tijdzoneweergave is een frontendkeuze.

**Succesantwoord**

```json
{
  "data": {
    "id": "resource-id",
    "status": "active"
  },
  "meta": {
    "requestId": "request-id"
  }
}
```

**Foutantwoord**

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Controleer de ingevoerde gegevens.",
    "details": [
      { "field": "email", "code": "INVALID_FORMAT" }
    ]
  },
  "meta": {
    "requestId": "request-id"
  }
}
```

Validatiedetails bevatten geen stacktrace, SQL, tokens, geheimen of andere gebruikersgegevens.

### 6.2 Authenticatie en account

| Methode | Endpoint | Toegang | Belangrijke invoer | Succesantwoord | Relevante statuscodes |
|---|---|---|---|---|---|
| POST | `/auth/register/student` | Publiek | naam, Alfa-college e-mail, wachtwoord, taal | account aangemaakt als onbevestigd; verificatie verzonden | 201, 400, 409, 429 |
| POST | `/auth/register/company` | Publiek | bedrijfsgegevens, contactpersoon, e-mail, wachtwoord | bedrijf/account `pending` | 201, 400, 409, 429 |
| POST | `/auth/login` | Publiek | e-mail, wachtwoord | JWT-sessie of tokens volgens bevestigd transport | 200, 400, 401, 403, 429 |
| POST | `/auth/logout` | Ingelogd | refresh-token/cookie indien van toepassing | sessie ingetrokken | 204, 401 |
| POST | `/auth/refresh` | Geldige refresh-sessie | refresh-token/cookie | geroteerde sessie/tokens | 200, 401, 403 |
| POST | `/auth/verify-email` | Token uit e-mail | verificatietoken | e-mail als bevestigd | 200, 400, 410 |
| POST | `/auth/password/forgot` | Publiek | e-mail | generieke bevestiging zonder accountlek | 202, 429 |
| POST | `/auth/password/reset` | Publiek met reset-token | token, nieuw wachtwoord | wachtwoord gewijzigd; oude sessies ongeldig volgens beleid | 200, 400, 410 |
| GET | `/users/me` | Ingelogd | — | eigen profiel en toegestane accountstatus | 200, 401, 403 |
| PATCH | `/users/me` | Ingelogd | toegestane profielvelden | bijgewerkt profiel | 200, 400, 401, 403 |
| DELETE | `/users/me` | Ingelogd, herauthenticatiebeleid `[NOG TE BEVESTIGEN]` | bevestiging indien vereist | verwijdering gestart/voltooid volgens bewaarbeleid | 202, 400, 401, 403 |

Registratie accepteert geen zelfgekozen docent- of beheerderrol. Docentaccounts worden door een beheerder gemaakt of goedgekeurd. Bedrijven blijven in afwachting tot een beheerder ze goedkeurt.

### 6.3 Profielen, privacy en connecties

| Methode | Endpoint | Toegang | Belangrijke invoer | Succesantwoord | Relevante statuscodes |
|---|---|---|---|---|---|
| GET | `/users` | Ingelogd | `q`, filters, `cursor`, `limit` | alleen vindbare profielsamenvattingen | 200, 400, 401 |
| GET | `/users/{userId}` | Ingelogd | `userId` | profiel volgens zichtbaarheid en blokstatus | 200, 401, 403, 404 |
| PATCH | `/users/me/privacy` | Eigenaar | profielzichtbaarheid en zoekinstellingen | opgeslagen privacyinstellingen | 200, 400, 401 |
| GET | `/users/{userId}/connections` | Ingelogd; profielregels gelden | paginering | toegestane connection summaries | 200, 401, 403, 404 |
| POST | `/connections/requests` | Ingelogd | `recipientUserId` | verzoek `pending` | 201, 400, 401, 403, 404, 409 |
| GET | `/connections/requests` | Ingelogd | `direction`, cursor | eigen inkomende/uitgaande verzoeken | 200, 401 |
| POST | `/connections/requests/{requestId}/accept` | Ontvanger | — | verzoek geaccepteerd | 200, 401, 403, 404, 409 |
| POST | `/connections/requests/{requestId}/reject` | Ontvanger | — | verzoek afgewezen | 200, 401, 403, 404 |
| DELETE | `/connections/requests/{requestId}` | Aanvrager | — | verzoek geannuleerd | 204, 401, 403, 404 |
| DELETE | `/connections/{userId}` | Een van de connecties volgens beleid | — | connectie verwijderd | 204, 401, 403, 404 |
| POST | `/users/{userId}/blocks` | Ingelogd | — | blokkade ingesteld | 201, 401, 404, 409 |
| DELETE | `/users/{userId}/blocks` | Eigenaar blokkadelijst | — | blokkade opgeheven | 204, 401, 404 |

Zoeken, connectielijsten en profielverzoeken moeten dezelfde privacy- en blokregels toepassen als het ophalen van een profiel.

### 6.4 Feed, reacties en moderatieverzoeken

| Methode | Endpoint | Toegang | Belangrijke invoer | Succesantwoord | Relevante statuscodes |
|---|---|---|---|---|---|
| GET | `/feed` | Ingelogd | `cursor`, `limit`, `communityId`, filters | zichtbare posts in vaste pagina | 200, 400, 401 |
| POST | `/posts` | Ingelogd | tekst, type, community, attachment IDs | aangemaakte post | 201, 400, 401, 403 |
| GET | `/posts/{postId}` | Ingelogd volgens privacy | — | zichtbare post | 200, 401, 403, 404 |
| PATCH | `/posts/{postId}` | Eigenaar of bevoegde moderator | toegestane velden | bijgewerkte post | 200, 400, 401, 403, 404 |
| DELETE | `/posts/{postId}` | Eigenaar of bevoegde moderator | reden bij moderatie `[NOG TE BEVESTIGEN]` | verwijdering/beperking geregistreerd | 204, 401, 403, 404 |
| POST | `/posts/{postId}/reactions` | Ingelogd | reactietype | reactie toegevoegd/geüpdatet | 201, 400, 401, 404 |
| DELETE | `/posts/{postId}/reactions/me` | Eigenaar | — | reactie verwijderd | 204, 401, 404 |
| POST | `/posts/{postId}/comments` | Ingelogd | tekst, optioneel `parentCommentId` | comment/antwoord | 201, 400, 401, 403 |
| PATCH | `/comments/{commentId}` | Eigenaar of bevoegde moderator | tekst | comment bijgewerkt | 200, 400, 401, 403, 404 |
| DELETE | `/comments/{commentId}` | Eigenaar of bevoegde moderator | — | comment verwijderd/beperkt | 204, 401, 403, 404 |
| PUT | `/posts/{postId}/favorite` | Ingelogd | — | favoriet opgeslagen | 200, 401, 404 |
| DELETE | `/posts/{postId}/favorite` | Eigenaar | — | favoriet verwijderd | 204, 401, 404 |
| POST | `/reports` | Ingelogd | targettype, target-ID, reden | melding in beoordeling | 201, 400, 401, 409 |

### 6.5 Communities en discussies

| Methode | Endpoint | Toegang | Belangrijke invoer | Succesantwoord | Relevante statuscodes |
|---|---|---|---|---|---|
| GET | `/communities` | Ingelogd | `q`, onderwerp, cursor | zichtbare communities | 200, 400, 401 |
| POST | `/communities` | Ingelogd, communitybeleid `[NOG TE BEVESTIGEN]` | naam, beschrijving, onderwerp | community | 201, 400, 401, 409 |
| GET | `/communities/{communityId}` | Ingelogd | — | community en toegestane details | 200, 401, 403, 404 |
| POST | `/communities/{communityId}/members` | Ingelogd | — | lidmaatschap aangemaakt | 201, 401, 403, 404, 409 |
| DELETE | `/communities/{communityId}/members/me` | Lid | — | lidmaatschap beëindigd | 204, 401, 403, 404 |
| GET | `/communities/{communityId}/discussions` | Lid of zichtbare community | cursor | discussies | 200, 401, 403, 404 |
| POST | `/communities/{communityId}/discussions` | Lid met postrecht | titel, tekst, type, attachment IDs | discussie | 201, 400, 401, 403 |
| POST | `/discussions/{discussionId}/replies` | Toegestane deelnemer | tekst, optioneel parent-ID | antwoord | 201, 400, 401, 403, 404 |

### 6.6 Gesprekken en berichten

| Methode | Endpoint | Toegang | Belangrijke invoer | Succesantwoord | Relevante statuscodes |
|---|---|---|---|---|---|
| GET | `/conversations` | Ingelogd, alleen eigen deelname | cursor | eigen gesprekken en ongelezen aantallen | 200, 401 |
| POST | `/conversations` | Ingelogd | participant IDs, type, eerste bericht optioneel | gesprek of gesprekverzoek | 201, 400, 401, 403, 409 |
| GET | `/conversations/{conversationId}/messages` | Actieve deelnemer | cursor, limit | berichtgeschiedenis, toegestane bijlagen | 200, 401, 403, 404 |
| POST | `/conversations/{conversationId}/messages` | Actieve deelnemer | tekst, attachment IDs | opgeslagen bericht | 201, 400, 401, 403, 404 |
| POST | `/conversations/{conversationId}/read` | Actieve deelnemer | laatste gelezen bericht-ID | leespositie bijgewerkt | 200, 401, 403, 404 |
| PATCH | `/conversations/{conversationId}` | Groepsbeheerder | groepsnaam of deelnemersactie | groep bijgewerkt | 200, 400, 401, 403, 404 |
| DELETE | `/messages/{messageId}` | Eigenaar of bevoegde moderator | — | verwijderd/soft-deleted volgens beleid | 204, 401, 403, 404 |

Een gesprek-ID alleen geeft nooit toegang. De backend controleert deelname op elk HTTP-verzoek en elke Socket.IO-actie.

### 6.7 Vacatures, sollicitaties, evenementen en mededelingen

| Methode | Endpoint | Toegang | Belangrijke invoer | Succesantwoord | Relevante statuscodes |
|---|---|---|---|---|---|
| GET | `/jobs` | Ingelogd | filters: opleiding, locatie, bedrijf, werksoort, cursor | zichtbare open vacatures | 200, 400, 401 |
| POST | `/jobs` | Goedgekeurd bedrijf, docent of beheerder met plaatsrecht | titel, tekst, vaardigheden, locatie, deadline, duur | vacature | 201, 400, 401, 403 |
| PATCH | `/jobs/{jobId}` | Eigen bedrijf of bevoegde staff | bewerkvelden/status | vacature bijgewerkt | 200, 400, 401, 403, 404 |
| POST | `/jobs/{jobId}/applications` | Student | motivatie/contactvelden volgens plan | sollicitatie/interesse | 201, 400, 401, 403, 404, 409 |
| GET | `/companies/{companyId}` | Ingelogd volgens privacy | — | goedgekeurd bedrijfsprofiel | 200, 401, 403, 404 |
| GET | `/events` | Ingelogd | datum, type, cursor | komende events | 200, 400, 401 |
| POST | `/events` | Docent of beheerder met eventrecht | titel, omschrijving, tijd, locatie | event | 201, 400, 401, 403 |
| POST | `/events/{eventId}/registrations` | Ingelogd | status/interesse | registratie | 201, 401, 404, 409 |
| GET | `/announcements` | Ingelogd | cursor, doelgroep | officiële mededelingen | 200, 401 |
| POST | `/announcements` | Docent of beheerder met publicatierecht | titel, tekst, doelgroep, prioriteit | mededeling | 201, 400, 401, 403 |
| PATCH | `/announcements/{announcementId}` | Auteur met recht of beheerder | toegestane velden | bijgewerkt | 200, 400, 401, 403, 404 |

### 6.8 Meldingen, bestanden, zoeken en beheer

| Methode | Endpoint | Toegang | Belangrijke invoer | Succesantwoord | Relevante statuscodes |
|---|---|---|---|---|---|
| GET | `/notifications` | Eigenaar | cursor, unread filter | eigen meldingen | 200, 401 |
| PATCH | `/notifications/{notificationId}/read` | Eigenaar | — | gelezen | 200, 401, 403, 404 |
| POST | `/notifications/read-all` | Eigenaar | — | aantal bijgewerkt | 200, 401 |
| GET/PATCH | `/notifications/preferences` | Eigenaar | categorievoorkeuren | voorkeuren | 200, 400, 401 |
| POST | `/files` | Ingelogd met uploadrecht | multipart file, doeltype en doel-ID | metadata en private file-ID | 201, 400, 401, 403, 413 |
| GET | `/files/{fileId}/download` | Geautoriseerde resourcegebruiker | — | gecontroleerde download/redirect | 200, 302, 401, 403, 404 |
| DELETE | `/files/{fileId}` | Eigenaar of bevoegde moderator | — | verwijderd/soft-deleted | 204, 401, 403, 404 |
| GET | `/search` | Ingelogd | query, types, filters, cursor | privacy-gefilterde resultaten per type | 200, 400, 401 |
| GET | `/admin/dashboard` | Beheerder | periodefilters | geaggregeerde statistieken | 200, 401, 403 |
| GET | `/admin/companies` | Beheerder | status, cursor | bedrijfsaanvragen | 200, 401, 403 |
| POST | `/admin/companies/{companyId}/decision` | Beheerder | approve/reject, reden | statuswijziging en auditactie | 200, 400, 401, 403, 404 |
| POST | `/admin/teachers` | Beheerder | accountgegevens volgens uitnodigingsflow | docentaccount aangemaakt/uitgenodigd | 201, 400, 401, 403, 409 |
| PATCH | `/admin/users/{userId}/status` | Beheerder | active/suspended, reden | status gewijzigd en auditactie | 200, 400, 401, 403, 404 |
| GET | `/moderation/reports` | Docent/moderator met recht; beheerder | status, cursor | gemelde inhoud | 200, 401, 403 |
| POST | `/moderation/reports/{reportId}/decision` | Bevoegde moderator/beheerder | actie, reden | moderatieactie gelogd | 200, 400, 401, 403, 404 |

`GET/PATCH` hierboven staat voor afzonderlijke HTTP-methoden op dezelfde resource. Beheerdersroutes verifiëren altijd de beheerderrol op de server.

### 6.9 Belangrijke JSON-voorbeelden

**Studentregistratie** — de exacte Alfa-college domeinnaam moet worden aangeleverd; de backend staat alleen het bevestigde domein toe.

```json
{
  "name": "Voorbeeldstudent",
  "email": "student@example.invalid",
  "password": "voorbeeld-wachtwoord-dat-niet-echt-is",
  "preferredLanguage": "nl"
}
```

Dit is alleen een schema-voorbeeld met een ongeldig placeholderdomein; het is geen account of inloggegeven.

**Post maken**

```json
{
  "type": "question",
  "text": "Hoe kan ik dit concept toepassen op mijn project?",
  "communityId": "community-id",
  "attachmentIds": []
}
```

**Privébericht**

```json
{
  "text": "Zullen we dit samen bespreken?",
  "attachmentIds": []
}
```

De route- en resourceautorisatie bepaalt of de afzender lid is van het gesprek. De client mag geen afzender-ID instellen.

**Standaard respons bij een validatiefout**

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Controleer de ingevoerde gegevens.",
    "details": [{ "field": "text", "code": "REQUIRED" }]
  },
  "meta": { "requestId": "request-id" }
}
```

## 7. Databaseontwerp

### 7.1 Datamodelregels

- Elke tabel heeft een primary key; voorstel is een numerieke `BIGINT`-sleutel of UUID, definitieve keuze `[NOG TE BEVESTIGEN]`.
- Alle relationele verwijzingen gebruiken foreign keys.
- E-mailadressen zijn genormaliseerd voor vergelijken; exacte case- en collationregels `[NOG TE BEVESTIGEN]`.
- Wachtwoordhashes staan alleen in `users.password_hash`; plaintext wachtwoorden worden nooit opgeslagen.
- Rollen zijn genormaliseerd in `roles`; accountstatus staat apart van rol.
- Tijdstippen worden in UTC opgeslagen als `DATETIME(3)` of een projectbreed equivalent `[NOG TE BEVESTIGEN]`.
- Tabelnamen in dit ontwerp zijn snake_case en enkelvoudige domeinnamen.
- Verwijderen gebruikt cascade alleen voor echte afhankelijke records. Auditgegevens worden niet stilzwijgend gecascadeerd; retentie en anonimisering moeten worden bevestigd.
- Schemawijzigingen lopen via genummerde migraties in Git. Migraties worden apart toegepast op ontwikkeling, test en productie.
- Alle databasequery's zijn geparametriseerd. Dynamische sorteer-/filterkolommen worden uit een allowlist gekozen.

### 7.2 Tabellen en relaties

| Tabel | Belangrijkste velden | Relaties en regels |
|---|---|---|
| `roles` | `id`, `code`, `name` | Unieke `code`: student, teacher_moderator, admin, company. |
| `users` | `id`, `role_id`, `email`, `password_hash`, `status`, `email_verified_at`, `preferred_language`, `created_at`, `updated_at` | FK naar `roles`; uniek genormaliseerd e-mailadres; accountstatus is niet hetzelfde als verificatie. |
| `student_profiles` | `user_id`, naam, bio, opleiding, klas, studiejaar, profielfoto, omslagfoto, zichtbaarheid | 1:1 FK naar `users`; profielvelden kunnen privacyregels hebben. |
| `teacher_profiles` | `user_id`, naam/organisatiegegevens volgens beleid | 1:1; alleen aangemaakt/actief na beheerderflow. |
| `companies` | `id`, `owner_user_id`, naam, beschrijving, website, status, timestamps | FK naar bedrijfsaccount; status `pending/approved/rejected`. |
| `company_reviews` | `id`, `company_id`, `admin_user_id`, beslissing, reden, `created_at` | Auditbare goedkeuringshistorie; nooit vervangen door alleen de huidige status. |
| `profile_projects` | `id`, `user_id`, titel, omschrijving, URL, volgorde | 1:N met studentprofiel. |
| `skills` / `user_skills` | skillcatalogus en koppelrecords | N:M; unieke combinatie gebruiker/skill. |
| `profile_links` | `id`, `user_id`, label, URL, type | 1:N; URL-protocol wordt gevalideerd. |
| `connections` | `id`, `user_low_id`, `user_high_id`, `requested_by_user_id`, `status`, timestamps | Eén canonieke gebruikerscombinatie voorkomt dubbele/verkeerd gerichte relaties; unieke pair. |
| `blocks` | `blocker_user_id`, `blocked_user_id`, `created_at` | Unieke gerichte combinatie; zelfblokkade verboden. |
| `posts` | `id`, `author_user_id`, `community_id?`, type, tekst, status, timestamps | Feedinhoud; eigenaar en zichtbaarheid worden gecontroleerd. |
| `post_attachments` | `post_id`, `file_id`, volgorde | Koppelt goedgekeurde bestanden aan posts. |
| `post_reactions` | `post_id`, `user_id`, type, `created_at` | Unieke gebruiker/post/type volgens gekozen reactiebeleid. |
| `post_comments` | `id`, `post_id`, `author_user_id`, `parent_comment_id?`, tekst, status | Replies kunnen naar oudercomment verwijzen; FK-regels beschermen verwijzingen. |
| `post_favorites` | `user_id`, `post_id`, `created_at` | Unieke combinatie. |
| `content_reports` | `id`, melder, targettype/ID, reden, status, timestamps | Het polymorfe doel wordt aanvullend in servicelogica gecontroleerd; alternatief aparte reporttabellen `[NOG TE BEVESTIGEN]`. |
| `communities` | `id`, naam, slug, omschrijving, onderwerp, status, creator, timestamps | Unieke slug; creator en moderatiebeleid. |
| `community_memberships` | `community_id`, `user_id`, rol/status, `joined_at` | Unieke community/gebruiker; membershipstatus expliciet. |
| `discussions` | `id`, `community_id`, auteur, titel, tekst, type, status, timestamps | Communitydiscussiestart. |
| `discussion_replies` | `id`, `discussion_id`, auteur, `parent_reply_id?`, tekst, status | Threaded antwoorden; diepte/limiet `[NOG TE BEVESTIGEN]`. |
| `conversations` | `id`, type, naam, creator, status, timestamps | `direct` of `group`; groepsbeheerregels gelden per status. |
| `conversation_participants` | `conversation_id`, `user_id`, rol, status, joined/left timestamps, last_read_message_id | Unieke actieve deelname; historische deelname kan behouden blijven. |
| `conversation_requests` | `id`, conversation_id, requester, recipient, status, timestamps | Verzoeken om een gesprek te starten; voorkomt ongewenste directe inbox-toegang. |
| `messages` | `id`, conversation_id, sender_user_id, tekst, status, created_at, edited_at | FK's naar gesprek en afzender; afzender moet deelnemer zijn op schrijftijd. |
| `message_attachments` | `message_id`, `file_id` | Koppeling met bestandmetadata. |
| `jobs` | `id`, company_id?, author_user_id, type, titel, tekst, opleiding, locatie, skills, deadline, duur, status | Alleen goedgekeurd bedrijf of bevoegde docent/beheerder mag publiceren. |
| `saved_jobs` | `user_id`, `job_id`, `created_at` | Unieke combinatie. |
| `job_applications` | `id`, `job_id`, `student_user_id`, status, motivatie, timestamps | Unieke sollicitatie per student/vacature, tenzij plan anders bepaalt. |
| `events` | `id`, author_user_id, titel, tekst, start/end, locatie, status, timestamps | Docent/beheerder met eventrecht kan beheren. |
| `event_registrations` | `event_id`, `user_id`, status, timestamps | Unieke event/gebruiker. |
| `announcements` | `id`, author_user_id, titel, tekst, doelgroep, prioriteit, status, published_at | Alleen staff met publicatierecht; officiële vorm is apart van gewone posts. |
| `notifications` | `id`, recipient_user_id, type, actor_user_id?, resource type/ID, read_at, created_at | Eigenaar is recipient; inhoud bevat geen overmatige privédata. |
| `notification_preferences` | `user_id`, categorie, kanaal, enabled | Unieke gebruiker/categorie/kanaal; categorieën volgen de featurematrix. |
| `files` | `id`, owner_user_id, storage_key, original_name, detected_mime, byte_size, checksum, scan_status, status, created_at | Geen publieke storage key; download vereist autorisatie. |
| `moderation_actions` | `id`, moderator_user_id, targettype/ID, action, reason, created_at | Voor moderatiebesluiten en accountbeperkingen. |
| `audit_logs` | `id`, actor_user_id, action, targettype/ID, request_id, metadata, created_at | Append-only applicatiebeleid; geen wachtwoorden/tokens of onnodige berichtinhoud. |
| `email_verification_tokens` | `id`, user_id, token_hash, expires_at, used_at | Alleen hash van token; single-use en beperkte geldigheid. |
| `password_reset_tokens` | `id`, user_id, token_hash, expires_at, used_at | Alleen hash; single-use; aanvraagantwoord lekt niet of account bestaat. |
| `refresh_tokens` | `id`, user_id, token_hash, expires_at, revoked_at, created_at | Hash van refresh-token; rotatie en intrekking. Alleen toepassen als refresh flow wordt gekozen. |

### 7.3 Belangrijke relaties (ER-overzicht)

```text
roles 1---N users
users 1---1 student_profiles
users 1---1 teacher_profiles
users 1---0..1 companies; companies 1---N company_reviews
users N---N users via connections; users 1---N blocks
users 1---N posts; posts 1---N post_comments; comments 1---N replies
users N---N posts via post_reactions and post_favorites
communities N---N users via community_memberships
communities 1---N discussions; discussions 1---N discussion_replies
conversations 1---N conversation_participants
conversations 1---N messages; messages 1---N message_attachments
companies 1---N jobs; jobs 1---N job_applications
events N---N users via event_registrations
users 1---N notifications; users 1---N files
users 1---N moderation_actions; users 1---N audit_logs
```

### 7.4 Indexen en constraints

Minimaal te ontwerpen indexen:

- `users`: uniek op genormaliseerd e-mailadres; index op `(role_id, status)`; index op `created_at`.
- `connections`: unieke canonieke `(user_low_id, user_high_id)`; index op `(user_high_id, status)` en `(user_low_id, status)`.
- `blocks`: unieke `(blocker_user_id, blocked_user_id)` en index op `blocked_user_id`.
- `posts`: `(status, created_at, id)`, `(author_user_id, created_at, id)`, en `(community_id, created_at, id)`.
- `post_comments`: `(post_id, created_at, id)` en `parent_comment_id`.
- `community_memberships`: unieke `(community_id, user_id)` en `(user_id, status)`.
- `messages`: `(conversation_id, created_at, id)`; `conversation_participants` uniek op gesprek/gebruiker.
- `jobs`: `(status, deadline)`, plus indexen voor goedgekeurde filters; exacte full-textstrategie `[NOG TE BEVESTIGEN]`.
- `notifications`: `(recipient_user_id, read_at, created_at)`.
- `files`: unieke `storage_key`, `(owner_user_id, created_at)`, `scan_status`.
- `audit_logs`: `(created_at)`, `(actor_user_id, created_at)`, `(target_type, target_id)`.

Indexen worden op echte querypatronen afgestemd en met representatieve testdata gemeten. Een index wordt niet alleen op basis van deze lijst blind in productie toegevoegd.

### 7.5 Voorbeeld-SQL

De volgende MySQL DDL is een ontwerpvoorbeeld. De exacte ID-strategie, charset/collation en databaseversie moeten nog worden bevestigd. Migraties moeten ieder statement versiebeheerbaar toepassen.

```sql
CREATE TABLE roles (
  id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(40) NOT NULL,
  name VARCHAR(80) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_code (code)
) ENGINE=InnoDB;

CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  role_id SMALLINT UNSIGNED NOT NULL,
  email VARCHAR(254) NOT NULL,
  email_normalized VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  status ENUM('pending_verification','pending_approval','active','suspended','rejected','deletion_pending')
    NOT NULL DEFAULT 'pending_verification',
  email_verified_at DATETIME(3) NULL,
  preferred_language CHAR(2) NOT NULL DEFAULT 'nl',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email_normalized (email_normalized),
  KEY ix_users_role_status (role_id, status),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
    ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE student_profiles (
  user_id BIGINT UNSIGNED NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  biography TEXT NULL,
  education VARCHAR(160) NULL,
  class_name VARCHAR(80) NULL,
  study_year SMALLINT UNSIGNED NULL,
  profile_visibility ENUM('all_members','connections_only','hidden')
    NOT NULL DEFAULT 'all_members',
  avatar_file_id BIGINT UNSIGNED NULL,
  cover_file_id BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id),
  CONSTRAINT fk_student_profile_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE connections (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_low_id BIGINT UNSIGNED NOT NULL,
  user_high_id BIGINT UNSIGNED NOT NULL,
  requested_by_user_id BIGINT UNSIGNED NOT NULL,
  status ENUM('pending','accepted','rejected','cancelled') NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_connections_pair (user_low_id, user_high_id),
  KEY ix_connections_high_status (user_high_id, status),
  KEY ix_connections_low_status (user_low_id, status),
  CONSTRAINT ck_connections_order CHECK (user_low_id < user_high_id),
  CONSTRAINT ck_connections_requester CHECK (
    requested_by_user_id = user_low_id OR requested_by_user_id = user_high_id
  ),
  CONSTRAINT fk_connections_low FOREIGN KEY (user_low_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE CASCADE,
  CONSTRAINT fk_connections_high FOREIGN KEY (user_high_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE CASCADE,
  CONSTRAINT fk_connections_requester FOREIGN KEY (requested_by_user_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE posts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  author_user_id BIGINT UNSIGNED NOT NULL,
  community_id BIGINT UNSIGNED NULL,
  post_type ENUM('text','question','project','achievement','resource') NOT NULL,
  body TEXT NOT NULL,
  status ENUM('published','hidden','removed') NOT NULL DEFAULT 'published',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY ix_posts_feed (status, created_at, id),
  KEY ix_posts_author (author_user_id, status, created_at, id),
  KEY ix_posts_community (community_id, status, created_at, id),
  CONSTRAINT fk_posts_author FOREIGN KEY (author_user_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE conversations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conversation_type ENUM('direct','group') NOT NULL,
  name VARCHAR(120) NULL,
  created_by_user_id BIGINT UNSIGNED NOT NULL,
  status ENUM('pending','active','closed') NOT NULL DEFAULT 'pending',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY ix_conversations_status_updated (status, updated_at),
  CONSTRAINT fk_conversations_creator FOREIGN KEY (created_by_user_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE conversation_participants (
  conversation_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  participant_role ENUM('member','owner') NOT NULL DEFAULT 'member',
  status ENUM('invited','active','left','removed') NOT NULL DEFAULT 'invited',
  joined_at DATETIME(3) NULL,
  left_at DATETIME(3) NULL,
  last_read_at DATETIME(3) NULL,
  PRIMARY KEY (conversation_id, user_id),
  KEY ix_participants_user_status (user_id, status),
  CONSTRAINT fk_participants_conversation FOREIGN KEY (conversation_id)
    REFERENCES conversations(id) ON UPDATE RESTRICT ON DELETE CASCADE,
  CONSTRAINT fk_participants_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conversation_id BIGINT UNSIGNED NOT NULL,
  sender_user_id BIGINT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  status ENUM('sent','edited','deleted') NOT NULL DEFAULT 'sent',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  edited_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  KEY ix_messages_conversation_time (conversation_id, created_at, id),
  CONSTRAINT fk_messages_conversation FOREIGN KEY (conversation_id)
    REFERENCES conversations(id) ON UPDATE RESTRICT ON DELETE CASCADE,
  CONSTRAINT fk_messages_sender FOREIGN KEY (sender_user_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE job_applications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  job_id BIGINT UNSIGNED NOT NULL,
  student_user_id BIGINT UNSIGNED NOT NULL,
  status ENUM('submitted','viewed','withdrawn','closed') NOT NULL DEFAULT 'submitted',
  message TEXT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_job_application_student (job_id, student_user_id),
  KEY ix_applications_student (student_user_id, created_at),
  CONSTRAINT fk_applications_student FOREIGN KEY (student_user_id) REFERENCES users(id)
    ON UPDATE RESTRICT ON DELETE CASCADE
) ENGINE=InnoDB;
```

`student_profiles.avatar_file_id`, `cover_file_id`, and `job_applications.job_id` krijgen in de volledige migraties ook foreign keys zodra de betreffende `files`- en `jobs`-tabellen zijn aangemaakt. DDL-volgorde en deletebeleid worden in migraties getest; dit fragment is geen kant-en-klare productiemigratie.

### 7.6 Transacties en verwijderbeleid

- Een connectieverzoek controleert en wijzigt de canonieke pair in één transactie; dubbele tegengestelde verzoeken mogen geen twee relaties opleveren.
- Het opslaan van een bericht controleert actieve deelname, schrijft bericht en bijlagenmetadata samen en commit voordat de realtime-event wordt uitgezonden.
- Bedrijfsgoedkeuring schrijft status, reviewer, besluit en auditregel samen.
- Accountverwijdering moet eerst beleid voor berichten, sollicitaties, auditregels en bestanden vastleggen. Definitief verwijderen versus pseudonimiseren en bewaartermijnen zijn `[NOG TE BEVESTIGEN]`.

## 8. Frontend en design system

### 8.1 Schermindeling en navigatie

Desktop volgt het gewenste patroon: vaste navigatie aan de linkerkant, centrale content en contextpanelen rechts waar de schermbreedte dat toelaat. Mobiel gebruikt compacte navigatie en schermbrede content. Navigatie-items worden op rol en accountstatus afgestemd, maar autorisatie blijft altijd backendwerk.

Voorstel voor hoofdnavigatie:

- **Student:** start/feed, connecties, communities, berichten, stages & banen, evenementen, meldingen, profiel.
- **Docent/moderator:** studentfuncties plus toegewezen moderatie, evenementen en/of mededelingen volgens expliciete rechten.
- **Beheerder:** beheerdashboard, gebruikers, bedrijven, rapporten, moderatie, communities, evenementen, mededelingen en platforminstellingen.
- **Bedrijf:** bedrijfsprofiel, vacatures, sollicitaties/interesse en meldingen; alleen na goedkeuring.

Exacte routes, zichtbaarheidsregels en mobiele menuvolgorde `[NOG TE BEVESTIGEN]`.

### 8.2 Componentstructuur

```text
frontend/
  src/
    app/                 # route-entrypoints en layouts
    components/
      common/            # buttons, dialogs, avatars, uploaders, status labels
      layout/            # app shell, side navigation, mobile navigation
      feed/              # post card, composer, comments, reactions
      messaging/         # conversation list, message timeline, composer
      communities/       # directory, membership, discussions
      jobs/              # listing filters, job card, applications
      admin/             # dashboard, approval queues, moderation
    services/            # REST- en Socket.IO-clients
    i18n/                # locales en vertaallaadfunctie
    auth/                # client session state; geen autoritatieve rechten
    styles/              # tokens, themes, breakpoints
```

De exacte bundler/router is `[NOG TE BEVESTIGEN]`; React en JavaScript zijn vastgelegd. Componenten ontvangen expliciete props en tonen loading, empty, success en error states. API-fouten worden vertaald naar veilige gebruikersfeedback; ruwe serverdetails worden niet in de UI getoond.

### 8.3 Huisstijl en thema

- Kleurenfamilies: donkerblauw en rood, conform de opgegeven huisstijl.
- Exacte kleurcodes, contrastcombinaties, logo-assets en fontfamilie: `[NOG TE BEVESTIGEN]`.
- Gebruik CSS custom properties/design tokens, bijvoorbeeld `--color-brand-primary`, `--color-accent`, `--color-surface`, `--color-text`, `--color-focus`.
- Light- en dark-theme gebruiken dezelfde semantische tokens met afzonderlijke waarden.
- Thema-instelling wordt onthouden in accountvoorkeuren; gedrag voor uitgelogde bezoekers `[NOG TE BEVESTIGEN]`.
- Geen kleur wordt uitsluitend gebruikt om betekenis over te brengen; status krijgt ook tekst of pictogram.

### 8.4 Responsive gedrag en toegankelijkheid

- Gebruik mobiel-eerst breakpoints; exacte breakpoints `[NOG TE BEVESTIGEN]`.
- Alle kernflows werken met toetsenbord, zichtbare focus, logische focusvolgorde en labels.
- Dialogs beheren focus en sluiten volgens toegankelijke toetsenbordpatronen.
- Afbeeldingen hebben passende alt-tekst; decoratieve afbeeldingen krijgen lege alt-attributen.
- Statuswijzigingen en validatiefouten zijn waar nodig via live regions beschikbaar.
- Contrast wordt getoetst aan een nog te bevestigen toegankelijkheidsnorm; WCAG-niveau `[NOG TE BEVESTIGEN]`.
- Reduced-motion voorkeuren worden gerespecteerd.

### 8.5 Formulieren en validatiefeedback

Clientvalidatie verbetert de gebruikservaring maar wordt altijd herhaald op de server. Elk veld heeft label, helptekst en foutmelding. Fouten wijzen het veld aan en hebben een algemene samenvatting. Uploadformulieren tonen bestandstatus en weigering zonder interne scan-/storage-details te lekken.

### 8.6 Nederlands en Engels

Alle zichtbare vaste teksten gebruiken vertaalsleutels; geen verspreide hard-coded interfacecopy. Voorbeeld:

```text
i18n/
  nl/common.json
  nl/auth.json
  nl/jobs.json
  en/common.json
  en/auth.json
  en/jobs.json
```

Voorbeeldsleutels: `navigation.feed`, `auth.emailRequired`, `jobs.apply`. Fallbacktaal, datum-/getalnotatie en vertaalbeheerproces `[NOG TE BEVESTIGEN]`. Gebruikerstaal wordt in `users.preferred_language` opgeslagen en server-API-foutcodes worden door de frontend vertaald.

## 9. Beveiligingsontwerp

### 9.1 Authenticatie en wachtwoorden

1. Registratie accepteert alleen de bevestigde officiële Alfa-college e-maildomeinen; domeinlijst `[NOG TE BEVESTIGEN]`.
2. Wachtwoorden worden server-side gehasht met bcrypt. Work factor wordt afgestemd en vastgelegd `[NOG TE BEVESTIGEN]`.
3. E-mailverificatietokens en wachtwoordresettokens worden random gegenereerd, alleen gehasht opgeslagen, single-use gemaakt en verlopen.
4. JWT's worden ondertekend en gevalideerd met key management, expiratie, issuer en audience. Geheimen blijven buiten Git.
5. Accountstatus wordt op iedere beschermde HTTP- en Socket.IO-actie gecontroleerd. Een geschorste account krijgt geen toegang.
6. Logout en wachtwoordwijziging trekken refresh-sessies in. Exact access-/refresh-tokenbeleid `[NOG TE BEVESTIGEN]`.
7. Foutmeldingen bij login en vergeten wachtwoord onthullen niet of een account/e-mailadres bestaat.

### 9.2 Autorisatie

Autorisatie bestaat uit drie controles:

1. **Authenticatie:** wie is de gebruiker?
2. **Rol-/permissiecontrole:** mag die rol deze actie uitvoeren?
3. **Objectcontrole:** heeft de gebruiker toegang tot juist dit profiel, gesprek, bestand, bericht of beheerobject?

Voorbeeld: `POST /conversations/{id}/messages` vereist een actief account én actief deelnemerschap aan dat gesprek. Een `conversationId` in het verzoek is nooit voldoende.

| Actie | Student | Docent/moderator | Beheerder | Bedrijf |
|---|---|---|---|---|
| Eigen profiel aanpassen | Ja | Ja | Eigen profiel | Eigen bedrijfsprofiel |
| Studentconnecties beheren | Ja, eigen relaties | Volgens eigen account | Alleen waar beheer nodig is | Geen studentrelaties, tenzij plan dit bevestigt |
| Communitymoderatie | Lidfuncties | Alleen toegewezen rechten | Ja | Lidfuncties indien toegestaan |
| Vacatures plaatsen | Nee | Alleen met toegekend plaatsrecht | Ja | Alleen goedgekeurd bedrijf |
| Solliciteren/interesse | Ja | Niet als student, tenzij expliciet toegestaan | Beheerinzage volgens beleid | Eigen vacatures beheren |
| Officiële mededeling/event publiceren | Nee | Met toegekend recht | Ja | Nee |
| Gebruikers/bedrijven goedkeuren | Nee | Nee, tenzij expliciet gedelegeerd | Ja | Nee |
| Account schorsen/activeren | Nee | Beperken binnen toegewezen moderatierechten | Ja | Nee |

Moderatoren worden niet automatisch gelijkgesteld aan beheerders; hun concrete bevoegdheden en reikwijdte `[NOG TE BEVESTIGEN]`.

### 9.3 Input- en browserbeveiliging

- Valideer types, lengte, enumwaarden, relaties en toegestane velden server-side.
- Gebruik allowlists voor sorteeropties, filters, redirectbestemmingen en URL-schema's.
- Gebruik geparametriseerde SQL-query's; concateneer nooit onbetrouwbare waarden in SQL.
- Encodeer output passend bij HTML-context; render gebruikerscontent als tekst of via gecontroleerde sanitization.
- Sta geen onbeperkte HTML/scriptinhoud toe in posts, comments, profielen of mededelingen.
- CORS staat alleen bevestigde frontend-origin(s) toe `[NOG TE BEVESTIGEN]`.
- Als JWT via cookies wordt vervoerd: CSRF-token/Origin-controle en `SameSite`-beleid vaststellen. `SameSite` op zichzelf is geen complete beveiligingsgarantie.
- Voeg Helmet toe met passende Content Security Policy. CSP-bronnen worden afgestemd op gekozen bestand-/e-mailintegraties.
- Rate limit login, registratie, wachtwoordherstel, verificatie, zoeken, uploads en meldingen; exacte limieten `[NOG TE BEVESTIGEN]`.
- Foutresponses bevatten een publieke foutcode en request-ID, nooit stacktrace, query of geheim.

### 9.4 Upload- en downloadbeveiliging

- Limieten voor grootte en quota worden pas vastgesteld na bevestiging: `[NOG TE BEVESTIGEN]`.
- Controleer bestandssignatuur (magic bytes), daadwerkelijke MIME, extensie en toegestane categorie; vertrouw `Content-Type` van de browser niet.
- Sla onder willekeurige objectkeys op in private opslag; gebruik geen gebruiker-bestandsnaam als storage path.
- Bestanden zijn pas downloadbaar nadat doelresource, lidmaatschap en accountstatus zijn gecontroleerd.
- Downloadheaders voorkomen inline uitvoering waar mogelijk (`Content-Disposition: attachment`, veilige content type).
- Overweeg malwarescan/quarantaine; tool/provider `[NOG TE BEVESTIGEN]`.
- Bescherm tegen ZIP-bommen, path traversal, polyglot files, excessieve decompression en herhaalde upload.
- Verwijder storageobject en MySQL-metadata via gecontroleerde statusworkflow; herstel bij gedeeltelijke fouten.

### 9.5 Socket.IO-beveiliging

- JWT wordt in de handshake geverifieerd; token wordt niet in querystring of logs geplaatst.
- Verifieer accountstatus bij verbinding en bij acties waarbij intrekking relevant is.
- Room-ID's worden uitsluitend door de server toegekend na deelnemercontrole.
- Autoriseer events `conversation:join`, `message:send`, `message:read`, `typing:start/stop`, `group:invite/remove/rename` afzonderlijk.
- Valideer eventpayloads en beperk frequentie en payloadgrootte.
- Log geen volledige privéberichtinhoud of token in technische logs.

### 9.6 Beheer en audit

Audit minimaal: bedrijf goed-/afkeuren, docent aanmaken/goedkeuren, account schorsen/activeren, moderatiebesluit, vacature/event/mededeling beheren en platforminstellingen wijzigen. Sla actor, actie, doel, tijd, request-ID en noodzakelijke metadata op. Auditlogs zijn alleen toegankelijk voor bevoegde rollen en mogen niet door normale gebruikers worden aangepast. Retentie `[NOG TE BEVESTIGEN]`.

## 10. Privacy by design

| Gegevenscategorie | Ontwerpmaatregel |
|---|---|
| E-mailadres | Alleen nodig voor account, verificatie en communicatie; niet tonen in publieke profiel- of zoekresponses. Exacte retentie en domeinbeleid `[NOG TE BEVESTIGEN]`. |
| Profielgegevens | Privacyinstelling wordt in profielweergave, zoeken, connectielijsten en API's consequent toegepast. Alleen noodzakelijke velden teruggeven. |
| Privéberichten | Alleen actieve deelnemers en expliciet bevoegde moderatieprocessen krijgen toegang. Inhoud niet in algemene logs plaatsen. Bewaar- en verwijderbeleid `[NOG TE BEVESTIGEN]`. |
| Bedrijfsgegevens | Pending bedrijven worden niet als goedgekeurde adverteerder getoond; reviewinformatie is beperkt tot beheerrollen. |
| Bestanden | Private opslag, metadata zonder publiek pad, gecontroleerde downloads en verwijderworkflow. |
| Locatiegegevens | Niet verplicht verzamelen tenzij de producteis dit bevestigt. Geen nauwkeurige locatie in publiek profiel/zoekresultaat; bewaartermijn en precisie `[NOG TE BEVESTIGEN]`. |
| Beheerdata | Least privilege, logging van belangrijke acties, beheerdata niet aan gewone gebruikers blootstellen. |
| Sollicitaties | Alleen student en bevoegde eigenaar/ontvanger binnen het sollicitatieproces; exacte zichtbaarheid en bewaartermijn `[NOG TE BEVESTIGEN]`. |
| Meldingen | Alleen minimaal noodzakelijke previewtekst; voorkeuren en kanalen instelbaar volgens feature-eis. |

Privacymaatregelen:

- Verzamel geen profielveld zonder duidelijk functioneel doel.
- Profile visibility controls gelden identiek voor directe profielroutes, zoeken, suggesties en connectieverzoeken.
- Blokkeren beïnvloedt relevante zoekresultaten, feeds, profielen en berichtacties; exacte blokkade-impact `[NOG TE BEVESTIGEN]`.
- Scheid productie-, test- en ontwikkelgegevens; gebruik geen echte persoonsgegevens als testfixture.
- Accountverwijdering beschrijft wat wordt verwijderd, geanonimiseerd of bewaard en hoe dit samenhangt met berichten, audit en wettelijke/beleidsretentie. De regels moeten door projecteigenaar en bevoegde privacyverantwoordelijke worden bevestigd.
- Dit ontwerp beweert niet dat AlfaGids aan alle wetgeving voldoet. Juridische grondslag, privacyverklaring, bewaartermijnen en verantwoordelijke rollen `[NOG TE BEVESTIGEN]`.

## 11. Ontwerp van live communicatie

### 11.1 Verbinding en authenticatie

De frontend opent een Socket.IO-verbinding met de Express-host via HTTPS/WSS. De JWT wordt via de gekozen handshake-methode meegestuurd, niet als URL-queryparameter. Middleware verifieert ondertekening, vervaltijd, issuer/audience en gebruikerstatus. Verbindingen van onbevestigde of geschorste accounts worden geweigerd.

### 11.2 Conversatieruimtes en toegangscontrole

- Roomnamen worden server-side opgebouwd, bijvoorbeeld `conversation:{id}`; client mag niet zelf een willekeurige room joinen.
- Bij join controleert de server actieve `conversation_participants`-status in MySQL.
- Invite/remove/rename vereist passende groepsrol en wordt in één domeinservice afgehandeld.
- Bij accountschorsing, verwijdering of membershipwijziging worden relevante sessies/rooms ingetrokken of bij de volgende actie opnieuw geweigerd.

### 11.3 Voorstel voor events

**Client naar server**

- `conversation:join` — gesprek-ID; uitsluitend na participant-check.
- `message:send` — gesprek-ID, tijdelijke client-ID, tekst en bestaande attachment-ID's.
- `message:read` — gesprek-ID en laatst gelezen bericht.
- `typing:start` / `typing:stop` — gesprek-ID, met throttling.
- `group:invite`, `group:remove`, `group:rename` — alleen voor bevoegde deelnemers.

**Server naar client**

- `conversation:joined` / `conversation:error`
- `message:new` / `message:updated` / `message:deleted`
- `message:read-updated`
- `typing:changed`
- `presence:changed`
- `group:updated` / `participant:updated`

Eventpayloads volgen vaste JSON-schema's en bevatten alleen velden die deelnemers mogen zien. Serverfouten gebruiken stabiele codes, bijvoorbeeld `AUTH_REQUIRED`, `NOT_A_PARTICIPANT`, `ACCOUNT_SUSPENDED`, `RATE_LIMITED`.

### 11.4 Opslaan, afleveren en opnieuw verbinden

1. Valideer het event en de payload.
2. Controleer gebruikerstatus, gespreksdeelname en eventuele block-/moderatiebeperkingen.
3. Schrijf bericht en relevante metadata naar MySQL in een transactie.
4. Commit succesvol voordat `message:new` naar de gesprekroom wordt uitgezonden.
5. Return een bevestiging met server-ID en tijdstip; gebruik client-ID om retry-duplicaten te herkennen `[NOG TE BEVESTIGEN]`.
6. Bij tijdelijke disconnect haalt de client gemiste berichten op via REST met cursor; realtime is geen vervanging voor persistente historie.

Typindicator en online-status zijn vluchtig en mogen geen onnodige persoonsgegevens blootleggen. Presence-opslag/adapter bij meerdere backendinstances `[NOG TE BEVESTIGEN]`. Leesbevestigingen worden duurzaam opgeslagen als deelnemerpositie, niet als onbeperkt eventlog tenzij het plan dit vraagt.

## 12. Ontwerp van bestandsopslag

### 12.1 Uploadflow

1. Frontend vraagt upload aan of verstuurt bestand naar een beschermde Express-uploadroute.
2. Backend verifieert gebruiker, accountstatus, doelresource en uploadrecht.
3. Backend controleert aangeleverde grootte, streamlimiet, extensie, MIME en bestandssignatuur.
4. Backend genereert een willekeurige storage key; originele naam wordt alleen als metadata bewaard en veilig weergegeven.
5. Bestand wordt in quarantaine/private opslag geplaatst. Malwarecontrole `[NOG TE BEVESTIGEN]`.
6. Alleen geaccepteerde bestanden krijgen status `available`; metadata wordt transactioneel of via herstelbare statusworkflow in MySQL vastgelegd.
7. Bij een fout worden tijdelijke objecten verwijderd of als orphan gemarkeerd voor cleanup.

### 12.2 Toegestane bestanden en limieten

Het Project Plan noemt PDF, PNG, JPG, JPEG, WebP, ZIP, TXT en bepaalde programmeerbestanden. De exacte programmeerextensies en inhoudsregels moeten worden bevestigd. Exacte maximale bestandsgrootte, opslagquota, aantallen per bericht en totale opslag `[NOG TE BEVESTIGEN]`; dit ontwerp verzint geen limieten.

Controleer bestandstype aan de hand van extensie én inhoud. Scriptbare of actieve formaten vragen extra restricties. Archive-bestanden worden niet automatisch uitgepakt tenzij daarvoor expliciet een veilig proces bestaat.

### 12.3 Opslag en downloads

- Provider: private objectopslag `[NOG TE BEVESTIGEN]`.
- MySQL bevat `file_id`, eigenaar, storage key, oorspronkelijke naam, gedetecteerde MIME, bytegrootte, checksum, scanstatus, lifecycle-status en timestamps.
- Objectkeys zijn willekeurig en niet voorspelbaar. Bucket/container is niet publiek.
- Download via Express-autorisatieproxy of kortlevende signed URL na een server-side controle `[NOG TE BEVESTIGEN]`.
- Iedere download controleert actuele privacy, resourcezichtbaarheid, gesprek/communitylidmaatschap, accountstatus en verwijderstatus.
- Bij verwijderen van een post/bericht of account wordt bestand lifecycle gevolgd; referentiecount/retentiebeleid `[NOG TE BEVESTIGEN]`.
- Logs registreren resultaat en file-ID, niet de bestandsinhoud of geheime downloadtoken.

## 13. Deployment en beheer

### 13.1 Omgevingen

| Omgeving | Doel | Gegevens en toegang |
|---|---|---|
| Lokaal | Ontwikkeling en component-/integratietests | Lokale configuratie; synthetische gegevens; nooit productiegeheimen |
| Test/staging | Integratie, acceptatie, beveiligings- en releasechecks | Afgescheiden MySQL en opslag; gecontroleerde toegang; testaccounts |
| Productie | Gebruik door echte gebruikers | Eigen secrets, database, opslag, back-ups, monitoring en toegangsbeheer |

Hostingprovider, domein, regio en omgevingstopologie `[NOG TE BEVESTIGEN]`.

### 13.2 Environment variables

Concrete namen volgen de implementatie, maar minimaal moeten gevoelige waarden buiten Git staan:

- `NODE_ENV` en frontend/API publieke basis-URL.
- MySQL host, database, gebruiker, wachtwoord, TLS en poolinstellingen.
- JWT signing keys of key reference, issuer, audience en tokenlevensduur.
- E-mailprovider credentials, afzender en callback/base URL.
- Objectstorage endpoint, bucket/container, credentials en regio.
- CORS allowlist, rate limits en uploadconfiguratie.
- Logging/monitoring settings zonder geheime inhoud.

Geen echte waarden in dit document. `.env.example` bevat uitsluitend placeholders; production secrets worden via secret manager/deployment settings `[NOG TE BEVESTIGEN]` geleverd.

### 13.3 Build, migraties en release

Voorstel releasevolgorde:

1. Pull request met review en geautomatiseerde lint-/unit-/API-tests.
2. Build frontend en backend vanuit vastgelegde dependency lockfiles.
3. Deploy naar testomgeving en voer integratie-, security- en smoke tests uit.
4. Maak gecontroleerde back-up volgens bevestigd beleid.
5. Voer backward-compatible database-migratie uit; destructieve migraties verlopen in meerdere releases.
6. Deploy applicatie en voer health checks uit.
7. Monitor fouten, API-latency, databasepool, Socket.IO-connecties en uploadfouten.
8. Rollbackplan voor applicatie en migratie is gereed; herstelprocedure wordt geoefend.

CI/CD-tool, buildcommando's, migratietool en releasegoedkeuring `[NOG TE BEVESTIGEN]`.

### 13.4 Logging, back-ups en monitoring

- Gestructureerde logs met tijd, severity, request-ID, module en foutcode.
- Geen wachtwoorden, JWT's, reset/verificatietokens, volledige berichtinhoud of onnodige persoonsgegevens in logs.
- Health/readiness endpoints tonen geen secrets of interne querydetails.
- Back-upfrequentie, retentie, encryptie, hersteldoelstellingen (RPO/RTO) en verantwoordelijke `[NOG TE BEVESTIGEN]`.
- Monitoring moet API-errors/latency, databaseconnectiviteit, storage-fouten, e-maildelivery en realtime disconnects signaleren.
- Alertdrempels en incidentproces `[NOG TE BEVESTIGEN]`.

## 14. Teststrategie

Dit is een testontwerp en geen testrapport. Geen van onderstaande tests wordt hiermee als uitgevoerd of geslaagd gepresenteerd.

| Testlaag | Wat wordt getest | Voorbeelden van acceptatie |
|---|---|---|
| Unit | Pure validatie, policies, statusovergangen, mapping en helpers | Student kan geen `admin`-rol registreren; pending bedrijf kan geen vacature publiceren. |
| Service/integratie | Domeinservices met test-MySQL en transactionele workflows | Tegengestelde connectieverzoeken maken niet twee connecties; bericht wordt niet opgeslagen door niet-deelnemer. |
| API-contract | Methoden, schema's, statuscodes en uniforme errors | Ongeldig e-maildomein geeft stabiele validatiefout; responses lekken geen `password_hash`. |
| Database | Migraties, foreign keys, unieke constraints, rollback en indexes | Dubbele genormaliseerde e-mail wordt geweigerd; verwijderbeleid volgt gekozen FK-regel. |
| Authenticatie | Registratie, e-mailverificatie, login, reset, refresh, logout | Verlopen/verbruikt token werkt niet; onbekende e-mail en bekende e-mail hebben veilige generieke resetrespons. |
| Autorisatie | Matrix per rol, status en resource-eigenaarschap | Student kan geen adminendpoint gebruiken; pending company kan geen job maken; niet-lid leest geen groepsgesprek. |
| Privacy | Zoekresultaten, profielvelden, blokkades en notificaties | Hidden profiel verschijnt niet in zoeken; e-mail/locatie ontbreken in openbare response; geblokkeerde gebruiker krijgt geen verboden resultaat. |
| Socket.IO | Handshake, join, events, reconnect, throttling | Niet-deelnemer kan room niet joinen; suspended account kan geen bericht event sturen; reconnect haalt historie via REST in. |
| Upload/download | Limiet, signature, MIME, quarantine, lifecycle en objectautorisatie | Bestand met vervalste extensie wordt geweigerd; niet-groepslid krijgt geen download; oversize upload retourneert 413. |
| Zoek/feed | Filters, privacy, paginering en belastingsgedrag | Cursorpagina's bevatten geen dubbele/overgeslagen records bij stabiele sortering; privacy wordt toegepast vóór response. |
| UI/component | Thema's, vertalingen, formulieren, focus en responsive states | NL/EN vertalingen ontbreken niet; foutmelding is aan veld gekoppeld; toetsenbord kan dialog sluiten en navigeren. |
| End-to-end | Kritieke gebruikerstrajecten | Student registreert/verifieert, maakt profiel, post, reageert, start gesprek en solliciteert; beheerder keurt bedrijf goed en besluit over melding. |
| Security | Dependency-, configuratie-, input-, sessie- en abusechecks | SQL-injectiepayload blijft data; CSRF/CORS-policy werkt; rate limit activeert; gevoelige info staat niet in logs. |
| Back-up/herstel | Herstel van MySQL en bestanden | Herstelproces kan worden uitgevoerd binnen nog te bevestigen RPO/RTO. |

Testdata is synthetisch en gescheiden van productie. Frameworks, CI-gates, coverage-doelen en testaccounts `[NOG TE BEVESTIGEN]`.

## 15. Technische risico's en beperkingen

| Risico | Mogelijk gevolg | Technische beheersmaatregel |
|---|---|---|
| Onjuiste roltoekenning | Gebruiker krijgt staff-/adminrechten | Rol niet uit publieke registratie accepteren; beheerderflow, auditlog en authorization tests. |
| JWT gestolen of verkeerd opgeslagen | Accountovername | Korte access-tokenlevensduur, veilige transportkeuze, refreshrotatie/intrekking en secretbeheer; details bevestigen. |
| Profielprivacy niet overal toegepast | Persoonsgegevens lekken via zoeken, feed of API | Centrale policyservices, field projections, privacytests per endpoint. |
| Niet-deelnemer leest live gesprek | Privéberichten lekken | Server-side participantcheck bij elke room join en elk event; securitytests. |
| Socket.IO schaalverdeling | Events bereiken clients op andere instances niet | Adapter/broker en sticky-sessionbehoefte bepalen bij deployment; provider `[NOG TE BEVESTIGEN]`. |
| Schadelijk/groot bestand | Malware, resource-uitputting of opslagmisbruik | Streaming limits, signatures, quarantine/scan, quotas en private storage; exacte limieten vaststellen. |
| MySQL-relaties of cascades verwijderen te veel | Verlies van audit- of gebruikersdata | Expliciet deletebeleid, migratiereview, testdatabase en herstelbare soft-delete waar nodig. |
| Globaal zoeken wordt traag | Trage resultaten bij groeiende data | Queryplan/indexmeting en begrensde paginering; full-text/indexprovider pas na meting kiezen. |
| Feed groeit sterk | Hoge querykosten en trage laadervaring | Cursorpaginering, samengestelde indexen, feedfiltering op server en meetbare loadtests. |
| E-mail/storageprovider niet beschikbaar | Verificatie of uploads blijven hangen | Provideradapter, retries met idempotency, foutstatus en beheerbare wachtrij indien nodig. |
| Accountverwijdering over meerdere systemen | Gedeeltelijk verwijderde account of verweesde bestanden | Lifecycle-status, outbox/retry workflow en reconciliatie; retentiebeleid vooraf afspreken. |
| Te veel functies voor beschikbare tijd | Onvolledige beveiliging of kwaliteit | Faseplanning, prioriteit voor identiteit/data/API/security; planning en MVP-scope `[NOG TE BEVESTIGEN]`. |
| Onbevestigde projectregels | Verkeerde e-maildomeinen, bewaartermijn of moderatorrechten | Projecteigenaar/Alfa-college laat open beslissingen expliciet goedkeuren vóór implementatie. |
| Huidige code wijkt af van target | Hergebruik van ongeschikte architectuur of dubbele systemen | Targetarchitectuur als aparte React/Express/MySQL-app ontwerpen; migratie/herbouwbesluit documenteren. |

## 16. Openstaande technische keuzes

| Onderwerp | Waarom is de keuze belangrijk? | Voorgestelde oplossing | Wie of wat moet de keuze bevestigen? |
|---|---|---|---|
| Alfa-college e-maildomein(en) | Bepaalt studenttoelating en verificatie | Allowlist van exact bevestigde domeinen | Projecteigenaar / Alfa-college |
| Technische eisen T1–T9 | Worden door masterprompt genoemd maar niet uitgeschreven | Project Plan ophalen en traceability aanvullen | Opdrachtgever/projectteam |
| Voorbeeld-TO | Het voorbeeld-PDF is niet geleverd | Volledige PDF aanleveren als vorm-/structuurreferentie | Opdrachtgever |
| Rollen en moderatorpermissies | Docent/moderator is één accountsoort maar taken kunnen verschillen | Expliciete permissiematrix en eventueel scopes | Opdrachtgever/beheer |
| Docentidentiteit | Nodig voor accountaanmaak en goedkeuring | Beheerder maakt account of nodigt uit | Alfa-college/projecteigenaar |
| Accountstatussen | Bepalen toegang tijdens verificatie, review en schorsing | Statusdiagram vaststellen en door tests afdekken | Projectteam/opdrachtgever |
| JWT transport | Invloed op XSS/CSRF-risico en deployment | HttpOnly Secure-cookie met CSRF-maatregel beoordelen | Backend/security reviewer |
| Tokenlevensduur/rotatie | Invloed op gebruiksgemak en intrekking | Korte access token plus geroteerde refresh token beoordelen | Backend/security reviewer |
| MySQL-versie, ID-type, charset | Beïnvloedt DDL, indexes en compatibiliteit | Ondersteunde omgeving vaststellen vóór migraties | Beheer/deployment |
| Migratietool | Bepaalt release- en rollbackworkflow | Tool kiezen die SQL en migratievolgorde controleert | Backendteam |
| E-mailprovider en afzender | Nodig voor verificatie en reset | Provider met veilige templates en deliverystatus kiezen | Opdrachtgever/ICT |
| Objectstorageprovider/regio | Kosten, privacy, signed downloads, retentie | Private objectstorage met encryptie en lifecycle beoordelen | Opdrachtgever/ICT |
| Uploadlimieten en bestandsbeleid | Nodig voor abusebescherming en UX | Per bestandstype en use case limieten vaststellen; nu geen getal invullen | Opdrachtgever/ICT |
| Malware scanning | Risicobeperking bij gedeelde bestanden | Quarantine plus scan overwegen; provider/tool bepalen | Security/ICT |
| CSRF/CORS/CSP origins | Afhankelijk van frontend/API deployment | Originlijst en cookiebeleid per omgeving vastleggen | Deployment/security |
| Socket.IO multi-instance adapter | Nodig als backend horizontaal schaalt | Alleen kiezen na deploymenttopologie en belastinginschatting | Backend/deployment |
| Zoekstrategie | Globale zoekset omvat meerdere domeinen | Begin met MySQL-indexen; full-text/extern pas na meetresultaten | Projectteam |
| Profielprivacyopties | Prompt verwijst ook naar niet-uitgeschreven opties uit Project Plan | Exacte opties en defaults bevestigen | Producteigenaar |
| Bedrijfstoetsing | Beslissing nodig voor goed-/afkeuren en bewijsstukken | Statusflow en beoordelingscriteria vastleggen | Beheer/opdrachtgever |
| Event- en vacaturebeleid | Bepaalt wie publiceert en welke velden verplicht zijn | Validatieregels en sluit-/vervalbeleid goedkeuren | Projecteigenaar |
| Contentretentie en verwijdering | Berichten, bestanden en audit kunnen verschillende regels hebben | Retentiematrix maken vóór account deletion implementeren | Opdrachtgever/privacyverantwoordelijke |
| Privacy- en moderatiebeleid | Techniek moet aansluiten op schoolregels | Beleid/documentatie door verantwoordelijke laten bevestigen | Alfa-college |
| Hosting, domein en regio | Bepaalt network, secrets, TLS, backups en latency | Geen provider kiezen zonder projectbesluit | Opdrachtgever/ICT |
| CI/CD en secrets manager | Veilig en herhaalbaar deployen | GitHub workflow en secretsvoorziening beoordelen | Beheerteam |
| Logging/monitoring en retentie | Incidentresponse en operationele kosten | Dataminimalisatie en bewaartermijn vaststellen | Beheer/security |
| Toegankelijkheidsniveau | Stuurt componenten, contrast en testcriteria | Gewenst WCAG-niveau bevestigen | Opdrachtgever |
| Huisstijlwaarden en lettertype | Nodig voor design tokens en assets | Officiële kleurcodes/logo/fonts aanleveren | Alfa-college/ontwerper |
| Taalfallback en vertaalbeheer | Nodig voor ontbrekende vertalingen | NL/EN fallback en beheerproces bepalen | Producteigenaar |
| MVP- en releaseplanning | Scope is groot voor één fase | Prioriteren met acceptatiecriteria per release | Projectteam/opdrachtgever |
| Privacyverantwoordelijkheid en bewaartermijnen | Voorkomt ongefundeerde juridische claims en onbedoelde retentie | Beleidsbesluit verkrijgen; technische implementatie daarna | Alfa-college/bevoegde privacyrol |

## 17. Huidige situatie en geplande eindversie

Dit hoofdstuk vergelijkt de huidige code zoals beschreven in `ALFAGIDS_COMPLETE_PROJECT_DOCUMENTATION.md` met de doelarchitectuur in dit ontwerp. De huidige audit onderzocht broncode, maar bewijst niet dat alle functies tijdens gebruik, met externe diensten of in productie werken.

| Onderdeel | Huidige applicatie volgens audit | Geplande eindversie in dit ontwerp |
|---|---|---|
| Frontend | Next.js App Router, React en TypeScript | React.js met JavaScript; geen TypeScript |
| Backend | Next.js server actions; geen aparte Express REST-server aangetroffen | Modulaire Node.js/Express backend met versieerbare REST API |
| Authenticatie | Firebase Authentication client flows | Eigen geplande bcrypt-wachtwoordhashing en JWT-authenticatie, plus e-mailverificatie |
| Dataopslag | MongoDB voor veel domeingegevens; Firestore voor berichten | Genormaliseerde MySQL-database met foreign keys en migraties |
| Live communicatie | Firestore/clientgedreven chat | Socket.IO met backendcontrole van elke gesprekactie |
| Bestanden | Cloudinary uploadpad voor postafbeeldingen volgens audit | Private objectopslagprovider nog te kiezen, met metadata in MySQL en gecontroleerde downloads |
| Accounts/rollen | Audit vond geen volledige student-/docent-/bedrijf-/admin-RBAC | Vier geplande accountsoorten, bedrijf pending approval en beheerde docentaccounts |
| Functionaliteit | Feed, profiel, communities, connecties, nabijheid, 1:1 chat, opdrachten en vragen gedeeltelijk aanwezig | Ook jobs/stages, events, groepschat, brede zoekfunctie, mededelingen, dashboard, moderatie en volledige privacyfuncties |
| Verificatie | Sommige flows bestaan in bron; runtime niet volledig geverifieerd | Tests en acceptatiecriteria moeten nog worden gebouwd en uitgevoerd |

Het geplande ontwerp gebruikt de huidige applicatie als inventarisatie en migratiecontext, niet als autoritatieve architectuur. Dit TO betekent niet dat de eindfuncties al zijn ontwikkeld. Een migratie van bestaande accounts/data naar het doelmodel vraagt een apart, goedgekeurd migratieplan `[NOG TE BEVESTIGEN]`.

## 18. Eisen-traceerbaarheid en afronding

### 18.1 Functionele eisen F1–F18

| Eis | Ontwerpdekking |
|---|---|
| F1 Accountsoorten en rechten | Hoofdstuk 9 rolmatrix; database `roles/users`; ADR-08 |
| F2 Registratie en inloggen | Hoofdstuk 6.2 en 9.1; verificatie-, reset- en sessieflows |
| F3 Bedrijven en docenten | Hoofdstuk 6.2/6.7/6.8; `companies`, `company_reviews`, statusmodel |
| F4 Studentenprofielen | Hoofdstuk 7 tabellen `student_profiles`, projects, skills, links |
| F5 Privacy-instellingen | Hoofdstuk 6.3, 7.2 en 10; toepassing op zoeken en profiel |
| F6 Activiteitenfeed | Hoofdstuk 6.4; posts, comments/replies, attachments, favorites, reports, pagination |
| F7 Connecties | Hoofdstuk 6.3; canonieke pair, blokkades en dubbele verzoeken |
| F8 Berichten | Hoofdstuk 6.6, 7 en 11; direct/groep, requests, history, status, attachments |
| F9 Communities en discussies | Hoofdstuk 6.5; memberships, discussions, replies en moderation |
| F10 Stages en banen | Hoofdstuk 6.7; jobs, filters, saved jobs, applications en goedgekeurde plaatsers |
| F11 Evenementen en kalender | Hoofdstuk 6.7; events, details, registraties en staffrechten |
| F12 Meldingen | Hoofdstuk 6.8; read, read-all, preferences en realtime-notificatie als event |
| F13 Schoolmededelingen | Hoofdstuk 6.7; aparte officiële announcement-resource |
| F14 Bestanden delen | Hoofdstuk 6.4–6.8, 9.4, 12; typen, metadata, veilige storage/download |
| F15 Globaal zoeken | Hoofdstuk 6.8; types/filters/cursor en privacyregels |
| F16 Beheerdersdashboard | Hoofdstuk 6.8, 7.2 en 9.6; statistieken, beheeracties, audit |
| F17 Moderatie | Hoofdstuk 6.4/6.8, 7.2 en 9.6; reports, decisions, beperkingen en audit |
| F18 Vormgeving en gebruiksgemak | Hoofdstuk 8; huisstijl, vaste layout, themes, responsive, mobiel en i18n |

### 18.2 Technische eisen T1–T9

De masterprompt vraagt om controle op T1–T9, maar de inhoud van die negen eisen is niet opgenomen in de aangeleverde bronnen en het Project Plan was niet beschikbaar. Daarom kan dit document niet eerlijk verklaren dat T1–T9 afzonderlijk zijn afgedekt. Koppel elk T-nummer aan de oorspronkelijke eis zodra het Project Plan beschikbaar is; voeg ontbrekende ontwerpbesluiten dan toe aan de relevante hoofdstukken en de tabel met open keuzes.

### 18.3 Bronnen, aannames en beperkingen

**Gebruikte bronnen**

1. `#_MASTER_PROMPT_—_MAAK_HET_TECHNISC.txt`: functionele eisen F1–F18, verplichte technische basis en documentstructuur.
2. `ALFAGIDS_COMPLETE_PROJECT_DOCUMENTATION.md`: huidige applicatie, technologieset, routes, beperkingen, security- en verificatiebevindingen.
3. `ALFAGIDS_FOLLOW_UP_DOCUMENTATION.md`: conclusie dat geen latere codewijzigingen na de vorige report checkpoint konden worden vastgesteld.

**Niet beschikbaar**

- Het afzonderlijke AlfaGids Project Plan dat als primaire bron wordt genoemd.
- `Technisch_Ontwerp.pdf`, het oude ontwerp dat alleen als formatvoorbeeld zou dienen.
- Een uitgewerkte lijst van technische eisen T1–T9.
- Bevestigde hosting-, e-mail-, storage-, logging-, monitoring- of CI/CD-provider.
- Bevestigde schoolregels voor domeinen, rollen, moderatie, privacy, retentie en accountverwijdering.

**Kernconclusie:** de geplande architectuur is React/JavaScript + Node.js/Express REST + MySQL + JWT/bcrypt + Socket.IO. Deze is bewust gescheiden gehouden van de huidige Next.js/TypeScript/Firebase/MongoDB/Firestore-code. Dit document is een ontwerpvoorstel op basis van de beschikbare eisen en moet met het Project Plan en stakeholders worden gevalideerd voordat implementatiebesluiten definitief worden.
