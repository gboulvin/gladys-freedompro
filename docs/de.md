# Freedompro

Freedompro-Hausautomation über die Cloud: Lampen, Steckdosen, Rollläden, Sensoren

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Freedompro** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container startet: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration**, fügen Sie den **API-Schlüssel** Ihres Freedompro-Kontos ein (in der Freedompro-App zu finden) und speichern Sie. Mit **Verbindung testen** prüfen Sie den Schlüssel. Das optionale **Aktualisierungsintervall** legt fest, wie oft Zustände gelesen werden (mindestens 60 s). Die Integration arbeitet über die Freedompro-Cloud: Sie benötigt eine Internetverbindung und hat keinen lokalen Modus.

## Verwendung

Fügen Sie im Tab **Erkennung** das Zubehör Ihres Kontos hinzu. Unterstützt werden Lampen (An/Aus, Helligkeit, Farbton, Sättigung), Steckdosen und Schalter, Rollläden (Position) sowie Sensoren (Temperatur, Luftfeuchtigkeit, Helligkeit, Bewegung, Anwesenheit, Tür-/Fensterkontakt, Rauch). Andere Zubehörtypen werden ignoriert. Die Sensorzustände werden per Abfrage der Cloud gelesen: Eine Änderung kann bis zum Aktualisierungsintervall dauern.

## Szenen und Dashboards

- **Auslöser**: _Bewegung erkannt_, _Rauch erkannt_, _Tür oder Fenster geändert_ (mit neuem Zustand), jeweils nach Sensor filterbar.
- **Aktionen**: _Zubehör aktualisieren_ (liefert die Anzahl) und _Rollladenposition setzen_ (0 bis 100).
- **Widget** _Freedompro-Status_: Cloud-Verbindung, Zubehöranzahl und Aktualisierungsschaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-freedompro/issues).
