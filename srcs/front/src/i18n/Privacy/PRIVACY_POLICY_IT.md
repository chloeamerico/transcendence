# Informativa sulla privacy

AI Match conserva solo i dati necessari per fornire account utente, confronto di strumenti IA, funzionalita di apprendimento, giochi, cronologia chat e accesso all'API pubblica.

## Dati raccolti

L'applicazione puo conservare:

- indirizzo email
- nome e cognome
- tipo di autenticazione
- identificatore di sessione
- conversazioni con l'IA
- strumenti IA personali
- dati relativi ai giochi
- metadati della chiave API

Le chiavi API sono conservate sotto forma di hash. La chiave API originale non puo essere visualizzata di nuovo dopo la generazione.

## Uso dei dati

I dati sono usati per:

- autenticare gli utenti
- personalizzare l'applicazione
- fornire raccomandazioni IA
- conservare i contenuti creati dall'utente
- proteggere l'accesso all'API pubblica
- gestire richieste GDPR di esportazione e cancellazione

## Cookie e sessioni

L'applicazione usa cookie sicuri httpOnly per le sessioni degli utenti connessi. Questi cookie servono a identificare l'utente corrente e a proteggere le route autenticate.

## Chiavi API

Le chiavi API sono credenziali personali usate per accedere all'API pubblica. Sono conservate come valori hash nel database. Gli export includono solo i metadati delle chiavi API, non la chiave originale ne il suo hash.

## Diritti GDPR

Gli utenti possono richiedere:

- un export dei propri dati personali in formato JSON leggibile
- la cancellazione del proprio account e dei propri dati personali

Queste operazioni sensibili richiedono una conferma via email prima che il backend le esegua.

## Email di conferma

In sviluppo locale, le email di conferma sono inviate tramite Mailpit. Questo permette al team e ai valutatori di ispezionare le email di conferma GDPR senza credenziali SMTP esterne.

## Contatto

Per questo progetto scolastico, contattare il team AI Match tramite il repository del progetto o il normale canale di comunicazione del team.
