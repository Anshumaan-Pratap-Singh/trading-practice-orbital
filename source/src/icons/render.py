import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":1024,"height":1024},device_scale_factor=1)
    for n in sys.argv[1:]:
        pg.set_content(f'<html><body style="margin:0;background:transparent">{open(n+".svg").read()}</body></html>'); pg.wait_for_timeout(400)
        pg.screenshot(path=n+".png",omit_background=True,clip={"x":0,"y":0,"width":1024,"height":1024})
    b.close()
