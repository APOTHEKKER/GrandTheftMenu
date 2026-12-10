#!/usr/bin/env python3
"""loader/ViceTuner_v2.1.1.bin (the release ELF) -> the one the loader starts: only its web page is changed.

ViceTuner's page asks for the status every second, but reads the settings out of it only when it is opened.
Now it also takes over single settings that were changed somewhere else (our tab in the game's settings).
Otherwise it would show old values, and its next "save" would send them all back. The page has a fixed size in
the ELF, so long names are shortened to make room and the rest is filled with blanks.

Usage: python3 scripts/patch_vicetuner.py in.bin out.bin [page.html]
"""
import sys

# A setting of the new status that is different from the last status, and from what the page shows.
SYNC = ("if(!full&&!state.drag){const p=state.srv||j;state.srv=j;let c=0;"
        "const d=(a,b,s)=>{for(const k in a)if(a[k]!==b[k]&&s[k]!==a[k]){s[k]=a[k];c=1;}};"
        "d(j.config,p.config,state.config);d(j.sliders,p.sliders,state.sliders);d(j.camera,p.camera,state.camera);"
        "for(const k of ['preset','lod_lock','sky_fix','quality_lock'])d({[k]:j[k]},p,state);"
        "if(c){renderPerf();renderVis();renderSliders();renderCam();}}")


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


def main(src, dst, page=None):
    d = open(src, "rb").read()
    a = d.index(b"<!DOCTYPE html>")
    b = d.index(b"</html>", a) + len(b"</html>\n")
    assert b - a == 31193 and d[b - 1:b] == b"\n"          # sizeof VT_UI_HTML: the length it sends
    new = patch(d[a:b].decode("utf-8")).encode("utf-8")
    assert len(new) <= b - a, "%d bytes too long" % (len(new) - (b - a))
    new = new[:-1] + b" " * (b - a - len(new)) + b"\n"
    open(dst, "wb").write(d[:a] + new + d[b:])
    if page:
        open(page, "wb").write(new)
    print("ViceTuner page changed, %d bytes left" % (b - a - len(new.rstrip()) - 1))


if __name__ == "__main__":
    main(*sys.argv[1:])
