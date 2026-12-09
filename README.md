# Inoffizielles TeamSpeak Theme-Studio

*Unofficial TeamSpeak Theme Studio*

> [!CAUTION]
> **Vibecoded, ungeprüft, auf eigene Gefahr.** Code, Notizen und Dokumentation hat eine KI (Claude) im Gespräch mit dem Autor geschrieben. Getestet wurde mit TeamSpeak 6 (Beta) unter Windows. Ein exportiertes Theme ändert nur das Aussehen des Clients, kann ihn aber unlesbar machen: Dann den Theme-Ordner unter `%APPDATA%\TeamSpeak\Default\extensions\` löschen oder im Client auf das Standard-Theme zurückschalten. Das Aufnahme-Skript läuft in den Entwicklerwerkzeugen deines Clients und Aufnahmen enthalten zunächst private Daten: Lies, was du ausführst, und prüfe alles vor dem Veröffentlichen. Keine Gewährleistung, kein Support.
>
> **Vibecoded, unaudited, your risk.** Code, notes and docs were written by an AI (Claude) in conversation with the author, and tested with TeamSpeak 6 (beta) on Windows. An exported theme only changes how the client looks, but it can make it unreadable: delete the theme folder in `%APPDATA%\TeamSpeak\Default\extensions\` or switch back to the default theme. The capture script runs in your client's developer tools, and captures contain private data until sanitized: read what you run and check everything before publishing. No warranty, no support.

**Deutsch** · [English below](#english)

Ein inoffizieller Theme-Editor für TeamSpeak 6 im Browser. Die Vorschau ist eine Nachbildung des echten Clients mit dessen Original-CSS: Klick auf ein Element zeigt, welche Farben dort wirken, und am Ende entsteht ein fertiges Theme-Paket für den Client.

**Zur Seite:** https://imscheinox.github.io/unofficial-teamspeak-theme-studio/

- **Starter:** drei Farben wählen, alles andere wird abgeleitet, mit Kontrastprüfung
- **Alle Grundfarben:** 14 Farbrollen einzeln einstellen
- **Expertenmodus:** jede Variable, Formen, Abstände, Schrift und 41 Stil-Optionen
- Import und Prüfung vorhandener Themes, Entwürfe, Deutsch und Englisch
- Alles läuft lokal im Browser, es wird nichts hochgeladen

## Theme im Client installieren

1. Im Studio auf **Exportieren** klicken. Es wird eine ZIP-Datei heruntergeladen.
2. Die ZIP entpacken nach `%APPDATA%\TeamSpeak\Default\extensions\` (Windows).
3. Im Client unter **Einstellungen → Erscheinungsbild** „Benutzer-Theme“ einschalten und das Theme wählen.

## Aufbau des Repos

| Pfad | Inhalt |
|---|---|
| `index.html` | die fertige Seite (wird gebaut, nicht von Hand bearbeiten) |
| `src/template.html` | Seite mit Oberfläche, Stilen und Logik des Studios |
| `src/real.js` | Nachbildung des Clients: Darstellung, Navigation, Untersuchen |
| `src/vars.json` | alle Variablen des Clients mit Dark- und Light-Werten |
| `src/i18n/` | englische Übersetzungen (Studio und Client-Oberfläche) |
| `client/` | aufgenommene Client-Ansichten, CSS und Icons (© TeamSpeak, siehe `NOTICE.md`) |
| `fonts/` | lokal eingebundene Schriften |
| `tools/` | Bauen, Aufnehmen, Anonymisieren, Vorschaubilder, Test |

## Seite bauen

Nur Python 3 wird gebraucht.

```bash
python3 tools/build.py
```

Danach `index.html` lokal testen, zum Beispiel mit `python3 -m http.server` und http://localhost:8000 öffnen. Direktes Öffnen per Doppelklick funktioniert nicht, weil der Browser dann die Client-Dateien nicht laden darf.

## Nach einem TeamSpeak-Update neu aufnehmen

Ändert TeamSpeak seine Oberfläche, wird die Nachbildung neu aus dem eigenen Client aufgenommen.

1. **TeamSpeak mit Debug-Port starten:** `TeamSpeak.exe --remote-debugging-port=9222`
2. In Chrome `chrome://inspect` öffnen, unter „Remote Target“ das Fenster `tsui://default` mit **inspect** öffnen.
3. Den Inhalt von `tools/capture/ts-capture.js` in die Konsole einfügen.
4. Im Client jede gewünschte Ansicht öffnen und mit **Strg+Alt+H** erfassen.
5. Mit **Strg+Alt+D** alles als `ts-capture.json` speichern. Falls das nicht klappt, mit **Strg+Alt+J** blockweise in die Zwischenablage kopieren und jeden Block als Textdatei speichern.
6. Zusammenführen, anonymisieren und bauen. `<client_ui>` ist der Ordner `html/client_ui` in der TeamSpeak-Installation:

```bash
python3 tools/merge_capture.py work/capture.json ts-capture.json
python3 tools/sanitize.py work/capture.json <client_ui> --out work
#   tools/views.json anpassen: Aufnahme-Nummer -> [Gruppe, Name der Ansicht]
python3 tools/build_client.py work/capture.san.json <client_ui>
python3 tools/build.py
```

7. Optional Vorschaubilder und Test (brauchen Playwright: `pip install playwright pillow` und `python -m playwright install chromium`):

```bash
python3 tools/thumbs.py
python3 tools/smoke_test.py
```

### Datenschutz bei Aufnahmen

Die Aufnahme kommt aus deinem echten Client. `sanitize.py` ersetzt Namen, Nachrichten, Links, Adressen und Theme-Kennungen durch Platzhalter. Der Ordner `work/` enthält die Rohdaten und die Zuordnung Original → Ersatz (`map.json`) und ist per `.gitignore` ausgeschlossen. **Lade ihn nie hoch.** `smoke_test.py` prüft mit `work/map.json`, ob noch Original-Namen in den Ansichten stehen. Schau dir vor jedem Commit zusätzlich die Galerie an.

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Das Material des TeamSpeak-Clients in `client/` ist © TeamSpeak Systems GmbH und wird mit Genehmigung verwendet, siehe [NOTICE.md](NOTICE.md). TeamSpeak ist eine Marke der TeamSpeak Systems GmbH. Dieses Projekt ist ein Community-Projekt und kein offizielles Produkt der TeamSpeak Systems GmbH.

---

<a id="english"></a>
## English

An unofficial, browser-based theme editor for TeamSpeak 6. The preview is a replica of the real client using its original CSS: click an element to see which colors apply there, and export a ready-to-use theme package for the client.

**Open the studio:** https://imscheinox.github.io/unofficial-teamspeak-theme-studio/

- **Starter:** pick three colors, everything else is derived, with contrast checks
- **All base colors:** adjust 14 color roles individually
- **Expert mode:** every variable, shapes, spacing, fonts and 41 style options
- Import and check existing themes, drafts, German and English
- Everything runs locally in your browser, nothing is uploaded

### Installing a theme

1. Click **Export** in the studio. A ZIP file is downloaded.
2. Unzip it to `%APPDATA%\TeamSpeak\Default\extensions\` (Windows).
3. In the client, enable "User theme" under **Settings → Appearance** and select the theme.

### Building

Only Python 3 is required: `python3 tools/build.py`. Test locally with `python3 -m http.server` and open http://localhost:8000. Opening `index.html` directly from disk does not work, because the browser then blocks loading the client files.

### Re-capturing after a TeamSpeak update

Start TeamSpeak with `--remote-debugging-port=9222`, inspect `tsui://default` via `chrome://inspect`, paste `tools/capture/ts-capture.js` into the console, capture each view with **Ctrl+Alt+H** and save with **Ctrl+Alt+D**. Then run `merge_capture.py`, `sanitize.py`, adjust `tools/views.json`, and run `build_client.py` and `build.py` (see the commands above). Never commit the `work/` folder: it contains the raw capture and the original-to-placeholder map.

### License

Code: [MIT](LICENSE). TeamSpeak client material in `client/` is © TeamSpeak Systems GmbH, used with permission, see [NOTICE.md](NOTICE.md). TeamSpeak is a trademark of TeamSpeak Systems GmbH. This is a community project, not an official TeamSpeak product.
