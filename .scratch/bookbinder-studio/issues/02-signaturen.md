# 02: PDF in druckbare Signaturen umwandeln

**What to build:** Eine lokale PDF in mehrlagige Folio-Signaturen für den Druck umwandeln und als PDF exportieren.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] PDF lokal importieren, Signaturgröße und Anzahl leerer logischer Seiten am Anfang auswählen.
- [ ] Die Signaturgröße ist ein Vielfaches von vier und eine Höchstgröße; die letzte Signatur darf kleiner sein und wird am Buchende auf ein Vielfaches von vier ergänzt.
- [ ] A4, A3 und benutzerdefiniertes Druckformat stehen zur Wahl; Seiten werden proportional eingepasst und eine Vorschau zeigt den Druckplan.
- [ ] Export und Vorschau verwenden denselben Plan. Für acht Seiten ergeben sich die Flächen [8,1], [2,7], [6,3], [4,5].
- [ ] Seiten bleiben vollständig und in korrekter Reihenfolge; ungültige und nicht unterstützte PDFs werden verständlich behandelt. Automatisierte Tests decken Grenzfälle und Export ab.
- [ ] Verarbeitung erfolgt lokal; Druckorientierung und notwendiger physischer Duplex-Test sind erklärt.

