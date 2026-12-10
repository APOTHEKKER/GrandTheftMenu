# ViceTuner change (GPL-3.0)

`GTM_Loader.elf` contains **[ViceTuner v2.1.1](https://github.com/HSgod/ps5-fpsunlocker-gta6/releases/tag/v2.1.1)** by [HSgod](https://github.com/HSgod).
ViceTuner is licensed under the **GNU General Public License v3.0** (see [`LICENSE`](LICENSE)).

## What was changed

Only the built-in **web interface** (the HTML page inside the ELF). ViceTuner's program code is unchanged.

The page now also takes over settings that were changed elsewhere (in the **PATCHES** tab of the game's settings).
Without this change it would show old values and write them back on the next save.

## Rebuild it yourself

1. ViceTuner v2.1.1's source code and release ELF are available here: https://github.com/HSgod/ps5-fpsunlocker-gta6/releases/tag/v2.1.1
2. Apply the change:

```sh
python3 patch_vicetuner.py ViceTuner_v2.1.1.bin ViceTuner_GTM.bin page.html
```

`page.html` is optional and then contains the changed page for viewing.

SHA-256 of the original ELF used:
`8378200a9e42f173d530dd6a0f5ba1970518712f2a8f32e0c2dc1cb53661e639`

The script `patch_vicetuner.py` is licensed under the GPL-3.0 as well.
