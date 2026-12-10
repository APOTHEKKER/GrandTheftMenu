# ViceTuner-Änderung (GPL-3.0)

`GTM_Loader.elf` enthält **[ViceTuner v2.1.1](https://github.com/HSgod/ps5-fpsunlocker-gta6/releases/tag/v2.1.1)** von [HSgod](https://github.com/HSgod).
ViceTuner steht unter der **GNU General Public License v3.0** (siehe [`LICENSE`](LICENSE)).

## Was geändert wurde

Nur die eingebaute **Weboberfläche** (die HTML-Seite im ELF). Der Programmcode von ViceTuner ist unverändert.

Die Seite übernimmt jetzt auch Einstellungen, die an anderer Stelle geändert wurden (im Tab **PATCHES** der Spieleinstellungen).
Ohne die Änderung würde sie alte Werte zeigen und beim nächsten Speichern zurückschreiben.

## Selbst nachbauen

1. Den Quelltext und die Release-ELF von ViceTuner v2.1.1 gibt es hier: https://github.com/HSgod/ps5-fpsunlocker-gta6/releases/tag/v2.1.1
2. Die Änderung anwenden:

```sh
python3 patch_vicetuner.py ViceTuner_v2.1.1.bin ViceTuner_GTM.bin page.html
```

`page.html` ist optional und enthält danach die geänderte Seite zum Ansehen.

SHA-256 der verwendeten Original-ELF:
`8378200a9e42f173d530dd6a0f5ba1970518712f2a8f32e0c2dc1cb53661e639`

Das Skript `patch_vicetuner.py` steht ebenfalls unter der GPL-3.0.
