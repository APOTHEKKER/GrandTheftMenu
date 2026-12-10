# ViceTuner changes (GPL-3.0)

`GTM_Loader.elf` contains **[ViceTuner v2.2.0](https://github.com/HSgod/ps5-fpsunlocker-gta6/releases/tag/v2.2.0)** by [HSgod](https://github.com/HSgod).
ViceTuner is licensed under the **GNU General Public License v3.0** (see [`LICENSE`](LICENSE)).

## What was changed

1. **Web interface** (the HTML page inside the ELF): the page now also takes over settings that were changed elsewhere
   (in the **PATCHES** tab of the game's settings). Without this change it would show old values and write them back
   on the next save.
2. **"Minigame Mode" shortcut switched off** (L1 + R1 + D-pad down = 30 FPS). Two small code changes:
   - `vt_bridge_poll` (file offset `0xE447`): the jump that skips the shortcut block when the FPS cap is 30 now always
     skips it (`jb` → `jmp`). The buttons are never read and the FPS cap is never changed by them.
   - `try_hook_pad_shortcut` (file offset `0xC050`): returns 1 right away (`mov eax,1; ret`), so ViceTuner no longer
     hooks `scePadReadState` just for this shortcut. Frame generation's ATW still reads the controller as before.

Everything else in ViceTuner is unchanged.

## Rebuild it yourself

1. ViceTuner v2.2.0's source code and release ELF are available here: https://github.com/HSgod/ps5-fpsunlocker-gta6/releases/tag/v2.2.0
2. Apply the changes:

```sh
python3 patch_vicetuner.py ViceTuner_v2.2.0.elf ViceTuner_GTM.bin page.html
```

`page.html` is optional and then contains the changed page for viewing. The script checks every byte it replaces and
stops if the input is not the expected release.

SHA-256 of the original ELF used:
`8a3ddf04cc24740feee3da2be12aae299b74ce308fcb3d97ab1fde409b9d9b46`

The script `patch_vicetuner.py` is licensed under the GPL-3.0 as well.
