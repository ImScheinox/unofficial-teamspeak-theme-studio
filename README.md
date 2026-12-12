# Unofficial TeamSpeak Theme Studio

*Inoffizielles TeamSpeak Theme-Studio* · **English** · [Deutsch](#deutsch)

> [!CAUTION]
> **Vibecoded, unaudited, your risk.** Code, notes and docs were written by an AI (Claude) in conversation with the author, and tested with TeamSpeak 6 (beta) on Windows. An exported theme only changes how the client looks, but it can make it unreadable: delete the theme folder in `%APPDATA%\TeamSpeak\Default\extensions\` or switch back to the default theme. The capture script runs in your client's developer tools, and captures contain private data until sanitized: read what you run and check everything before publishing. No warranty, no support.
>
> **Vibecoded, ungeprüft, auf eigene Gefahr.** Code, Notizen und Dokumentation hat eine KI (Claude) im Gespräch mit dem Autor geschrieben. Getestet wurde mit TeamSpeak 6 (Beta) unter Windows. Ein exportiertes Theme ändert nur das Aussehen des Clients, kann ihn aber unlesbar machen: Dann den Theme-Ordner unter `%APPDATA%\TeamSpeak\Default\extensions\` löschen oder im Client auf das Standard-Theme zurückschalten. Das Aufnahme-Skript läuft in den Entwicklerwerkzeugen deines Clients und Aufnahmen enthalten zunächst private Daten: Lies, was du ausführst, und prüfe alles vor dem Veröffentlichen. Keine Gewährleistung, kein Support.

## English

An unofficial, browser-based theme editor for TeamSpeak 6. The preview is a replica of the real client using its original CSS: click an element to see which colors apply there, and export a ready-to-use theme package for the client.

**Open the studio:** https://imscheinox.github.io/unofficial-teamspeak-theme-studio/

- **Starter:** pick three colors, everything else is derived, with contrast checks
- **All base colors:** adjust 14 color roles individually
- **Expert mode:** every variable, shapes, spacing, fonts and 41 style options
- Import and check existing themes, drafts, English and German
- Everything runs locally in your browser, nothing is uploaded

### Installing a theme

1. Click **Export** in the studio. A ZIP file is downloaded.
2. Unzip it to `%APPDATA%\TeamSpeak\Default\extensions\` (Windows).
3. In the client, enable "User theme" under **Settings → Appearance** and select the theme.

Themes that change the row heights or spacing of the server tree, like the TeamSpeak 3 and Windows XP templates, need one extra step: the client only measures the rows again when the display size changes. After switching to or away from such a theme, set the display size under **Settings → Appearance** to another size and back, or restart the client. Otherwise rows overlap or leave gaps.

### Repository layout

| Path | Content |
|---|---|
| `index.html` | the finished page (built, do not edit by hand) |
| `src/index.html` | page skeleton of the studio; `build.py` inlines the styles and scripts |
| `src/css/` | studio styles, one file per area (inspector, export, simplified replica, …) |
| `src/js/` | studio logic, one file per area; the order is set in `tools/build.py` |
| `src/js/real.js` | client replica: rendering, navigation, inspecting |
| `src/vars.json` | all client variables with dark and light values |
| `src/i18n/` | English translations (studio and client interface); German is the source text |
| `client/` | captured client views, CSS and icons (© TeamSpeak, see `NOTICE.md`) |
| `fonts/` | locally hosted fonts |
| `tools/` | build, capture, sanitize, thumbnails, test |

### Building the page

Only Python 3 is required.

```bash
python3 tools/build.py
```

Then test `index.html` locally, for example with `python3 -m http.server` and open http://localhost:8000. Opening `index.html` directly from disk does not work, because the browser then blocks loading the client files.

Code in `src/js/` and `src/css/` is formatted with [Prettier](https://prettier.io) (settings in `.prettierrc.json`). Before committing, run `npx prettier --write src` (needs Node.js; only for development, the build itself does not need it).

On every push to `main` and every pull request, a GitHub Action (`.github/workflows/check.yml`) checks that the JSON files are valid, the code is formatted, `index.html` matches the build from `src/`, the script parses and `smoke_test.py` passes.

To install all templates from your local copy into TeamSpeak at once while working on them, run `python3 tools/install_themes.py`. This is only a development tool; to use a theme, the export from the studio is enough (see "Installing a theme"). The script exports every template, replaces its folder in the TeamSpeak extensions folder and leaves other themes alone. Changes you made by hand to a theme folder with the same id are lost. The folder is detected on Windows, Linux and macOS; `--target` sets it by hand. `--only league splatoon` installs single templates, `--list` shows their ids. For Cyberpunk, League and Minecraft the game name or any of its looks (e.g. `league-graffiti`) installs the whole package. Needs Playwright (see below). Restart TeamSpeak afterwards.

### Re-capturing after a TeamSpeak update

If TeamSpeak changes its interface, the replica is re-captured from your own client.

1. **Start TeamSpeak with a debug port:** `TeamSpeak.exe --remote-debugging-port=9222`
2. Open `chrome://inspect` in Chrome and click **inspect** on the `tsui://default` window under "Remote Target".
3. Paste the contents of `tools/capture/ts-capture.js` into the console.
4. Open each view you want in the client and capture it with **Ctrl+Alt+H**.
5. Save everything as `ts-capture.json` with **Ctrl+Alt+D**. If that does not work, copy it to the clipboard block by block with **Ctrl+Alt+J** and save each block as a text file.
6. Merge, sanitize and build. `<client_ui>` is the `html/client_ui` folder of your TeamSpeak installation:

```bash
python3 tools/merge_capture.py work/capture.json ts-capture.json
python3 tools/sanitize.py work/capture.json <client_ui> --out work
#   edit tools/views.json: capture number -> [group, view name]
python3 tools/build_client.py work/capture.san.json <client_ui>
python3 tools/build.py
```

7. Optional thumbnails and test (need Playwright: `pip install playwright pillow` and `python -m playwright install chromium`):

```bash
python3 tools/thumbs.py
python3 tools/smoke_test.py
```

#### Privacy when capturing

The capture comes from your real client. `sanitize.py` replaces names, messages, links, addresses and theme identifiers with placeholders. The `work/` folder holds the raw capture and the original-to-placeholder map (`map.json`) and is excluded via `.gitignore`. **Never commit it.** `smoke_test.py` uses `work/map.json` to check that no original names remain in the views. Also look through the gallery before every commit.

### License

The code is under the [MIT license](LICENSE). The TeamSpeak client material in `client/` is © TeamSpeak Systems GmbH and used with permission, see [NOTICE.md](NOTICE.md). TeamSpeak is a trademark of TeamSpeak Systems GmbH. This is a community project and not an official product of TeamSpeak Systems GmbH.

---

<a id="deutsch"></a>
## Deutsch

Ein inoffizieller Theme-Editor für TeamSpeak 6 im Browser. Die Vorschau ist eine Nachbildung des echten Clients mit dessen Original-CSS: Klick auf ein Element zeigt, welche Farben dort wirken, und am Ende entsteht ein fertiges Theme-Paket für den Client.

**Zur Seite:** https://imscheinox.github.io/unofficial-teamspeak-theme-studio/

- **Starter:** drei Farben wählen, alles andere wird abgeleitet, mit Kontrastprüfung
- **Alle Grundfarben:** 14 Farbrollen einzeln einstellen
- **Expertenmodus:** jede Variable, Formen, Abstände, Schrift und 41 Stil-Optionen
- Import und Prüfung vorhandener Themes, Entwürfe, Deutsch und Englisch
- Alles läuft lokal im Browser, es wird nichts hochgeladen

### Theme im Client installieren

1. Im Studio auf **Exportieren** klicken. Es wird eine ZIP-Datei heruntergeladen.
2. Die ZIP entpacken nach `%APPDATA%\TeamSpeak\Default\extensions\` (Windows).
3. Im Client unter **Einstellungen → Erscheinungsbild** „Benutzer-Theme“ einschalten und das Theme wählen.

Themes, die Zeilenhöhen oder Abstände im Server-Baum ändern, wie die Vorlagen TeamSpeak 3 und Windows XP, brauchen einen Schritt mehr: Der Client misst die Zeilen erst neu, wenn sich die Anzeigengröße ändert. Nach dem Wechsel zu oder weg von so einem Theme unter **Einstellungen → Erscheinungsbild** die Anzeigengröße einmal umstellen und zurück, oder den Client neu starten. Sonst überlappen sich Zeilen oder es entstehen Lücken.

### Aufbau des Repos

| Pfad | Inhalt |
|---|---|
| `index.html` | die fertige Seite (wird gebaut, nicht von Hand bearbeiten) |
| `src/index.html` | Grundgerüst der Seite; `build.py` fügt Stile und Skripte ein |
| `src/css/` | Stile des Studios, eine Datei pro Bereich (Inspektor, Export, vereinfachte Nachbildung, …) |
| `src/js/` | Logik des Studios, eine Datei pro Bereich; die Reihenfolge steht in `tools/build.py` |
| `src/js/real.js` | Nachbildung des Clients: Darstellung, Navigation, Untersuchen |
| `src/vars.json` | alle Variablen des Clients mit Dark- und Light-Werten |
| `src/i18n/` | englische Übersetzungen (Studio und Client-Oberfläche) |
| `client/` | aufgenommene Client-Ansichten, CSS und Icons (© TeamSpeak, siehe `NOTICE.md`) |
| `fonts/` | lokal eingebundene Schriften |
| `tools/` | Bauen, Aufnehmen, Anonymisieren, Vorschaubilder, Test |

### Seite bauen

Nur Python 3 wird gebraucht.

```bash
python3 tools/build.py
```

Danach `index.html` lokal testen, zum Beispiel mit `python3 -m http.server` und http://localhost:8000 öffnen. Direktes Öffnen per Doppelklick funktioniert nicht, weil der Browser dann die Client-Dateien nicht laden darf.

Der Code in `src/js/` und `src/css/` ist mit [Prettier](https://prettier.io) formatiert (Einstellungen in `.prettierrc.json`). Vor dem Commit `npx prettier --write src` ausführen (braucht Node.js; nur für die Entwicklung, der Build selbst braucht es nicht).

Bei jedem Push auf `main` und jedem Pull Request prüft eine GitHub Action (`.github/workflows/check.yml`), dass die JSON-Dateien gültig sind, der Code formatiert ist, `index.html` zum Build aus `src/` passt, das Skript fehlerfrei geparst wird und `smoke_test.py` durchläuft.

Um beim Arbeiten alle Vorlagen aus der lokalen Kopie auf einmal in TeamSpeak zu installieren: `python3 tools/install_themes.py`. Das ist nur ein Werkzeug für die Entwicklung; zum Benutzen eines Themes reicht der Export aus dem Studio (siehe „Theme im Client installieren“). Das Skript exportiert jede Vorlage, ersetzt ihren Ordner im Extensions-Ordner von TeamSpeak und lässt andere Themes in Ruhe. Was in einem Theme-Ordner mit derselben ID von Hand geändert wurde, geht dabei verloren. Der Ordner wird unter Windows, Linux und macOS selbst gefunden, `--target` setzt ihn von Hand. `--only league splatoon` installiert einzelne Vorlagen, `--list` zeigt ihre IDs. Bei Cyberpunk, League und Minecraft installiert der Spielname oder jede seiner Varianten (z. B. `league-graffiti`) das ganze Paket. Braucht Playwright (siehe unten). Danach TeamSpeak neu starten.

### Nach einem TeamSpeak-Update neu aufnehmen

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

### Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Das Material des TeamSpeak-Clients in `client/` ist © TeamSpeak Systems GmbH und wird mit Genehmigung verwendet, siehe [NOTICE.md](NOTICE.md). TeamSpeak ist eine Marke der TeamSpeak Systems GmbH. Dieses Projekt ist ein Community-Projekt und kein offizielles Produkt der TeamSpeak Systems GmbH.
