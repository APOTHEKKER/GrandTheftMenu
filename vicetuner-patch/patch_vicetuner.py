#!/usr/bin/env python3
"""loader/ViceTuner_v2.2.0.bin (the release ELF) -> the one the loader starts: its web page is changed, and its
"Minigame Mode" shortcut (L1 + R1 + D-pad down = 30 FPS) is switched off. Nothing else.

Web page: ViceTuner's page asks for the status every second, but reads the settings out of it only when it is opened.
Now it also takes over single settings that were changed somewhere else (our tab in the game's settings).
Otherwise it would show old values, and its next "save" would send them all back. The page has a fixed size in
the ELF, so long names are shortened to make room and the rest is filled with blanks.

Shortcut (user decision 2026-12-10, ViceTuner 2.2.0 src/vt/vt_bridge.c and src/fg/fg_host.c):
- vt_bridge_poll: "if (g_io.write_mem && g_st.cfg.fps > 30u) { read buttons, L1+R1+Down -> 30 FPS ... }"
  is compiled as "cmp [g_st.cfg.fps], 0x1f; jb <after the block>". The jb becomes a jmp: the block never runs,
  so the buttons are never read and the FPS cap is never changed by them.
- try_hook_pad_shortcut (only reached through the hook_pad_fn pointer): the first bytes become "return 1".
  ViceTuner then counts the hook as done and never puts its own stub into the game's scePadReadState GOT slot
  (it only fed the shortcut). With frame generation on, its FG runtime still reads the pad for ATW as before.

Usage: python3 scripts/patch_vicetuner.py in.bin out.bin [page.html]
"""
import sys

# A setting of the new status that is different from the last status, and from what the page shows.
SYNC = ("if(!full&&!state.drag){const p=state.srv||j;state.srv=j;let c=0;"
        "const d=(a,b,s)=>{for(const k in a)if(a[k]!==b[k]&&s[k]!==a[k]){s[k]=a[k];c=1;}};"
        "d(j.config,p.config,state.config);d(j.sliders,p.sliders,state.sliders);d(j.camera,p.camera,state.camera);"
        "for(const k of ['preset','lod_lock','sky_fix','quality_lock'])d({[k]:j[k]},p,state);"
        "if(c){renderPerf();renderVis();renderSliders();renderCam();}}")

# File offset = address + 0x4000 (.text: address 0, file offset 0x4000). (offset, old bytes, new bytes, what)
CODE = [
    # 0xa440: cmp DWORD PTR [rip+0x61d79],0x1f (g_st.cfg.fps) / 0xa447: jb 0xa5c2  ->  jmp 0xa5c2 ; nop
    (0xE447, "0f8275010000", "e97601000090", "vt_bridge_poll: skip the L1+R1+Down 30 FPS block"),
    # 0x8050: push rbp / mov rbp,rsp / push r15  ->  mov eax,1 ; ret
    (0xC050, "554889e54157", "b801000000c3", "try_hook_pad_shortcut: return 1 without hooking the pad"),
]
CODE_CONTEXT = {0xE447: (0xE440, "833d791d06001f")}  # the compare in front of the jb


def patch(html):
    def sub(a, b, count=1):
        nonlocal html
        assert html.count(a) == count, (a, html.count(a))
        html = html.replace(a, b)

    sub("if(full){state.preset=j.preset;", SYNC + "if(full){state.srv=j;state.preset=j.preset;")
    sub("loadStatus(true);\nsetInterval(", "onpointerdown=()=>{state.drag=1};onpointerup=onpointercancel=()=>{state.drag=0};\nloadStatus(true);\nsetInterval(")
    html = html.replace("document.getElementById(", "$i(").replace("document.createElement(", "$c(")
    sub("<script>\n", "<script>\nconst $i=x=>document.getElementById(x),$c=x=>document.createElement(x);\n")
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
    assert b - a == 31908 and d[b - 1:b] == b"\n"          # sizeof VT_UI_HTML of ViceTuner 2.2.0: the length it sends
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
