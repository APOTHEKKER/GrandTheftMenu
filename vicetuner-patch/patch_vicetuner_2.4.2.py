#!/usr/bin/env python3
"""loader/ViceTuner_v2.4.2.bin (the release ELF) -> the one the loader starts: its web page is changed, and its
"DualSense Shortcuts" (L1 + R1 + D-pad) are switched off. Nothing else.

Web page: ViceTuner's page asks for the status every second, but reads the settings out of it only when it is opened.
Now it also takes over single settings that were changed somewhere else (our tab in the game's settings).
Otherwise it would show old values, and its next "save" would send them all back. The page has a fixed size in
the ELF, so long names are shortened to make room and the rest is filled with blanks. The page's own
"DualSense Shortcuts" switch is taken out: the code below makes it do nothing.

Shortcuts (user decision 2026-12-10, kept for 2.4.2; src/vt/vt_bridge.c and src/fg/fg_host.c): ViceTuner reads
L1 + R1 + D-pad / R3 with L2/R2 released (30 FPS minigame mode, ReShade preset, FrameGen mode, live render scale).
Our menu opens with L3 + R3 + L1 + R1, so they stay off, all of them:
- vt_bridge_poll: "if (g_io.write_mem && g_st.cfg.shortcuts)": the je after "cmp [cfg.shortcuts], 0" becomes a jmp.
- try_hook_pad_shortcut: "return 1" at its start, so no stub goes into the game's scePadReadState GOT slot,
  the slot our own cave hooks (Offsets::GOT_scePadReadState).
The page's "DualSense Shortcuts" switch and its card of combos are cut out, so it cannot promise them.

Usage: python3 scripts/patch_vicetuner.py in.bin out.bin [page.html]
"""
import re
import sys

# A setting of the new status that is different from the last status, and from what the page shows.
SYNC = ("if(!full&&!state.drag){const p=state.srv||j;state.srv=j;let c=0;"
        "const d=(a,b,s)=>{for(const k in a)if(a[k]!==b[k]&&s[k]!==a[k]){s[k]=a[k];c=1;}};"
        "d(j.config,p.config,state.config);d(j.sliders,p.sliders,state.sliders);d(j.camera,p.camera,state.camera);"
        "for(const k of ['preset','lod_lock','sky_fix','quality_lock'])d({[k]:j[k]},p,state);"
        "if(c){renderAllCfg();renderVis();renderSliders();renderCam();}}")

# File offset = address + 0x4000 (.text: address 0, file offset 0x4000). (offset, old bytes, new bytes, what)
# Symbols of the release ELF: vt_bridge_poll 0xccb6, try_hook_pad_shortcut 0x96f1.
CODE = [
    # 0xcf48: je 0xd0ac (past the whole shortcut block)  ->  nop ; jmp 0xd0ac
    (0x10F48, "0f845e010000", "90e95e010000", "vt_bridge_poll: skip the shortcut block"),
    # 0x96f1: push rbp / mov rbp,rsp / push r15  ->  mov eax,1 ; ret
    (0xD6F1, "554889e54157", "b801000000c3", "try_hook_pad_shortcut: return 1 without hooking the pad"),
]
CODE_CONTEXT = {0x10F48: (0x10F41, "833ddc72060000")}  # cmp [g_st.cfg.shortcuts], 0 in front of the je
PAGE_LEN = 43130  # sizeof VT_UI_HTML of ViceTuner 2.4.2: the length it sends


def patch(html):
    def sub(a, b, count=1):
        nonlocal html
        assert html.count(a) == count, (a, html.count(a))
        html = html.replace(a, b)

    def cut(start, end):
        nonlocal html
        assert html.count(start) == 1, start
        a = html.index(start)
        html = html[:a] + html[html.index(end, a):]

    # What the code patch makes pointless: the card of combos and the switch (this also makes room).
    cut('  <div class="sec">\n    <div class="sec-h"><span class="sec-t">DualSense In-Game Shortcuts',
        '  <div class="sec">\n    <div class="sec-h"><span class="sec-t">Support &amp; Config Sharing')
    html, n = re.subn(r",\n  \{k:'shortcuts',[^\n]*\}(?=\n\];)", "", html)
    assert n == 1, "shortcuts switch"
    sub("if(full){\n      state.preset=j.preset;", SYNC + "if(full){state.srv=j;\n      state.preset=j.preset;")
    sub("loadStatus(true);\nsetInterval(", "onpointerdown=()=>{state.drag=1};onpointerup=onpointercancel=()=>{state.drag=0};\nloadStatus(true);\nsetInterval(")
    return html


def patch_code(d):
    d = bytearray(d)
    for off, old, new, what in CODE:
        old, new = bytes.fromhex(old), bytes.fromhex(new)
        assert len(old) == len(new)
        assert bytes(d[off:off + len(old)]) == old, "%s: unexpected bytes %s" % (what, d[off:off + len(old)].hex())
        if off in CODE_CONTEXT:
            at, ctx = CODE_CONTEXT[off]
            assert bytes(d[at:at + len(ctx) // 2]) == bytes.fromhex(ctx), what
        d[off:off + len(new)] = new
        print("ViceTuner code: " + what)
    return bytes(d)


def main(src, dst, page=None):
    d = open(src, "rb").read()
    a = d.index(b"<!DOCTYPE html>")
    b = d.index(b"</html>", a) + len(b"</html>\n")
    assert b - a == PAGE_LEN and d[b - 1:b] == b"\n"
    new = patch(d[a:b].decode("utf-8")).encode("utf-8")
    assert len(new) <= b - a, "%d bytes too long" % (len(new) - (b - a))
    new = new[:-1] + b" " * (b - a - len(new)) + b"\n"
    out = patch_code(d[:a] + new + d[b:])
    assert len(out) == len(d)
    open(dst, "wb").write(out)
    if page:
        open(page, "wb").write(new)
    print("ViceTuner page changed, %d bytes left" % (b - a - len(new.rstrip()) - 1))


if __name__ == "__main__":
    main(*sys.argv[1:])
