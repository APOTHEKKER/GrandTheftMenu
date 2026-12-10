<div align="center">

# 📖 Installation & Anleitung

So bringst du **GrandTheftMenu** auf deine PS5 und benutzt es.

[⬅️ Zurück zur Übersicht](../README.md) &nbsp;·&nbsp; [Alle Funktionen](FEATURES.md) &nbsp;·&nbsp; [Changelog](../CHANGELOG.md)

</div>

---

## ✅ Voraussetzungen

| | |
|---|---|
| 🎮 **Konsole** | PS5 oder PS5 Pro mit Jailbreak |
| 📦 **ELF-Loader** | Ein laufender ELF-Loader, der Payloads auf **Port `9021`** annimmt (z. B. der von etaHEN oder `elfldr` aus dem ps5-payload-dev-Projekt) |
| 💿 **Spiel** | **GTA VI, Version 01.002.001**, Title-ID **`PPSA38500`** |
| 💻 **PC / Handy** | Ein Programm, das eine Datei an die PS5 sendet (z. B. ein Payload-Sender, `netcat` oder PS5Upload) |
| 🌐 **Netzwerk** | PS5 und PC im selben Netzwerk. Die IP-Adresse der PS5 findest du unter *Einstellungen → Netzwerk → Verbindungsstatus* |

> ⚠️ Andere Spielversionen werden **nicht** unterstützt. Das Menü erkennt den Spielstand nicht und kann dann nicht starten oder das Spiel abstürzen lassen.

---

## ⬇️ 1. Herunterladen

Öffne die **[Releases](https://github.com/APOTHEKKER/GrandTheftMenu/releases/latest)** und lade **`GTM_Loader.elf`** herunter.

<details>
<summary>Welche Datei brauche ich?</summary>

| Datei | Wann |
|---|---|
| **`GTM_Loader.elf`** | Normalfall. Enthält ViceTuner und startet das Menü automatisch im Story-Modus |
| `GTM.elf` | Du willst ViceTuner nicht oder startest ihn selbst. Erst senden, wenn der Story-Modus geladen ist |
| `GTM_Classic_Loader.elf` / `GTM_Classic.elf` | Gleiche Funktionen, klassisches Design (ein Panel, Vorschau links) |

Sende immer nur **eine** dieser Dateien.

</details>

---

## 📤 2. An die PS5 senden

1. Schalte die PS5 ein und starte den **Jailbreak** und den **ELF-Loader**.
2. Bleib auf dem **Startbildschirm**. GTA VI darf **noch nicht** laufen.
3. Sende `GTM_Loader.elf` an **`<IP-deiner-PS5>:9021`**.

<details>
<summary>Beispiel mit netcat (Linux / macOS / WSL)</summary>

```sh
nc -q 1 192.168.178.50 9021 < GTM_Loader.elf
```

`192.168.178.50` durch die IP deiner PS5 ersetzen.

</details>

<details>
<summary>Beispiel mit PowerShell (Windows)</summary>

```powershell
$ip = "192.168.178.50"   # IP deiner PS5
$c = New-Object Net.Sockets.TcpClient($ip, 9021)
$s = $c.GetStream(); $b = [IO.File]::ReadAllBytes("GTM_Loader.elf")
$s.Write($b, 0, $b.Length); $s.Close(); $c.Close()
```

</details>

---

## 🎮 3. Spiel starten

1. Starte **GTA VI**.
2. Lade einen **Story-Spielstand**.
3. Etwa **2 Sekunden** nach dem Laden startet das Menü von selbst.
4. Öffne es mit **R3 + Touchpad-Klick**.

Das Menü startet auch bei jedem späteren Start von GTA VI automatisch, solange die PS5 nicht neu gestartet oder in den Ruhemodus versetzt wurde. Danach `GTM_Loader.elf` einfach erneut senden.

---

## 🕹️ Bedienung

| Taste | Funktion |
|---|---|
| **R3 + Touchpad-Klick** | Menü öffnen / schließen |
| **L1 / R1** | Kategorie wechseln (Spieler, Waffen, Fahrzeuge …) |
| **Steuerkreuz ↑ / ↓** | Zeile wählen |
| **✕** | Bestätigen, Schalter umlegen, Untermenü öffnen |
| **◯** | Zurück (auf der obersten Ebene: Menü schließen) |
| **Steuerkreuz ← / →** | Werte und Auswahlen ändern |
| **Steuerkreuz →** auf einer Funktion | Zeigt die Tasten dieser Funktion (z. B. No-Clip, Freecam, Tiersteuerung) |
| **L2 / R2** | In langen Listen zum nächsten Buchstaben springen |
| **Steuerkreuz ← 1 Sekunde halten** | Alle Mods auf einmal ausschalten |

**Gut zu wissen**

- Unter jeder Zeile steht, was die Funktion macht.
- Funktionen wie *Alle Waffen geben* oder *Fahrzeug sprengen* musst du **zweimal** drücken.
- Einträge mit **(exp)** sind experimentell.
- Eine Mission aus *Missionen* startest du, indem du sie **zweimal innerhalb von 4 Sekunden** wählst. Danach mit *Wiederholte Mission zurücksetzen* den alten Stand herstellen.
- Der **Story-Tausch** im Model Changer wirkt erst, nachdem du einen Spielstand geladen hast.

<details>
<summary>Tasten der Sonderfunktionen</summary>

| Funktion | Tasten |
|---|---|
| **No-Clip** | Linker Stick bewegen · L1 / R1 runter / hoch · L3 halten = schneller |
| **Supersprung** | ◻ springen |
| **Freecam** | R3 + ← an/aus · Sticks bewegen/umsehen · L1 / R1 runter / hoch · L2 / R2 langsamer / schneller · ↑ / ↓ doppelte / halbe Geschwindigkeit |
| **Ego-Perspektive** | R3 + → Ansicht wechseln |
| **Gyro-Zielen** | L2 halten und Controller neigen |
| **Ohne Kleidung** | ↓ + R3 Kleidung aus / an |
| **Tiersteuerung** | R2 angreifen · ◻ springen / abheben · Linker Stick in der Luft lenken · ◻ halten = steigen · ✕ halten = schneller · ◯ landen / Angriff abbrechen · L1 Vogelkot |

</details>

---

## ⚙️ Einstellungen & Sprache

- **Sprache, Farben, FPS-Anzeige:** im Menü unter *Info & Anzeige*. Sprachen: Deutsch und Englisch.
- **Anzeigemodus:** Stimmen die Farben des Menüs nicht (z. B. Rot und Blau vertauscht), stelle *Anzeigemodus* auf **Auto**.
- Das Menü speichert seine Einstellungen auf der PS5 unter **`/data/GTM`**.

### ViceTuner (nur mit `GTM_Loader.elf`)

FPS, Auflösung, 120 Hz, Frame Generation, Wetter-Fix, FOV und Ultrawide stellt **ViceTuner** ein:

- im Browser: **`http://<IP-deiner-PS5>:6160`**
- im Spiel: Menü → *Patches* → **Versteckte Einstellungen** einschalten, dann *Einstellungen → PATCHES* im Spielmenü

Beide Wege zeigen immer dieselben Werte. ViceTuner speichert in `/data/vicetuner/config.txt`.

---

## 🛠️ Probleme lösen

| Problem | Lösung |
|---|---|
| Menü erscheint nicht | Spielversion prüfen (**01.002.001**). Den Loader **vor** dem Spielstart senden. Warten, bis der Story-Modus ganz geladen ist |
| Meldung *ALREADY RUNNING* / Menü kommt nach erneutem Senden nicht | Das Menü läuft schon und lässt sich nicht zweimal laden. GTA VI beenden und neu starten: Der Loader startet das Menü dann von selbst wieder |
| Farben falsch | *Info & Anzeige → Anzeigemodus* auf **Auto** |
| Eine Funktion stört | Steuerkreuz ← 1 Sekunde halten schaltet alle Mods aus |
| Absturz | Spiel neu starten. Die Protokolle `/data/GTM.log`, `/data/GTM/loader.log` und `/data/vicetuner/vicetuner.log` helfen bei einem Fehlerbericht |

Fehler gefunden? Öffne ein **[Issue](https://github.com/APOTHEKKER/GrandTheftMenu/issues)** und hänge möglichst `/data/GTM.log` an.

---

## 🗑️ Entfernen

Das Menü installiert nichts dauerhaft. Es ist nach einem Neustart der PS5 weg.
Um auch die Einstellungen zu löschen, entferne auf der PS5 die Ordner **`/data/GTM`** und **`/data/vicetuner`** (z. B. per FTP).

---

<div align="center">

[⬅️ Zurück zur Übersicht](../README.md)

</div>
