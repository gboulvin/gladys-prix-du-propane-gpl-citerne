# Prix du propane / GPL citerne

Kosten für das Befüllen eines Propan-(Flüssiggas-)Tanks bei Antargaz, Primagaz und Butagaz, berechnet aus Preistarifen pro kg.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Prix du propane / GPL citerne** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist, und legen Sie dann das Gerät **GPL-Tank** in der Geräteliste der Integration an.

## Konfiguration

- **Anbieter**: Antargaz, Primagaz oder Butagaz.
- **Tankvolumen**, **aktueller Füllstand** und **Ziel-Füllstand** (maximal 85 %, gesetzliche Grenze).
- **Preisfeed-URL** (optional, https): ein JSON wie `{"antargaz": 2.05, "primagaz": 1.98, "butagaz": 2.1}` in € pro kg. Ohne Feed wird ein unverbindlicher Referenztarif verwendet: Für echte Werte tragen Sie den Feed oder einen **festen Preis pro kg** ein. Fällt der Feed aus, gilt der Referenztarif.
- **Aktualisierungsintervall**: mindestens 10 Minuten.

Die Menge wird mit einer Propandichte von 0,51 kg/L berechnet. Die Beträge sind Schätzungen, kein Angebot.

## Verwendung

Das Gerät **GPL-Tank** liefert drei Werte: Preis pro kg, Kosten der geplanten Füllung und Kosten eines vollen Tanks (Verlauf wird gespeichert). Die Schaltfläche **Preise jetzt aktualisieren** in der Konfiguration aktualisiert sie sofort.

## Szenen und Dashboards

- **Auslöser** `Propanpreis geändert`: wird ausgelöst, wenn sich der Preis pro kg zwischen zwei Messungen ändert (Variablen: Anbieter, alter und neuer Preis, Füllkosten).
- **Aktion** `Propanpreise aktualisieren`: liest den Preis sofort (Ausgaben: Preis pro kg, Füllkosten). Sie löst den Auslöser nie selbst aus.
- **Aktion** `Füllkosten schätzen`: Kosten zwischen zwei Füllständen (Ausgaben: Kosten, Menge in kg, Preis pro kg).
- **Widget** `Kosten des Gastanks`: geplante Füllung, Preis pro kg, Anbieter, Preisquelle und Aktualisierungsknopf.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-prix-du-propane-gpl-citerne/issues).
