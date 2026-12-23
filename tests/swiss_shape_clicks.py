import os
import subprocess
import time
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PORT = 8016
BASE = f"http://127.0.0.1:{PORT}"
SCREEN_DIR = ROOT / "docs" / "browser-smoke"

env = os.environ.copy()
env["PORT"] = str(PORT)
env["MEDLEARN_DB"] = ":memory:"
env["HOST"] = "127.0.0.1"
server = subprocess.Popen(
    ["deno", "run", "-A", "server/main.ts"],
    cwd=ROOT,
    env=env,
    stdout=subprocess.PIPE,
    stderr=subprocess.STDOUT,
    text=True,
)

def wait_for_server():
    import urllib.request
    deadline = time.time() + 20
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(BASE + "/api/health", timeout=1) as response:
                if response.status == 200:
                    return
        except Exception:
            time.sleep(0.25)
    raise AssertionError("server not ready")

animal_map = {
    "SL0039": ("membrane", "الغشاء البلازمي"),
    "SL0191": ("nucleus", "النواة"),
    "SL0173": ("mitochondria", "الميتوكوندريا"),
    "SL0235": ("rough-er", "الشبكة الإندوبلازمية الخشنة"),
    "SL0248": ("smooth-er", "الشبكة الإندوبلازمية الملساء"),
    "SL0132": ("golgi", "جهاز جولجي"),
    "SL0158": ("lysosome", "الجسيم الحالّ"),
    "SL0048": ("centrosome", "الجسم المركزي"),
}

plant_map = {
    "SL0039": ("membrane", "الغشاء البلازمي"),
    "SL0041": ("cell-wall", "الجدار الخلوي"),
    "SL0191": ("nucleus", "النواة"),
    "SL0272": ("vacuole", "الفجوة العصارية المركزية"),
    "SL0049": ("chloroplast", "البلاستيدات الخضراء"),
    "SL0173": ("mitochondria", "الميتوكوندريا"),
    "SL0235": ("rough-er", "الشبكة الإندوبلازمية الخشنة"),
    "SL0132": ("golgi", "جهاز جولجي"),
}

try:
    wait_for_server()
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        page = browser.new_page(viewport={"width": 1536, "height": 900})
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(BASE + "/labs/cell", wait_until="networkidle")
        page.wait_for_selector('[data-cell="animal"] svg', timeout=15000)

        animal_results = {}
        host = page.locator('[data-cell="animal"]')
        host.scroll_into_view_if_needed()
        for sl_id, (structure, label) in animal_map.items():
            shape = host.locator(f'[data-structure="{structure}"]')
            if shape.count() == 0:
                animal_results[label] = {"status": "fail", "reason": "shape ID missing"}
                continue

            shape_count = shape.count()
            tested = 0
            failed = 0
            for i in range(shape_count):
                item = shape.nth(i)
                points = item.evaluate("""el => {
                  const svg = el.ownerSVGElement;
                  const ctm = el.getScreenCTM();
                  const box = el.getBBox();
                  const points = [];
                  if (!ctm || typeof el.isPointInFill !== 'function') return points;
                  for (let gy=0.15; gy<=0.85; gy+=0.20) {
                    for (let gx=0.15; gx<=0.85; gx+=0.20) {
                      const local = new DOMPoint(box.x + box.width*gx, box.y + box.height*gy);
                      if (el.isPointInFill(local)) {
                        const screen = local.matrixTransform(ctm);
                        points.push([screen.x, screen.y]);
                      }
                    }
                  }
                  return points;
                }""")
                if not points:
                    failed += 1
                    continue
                for x, y in points:
                    page.mouse.click(x, y)
                    page.wait_for_timeout(30)
                    title = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
                    if title != label:
                        failed += 1
                    tested += 1
            animal_results[label] = {"status": "pass" if tested > 0 and failed == 0 else "fail", "shapes": shape_count, "tested": tested, "failed": failed}

        before = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
        svg = host.locator("svg")
        box = svg.bounding_box()
        empty_point = page.evaluate("""box => {
          for (let gy=0.10; gy<0.90; gy+=0.05) {
            for (let gx=0.10; gx<0.90; gx+=0.05) {
              const x=box.x+box.width*gx, y=box.y+box.height*gy;
              const el=document.elementFromPoint(x,y);
              if (el && el.closest('svg') && !el.closest('[data-structure]')) return [x,y];
            }
          }
          return null;
        }""", {"x":box["x"],"y":box["y"],"width":box["width"],"height":box["height"]})
        if empty_point:
            page.mouse.click(empty_point[0], empty_point[1])
        page.wait_for_timeout(100)
        after = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
        animal_results["empty-cytoplasm"] = {"status": "pass" if before == after else "fail", "before": before, "after": after}

        page.get_by_role("button", name="خلية نباتية", exact=True).click(force=True)
        page.wait_for_selector('[data-cell="plant"] svg', timeout=15000)

        plant_results = {}
        host = page.locator('[data-cell="plant"]')
        host.scroll_into_view_if_needed()
        for sl_id, (structure, label) in plant_map.items():
            shape = host.locator(f'[data-structure="{structure}"]')
            if shape.count() == 0:
                plant_results[label] = {"status": "fail", "reason": "shape ID missing"}
                continue
            shape_count = shape.count()
            tested = 0
            failed = 0
            for i in range(shape_count):
                item = shape.nth(i)
                points = item.evaluate("""el => {
                  const ctm = el.getScreenCTM();
                  const box = el.getBBox();
                  const points = [];
                  if (!ctm || typeof el.isPointInFill !== 'function') return points;
                  for (let gy=0.15; gy<=0.85; gy+=0.20) {
                    for (let gx=0.15; gx<=0.85; gx+=0.20) {
                      const local = new DOMPoint(box.x + box.width*gx, box.y + box.height*gy);
                      if (el.isPointInFill(local)) {
                        const screen = local.matrixTransform(ctm);
                        points.push([screen.x, screen.y]);
                      }
                    }
                  }
                  return points;
                }""")
                if not points:
                    failed += 1
                    continue
                for x, y in points:
                    page.mouse.click(x, y)
                    page.wait_for_timeout(30)
                    title = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
                    if title != label:
                        failed += 1
                    tested += 1
            plant_results[label] = {"status": "pass" if tested > 0 and failed == 0 else "fail", "shapes": shape_count, "tested": tested, "failed": failed}

        before = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
        svg = host.locator("svg")
        box = svg.bounding_box()
        empty_point = page.evaluate("""box => {
          for (let gy=0.10; gy<0.90; gy+=0.05) {
            for (let gx=0.10; gx<0.90; gx+=0.05) {
              const x=box.x+box.width*gx, y=box.y+box.height*gy;
              const el=document.elementFromPoint(x,y);
              if (el && el.closest('svg') && !el.closest('[data-structure]')) return [x,y];
            }
          }
          return null;
        }""", {"x":box["x"],"y":box["y"],"width":box["width"],"height":box["height"]})
        if empty_point:
            page.mouse.click(empty_point[0], empty_point[1])
        page.wait_for_timeout(100)
        after = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
        plant_results["empty-cytoplasm"] = {"status": "pass" if before == after else "fail", "before": before, "after": after}

        page.screenshot(path=str(SCREEN_DIR / "swiss-shapes-desktop.png"), full_page=False)

        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(BASE + "/labs/cell", wait_until="networkidle")
        page.wait_for_selector('[data-cell="animal"] svg', timeout=15000)
        page.locator('[data-cell="animal"] svg').evaluate("el => el.scrollIntoView({block:'center'})")
        page.wait_for_timeout(300)
        page.screenshot(path=str(SCREEN_DIR / "swiss-shapes-mobile.png"), full_page=False)

        touch_context = browser.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
        touch_page = touch_context.new_page()
        touch_errors = []
        touch_page.on("console", lambda m: touch_errors.append(m.text) if m.type == "error" else None)
        touch_page.goto(BASE + "/labs/cell", wait_until="networkidle")
        touch_page.wait_for_selector('[data-cell="animal"] svg', timeout=15000)
        touch_svg = touch_page.locator('[data-cell="animal"] svg')
        touch_svg.evaluate("el => el.scrollIntoView({block:'center'})")
        touch_page.wait_for_timeout(300)
        nucleus = touch_page.locator('[data-cell="animal"] [data-structure="nucleus"]').first
        nucleus_box = nucleus.bounding_box()
        touch_result = "fail"
        if nucleus_box:
            touch_page.touchscreen.tap(nucleus_box["x"] + nucleus_box["width"]/2, nucleus_box["y"] + nucleus_box["height"]/2)
            touch_page.wait_for_timeout(100)
            title = touch_page.locator(".lab-info-title").inner_text() if touch_page.locator(".lab-info-title").count() else ""
            touch_result = "pass" if title == "النواة" else "fail"

        mobile = page.evaluate("({doc: document.documentElement.scrollWidth, viewport: innerWidth, bottom: document.querySelector('.bottom-nav')?.getBoundingClientRect().toJSON() || null, view: document.querySelector('.lab-canvas')?.getBoundingRect?.() || null})")
        bottom_nav = page.locator(".bottom-nav").bounding_box()
        image_box = page.locator('[data-cell="animal"] svg').bounding_box()
        touch_clearance = bool(bottom_nav and image_box and (image_box["y"] + image_box["height"] <= bottom_nav["y"]))
        browser.close()

        print("ANIMAL_SHAPES " + json.dumps(animal_results, ensure_ascii=False))
        print("PLANT_SHAPES " + json.dumps(plant_results, ensure_ascii=False))
        print("MOBILE " + json.dumps(mobile, ensure_ascii=False))
        print("TOUCH_CLEARANCE " + json.dumps({"bottom_nav": bottom_nav, "diagram": image_box, "clear": touch_clearance}, ensure_ascii=False))
        print("TOUCH_NUCLEUS " + json.dumps({"status": touch_result, "errors": touch_errors}, ensure_ascii=False))
        print("CONSOLE_ERRORS " + json.dumps(errors, ensure_ascii=False))

        if any(v["status"] == "fail" for v in animal_results.values()):
            raise AssertionError("animal SwissBioPics shape click failed")
        if any(v["status"] == "fail" for v in plant_results.values()):
            raise AssertionError("plant SwissBioPics shape click failed")
        if not touch_clearance:
            raise AssertionError("bottom bar overlaps cell diagram")
        if errors:
            raise AssertionError("browser console contains errors")
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()
