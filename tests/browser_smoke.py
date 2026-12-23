import os
import subprocess
import time
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PORT = 8015
BASE = f"http://127.0.0.1:{PORT}"
SCREEN_DIR = ROOT / "docs" / "browser-smoke"
SCREEN_DIR.mkdir(parents=True, exist_ok=True)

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


def wait_for_server(timeout=20):
    import urllib.request

    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(BASE + "/api/health", timeout=1) as response:
                if response.status == 200:
                    return
        except Exception:
            time.sleep(0.25)
    raise AssertionError("server did not become ready")


def assert_no_loading(page):
    page.wait_for_timeout(1000)
    assert "جارٍ تجهيز ميدليرن مصر" not in page.locator("body").inner_text()
    assert page.locator(".lab-canvas").count() > 0


body_parts = {
    "الجهاز الدوري": ["القلب", "الشرايين", "الأوردة", "الشعيرات الدموية"],
    "الجهاز التنفسي": ["الأنف والمجاري الهوائية العلوية", "الرئتان والحويصلات الهوائية", "القصبة الهوائية والشعب الهوائية", "الحجاب الحاجز والقفص الصدري"],
    "الجهاز الهضمي": ["الفم والغدد اللعابية", "المعدة", "الأمعاء الدقيقة", "الأمعاء الغليظة", "الكبد والمرارة والبنكرياس"],
    "الجهاز البولي": ["الكليتان", "الحالبان", "المثانة ومجرى البول", "النفرون (وحدة الكلية الوظيفية)"],
    "الجهاز العصبي": ["الدماغ", "الحبل الشوكي", "الأعصاب الطرفية", "العصبون (الخلية العصبية)"],
}

animal_parts = ["الغشاء البلازمي", "الريبوسومات", "الجسم المركزي", "الشبكة الإندوبلازمية الملساء", "الشبكة الإندوبلازمية الخشنة", "النواة", "الميتوكوندريا", "جهاز جولجي", "الجسيم الحالّ"]
plant_parts = ["الغشاء البلازمي", "الفجوة العصارية المركزية", "البلاستيدات الخضراء", "الميتوكوندريا", "النواة", "الشبكة الإندوبلازمية الخشنة", "جهاز جولجي", "الريبوسومات", "الجدار الخلوي"]

try:
    wait_for_server()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1536, "height": 900})
        console_errors = []
        page.on("console", lambda message: console_errors.append(message.text) if message.type == "error" else None)

        body_pass = {}
        page.goto(BASE + "/labs/body", wait_until="networkidle")
        assert_no_loading(page)
        for system_name, parts in body_parts.items():
            page.get_by_role("button", name=system_name, exact=True).click(force=True)
            page.wait_for_timeout(500)
            passed = []
            failed = []
            for label in parts:
                button = page.locator(f'.licensed-biology-stage button[data-direct-part][aria-label="{label}"]')
                if button.count() == 0:
                    failed.append(label)
                    continue
                button.first.click(force=True)
                page.wait_for_timeout(100)
                title = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
                (passed if title.strip() == label else failed).append(label)
            body_pass[system_name] = {"pass": passed, "fail": failed}
        page.screenshot(path=str(SCREEN_DIR / "body-desktop.png"), full_page=False)

        body_3d = {}
        for system_name in ["الجهاز الدوري", "الجهاز التنفسي", "الجهاز الهضمي", "الجهاز البولي", "الجهاز العصبي"]:
            page.get_by_role("button", name=system_name, exact=True).click(force=True)
            page.wait_for_timeout(300)
            toggle = page.get_by_role("button", name="عرض ثلاثي الأبعاد", exact=True)
            if toggle.count() == 0:
                body_3d[system_name] = "not available"
                continue
            toggle.click(force=True)
            page.wait_for_timeout(12000)
            canvas_count = page.locator(".three-host canvas").count()
            status = page.locator(".three-status").inner_text() if page.locator(".three-status").count() else ""
            body_3d[system_name] = "pass" if canvas_count == 1 and "النموذج جاهز" in status else "fail"
        page.screenshot(path=str(SCREEN_DIR / "3d-desktop.png"), full_page=False)

        cell_pass = {}
        page.set_viewport_size({"width": 1536, "height": 900})
        page.goto(BASE + "/labs/cell", wait_until="networkidle")
        assert_no_loading(page)
        page.get_by_role("button", name="خلية حيوانية", exact=True).click(force=True)
        page.wait_for_timeout(300)
        animal_pass = []
        animal_fail = []
        for label in animal_parts:
            image = page.locator('[data-cell="animal"]:not([hidden]) img.licensed-biology-image')
            image.scroll_into_view_if_needed()
            box = image.bounding_box()
            coords = {
                "الغشاء البلازمي": (0.02, 0.50),
                "الريبوسومات": (0.34, 0.24),
                "الجسم المركزي": (0.14, 0.26),
                "الشبكة الإندوبلازمية الملساء": (0.20, 0.45),
                "الشبكة الإندوبلازمية الخشنة": (0.70, 0.42),
                "النواة": (0.50, 0.50),
                "الميتوكوندريا": (0.25, 0.60),
                "جهاز جولجي": (0.78, 0.66),
                "الجسيم الحالّ": (0.36, 0.78),
            }
            x, y = coords[label]
            page.mouse.click(box["x"] + box["width"] * x, box["y"] + box["height"] * y)
            page.wait_for_timeout(100)
            title = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
            animal_ok = title.strip() == label or (label == "الجسيم الحالّ" and title.strip().startswith(label))
            (animal_pass if animal_ok else animal_fail).append(label)
        cell_pass["animal"] = {"pass": animal_pass, "fail": animal_fail}

        page.goto(BASE + "/labs/cell", wait_until="networkidle")
        assert_no_loading(page)
        page.get_by_role("button", name="خلية نباتية", exact=True).click(force=True)
        page.wait_for_timeout(300)
        plant_pass = []
        plant_fail = []
        for label in plant_parts:
            image = page.locator('[data-cell="plant"]:not([hidden]) img.licensed-biology-image')
            image.scroll_into_view_if_needed()
            box = image.bounding_box()
            coords = {
                "الغشاء البلازمي": (0.08, 0.10),
                "الفجوة العصارية المركزية": (0.32, 0.50),
                "البلاستيدات الخضراء": (0.76, 0.67),
                "الميتوكوندريا": (0.48, 0.70),
                "النواة": (0.66, 0.36),
                "الشبكة الإندوبلازمية الخشنة": (0.78, 0.40),
                "جهاز جولجي": (0.61, 0.75),
                "الريبوسومات": (0.33, 0.19),
                "الجدار الخلوي": (0.02, 0.02),
            }
            x, y = coords[label]
            page.mouse.click(box["x"] + box["width"] * x, box["y"] + box["height"] * y)
            page.wait_for_timeout(100)
            title = page.locator(".lab-info-title").inner_text() if page.locator(".lab-info-title").count() else ""
            (plant_pass if title.strip() == label else plant_fail).append(label)
        cell_pass["plant"] = {"pass": plant_pass, "fail": plant_fail}
        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(BASE + "/labs/cell", wait_until="networkidle")
        assert_no_loading(page)
        page.screenshot(path=str(SCREEN_DIR / "cell-mobile.png"), full_page=False)

        mobile_width = page.evaluate("({doc: document.documentElement.scrollWidth, viewport: innerWidth})")
        assert mobile_width["doc"] <= mobile_width["viewport"], mobile_width

        browser.close()

    print("BODY_DIRECT " + json.dumps(body_pass, ensure_ascii=False))
    print("BODY_3D " + json.dumps(body_3d, ensure_ascii=False))
    print("CELL_DIRECT " + json.dumps(cell_pass, ensure_ascii=False))
    print("MOBILE_WIDTH " + json.dumps(mobile_width, ensure_ascii=False))
    print("CONSOLE_ERRORS " + json.dumps(console_errors, ensure_ascii=False))
    if console_errors:
        raise AssertionError("browser console contained errors")
    if any(v["fail"] for v in body_pass.values()):
        raise AssertionError("a body direct click failed")
    if animal_fail or plant_fail:
        raise AssertionError("a cell direct click failed")
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()
