# Wissensgehirn – Anatomie-Demo
Eigenständige interaktive fiktive Browser-Visualisierung, inspiriert von Timos Idee. Die bunte schematische 3D-Ansicht ist eine nette Spielerei: Themenregionen und Verbindungen sind keine Darstellung eines echten oder medizinischen neuronalen Netzes. Der Entwurf enthält keine realen Notizen, Adressen, privaten Endpoints oder Verbindungen zu einem NAS. Der Code ist eigenständig formuliert; der privat weitergeleitete ursprüngliche Prompt wird nicht reproduziert.

## Bedienung
Ziehen dreht die beiden Hemisphären per perspektivischer Projektion, Scrollen zoomt. Der Startmodus rotiert langsam (außer bei systemseitig reduzierter Bewegung); Pause, Helligkeit, Zoom und Zurücksetzen sind individuell steuerbar. Themenfilter und Suche blenden synthetische Themen ein/aus. Ein Klick auf eine Beschriftung oder benachbartes Thema zeigt die zugehörigen fiktiven Beispielnotizen.

## Eigenständig nachbauen
Dateien `index.html`, `style.css`, `brain.js`, `brain-webgl.js` in einen beliebigen Ordner legen. Die bevorzugte Ansicht nutzt Three.js r187, OrbitControls und UnrealBloomPass (lokal enthaltene MIT-Module). Ein aktueller Browser mit WebGL 2 bietet echte 3D-Hemisphären, Orbitalsteuerung, Bloom und perspektivische Beschriftungen; ohne WebGL läuft dieselbe synthetische Grafik als unabhängige Canvas-Projektion. Keine API-Schlüssel, KI-Modelle, Netzwerkressourcen oder Build-Tools. Die HTML-/CSS-/JS-Dateien einschließlich vendor/ und licenses/ zusammen kopieren.
Zum lokalen Testen:
```sh
python3 -m http.server 8000
```
Dann im eigenen Browser `http://localhost:8000` öffnen. Die URL ist nur ein lokaler Testplatzhalter. Für ES-Module einen lokalen HTTP-Server statt file:// verwenden. GitHub Pages kann `index.html` aus dem Repo-Hauptverzeichnis ausliefern.

## Neutraler eigener Design-Brief
Entwirf eine ruhige dunkelblaue Wissensvisualisierung mit zwei schematischen, leuchtenden Hirnhälften. Verwende farbcodierte fiktionale Themenbereiche, feine gekrümmte Verbindungen und einen goldenen zentralen Hub. Eine gläserne Oberfläche bietet Suche, Auswahl, Zoom, Helligkeit, Pause und kurze beispielhafte Details. Kennzeichne den Entwurf dauerhaft mit 'DEMOBILD – fiktive Daten'; keine tatsächlichen Nutzerdaten oder Netzadressen verwenden. 
Die Beispielgraphdaten entstehen deterministisch aus einem festen Zufallsstartwert im Browser; die Symbolik dient nur dem spielerischen Verständnis der Themenverknüpfungen.

## Datenschutz und Rechte
Keine externen Ressourcen, Cookies, Telemetrie, Netzwerkanfragen aus dem Code oder Nutzerprofile. CSP mit `connect-src 'none'` verhindert Netzwerkverbindungen vom Skript. Externes Hosting hat wie jeder Webserver seine eigenen gewöhnlichen Zugriffsdaten. Keine Drittassets oder privat übermittelten Originaltexte. Three.js, OrbitControls und die Postprocessing-Module stammen aus dem öffentlich dokumentierten Three.js-Projekt (MIT, https://github.com/mrdoob/three.js); die unveränderte MIT-Lizenz ist in licenses/three_0.187.0.txt enthalten. Inhalt und eigener Code zur Veröffentlichung freigegeben; eine konkrete Open-Source-Lizenz bedarf der Entscheidung des Rechteinhabers.
