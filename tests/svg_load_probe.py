import os, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
env = os.environ.copy()
env.update({"PORT":"8017","MEDLEARN_DB":":memory:","HOST":"127.0.0.1"})
server = subprocess.Popen(["deno","run","-A","server/main.ts"], cwd=root, env=env)
try:
    deadline=time.time()+20
    while time.time()<deadline:
        try:
            with urllib.request.urlopen("http://127.0.0.1:8017/api/health",timeout=1):
                break
        except Exception:
            time.sleep(.25)
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        page=browser.new_page(viewport={"width":1536,"height":900})
        errors=[]
        page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None)
        page.goto("http://127.0.0.1:8017/labs/cell",wait_until="networkidle")
        page.wait_for_timeout(3000)
        print("LOADING", page.locator("text=جارٍ تجهيز ميدليرن مصر").count())
        print("HOSTS", page.locator("[data-svg]").count())
        print("SVGS", page.locator("[data-svg] svg").count())
        print("STATUS", page.locator(".swiss-loading").all_inner_texts())
        print("ERRORS", errors)
        browser.close()
finally:
    server.terminate()
