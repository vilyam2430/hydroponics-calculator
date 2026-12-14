"""Browser smoke tests for the isolated soil-module preview."""
import functools
import http.server
import os
import re
import threading
import sys
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "preview-soil")
PORT = 8766

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args, **kwargs):
        pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORT}/"
fails = []

def check(name, condition, detail=""):
    print(("PASS " if condition else "FAIL ") + name + (f" -> {detail}" if detail and not condition else ""))
    if not condition:
        fails.append(name)

def number(locator):
    raw = locator.inner_text().replace("\u00a0", " ").replace(" ", "")
    m = re.search(r"-?\d+(?:[.,]\d+)?", raw)
    if not m:
        raise AssertionError(f"No number in {raw!r}")
    return float(m.group(0).replace(",", "."))

def open_soil(page):
    page.evaluate("switchTab('soil')")
    page.wait_for_selector("#soilAutoPlan")
    page.wait_for_selector("#soilRecipeProduct")

with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    for lang, path, expected in [
        ("uk", "", "Комплексне добриво"),
        ("ru", "ru/", "Комплексное удобрение"),
        ("en", "en/", "Compound fertilizer"),
        ("fr", "fr/", "Engrais composé"),
        ("de", "de/", "Mehrnährstoffdünger"),
        ("es", "es/", "Fertilizante compuesto"),
    ]:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e, bucket=errors: bucket.append(str(e)))
        page.goto(BASE + path)
        page.wait_for_function("typeof switchTab === 'function' && typeof renderSoilModule === 'function' && document.readyState === 'complete'")
        page.evaluate("localStorage.clear()")
        page.reload()
        page.wait_for_function("typeof switchTab === 'function' && typeof renderSoilModule === 'function'")
        open_soil(page)
        check(f"[{lang}] document language", page.evaluate("document.documentElement.lang") == lang)
        check(f"[{lang}] soil module opens", page.is_visible("#soilModule") and page.is_visible("#soilAutoPlan"))
        option = page.locator('#soilRecipeProduct option[value="npk"]').inner_text()
        check(f"[{lang}] fertilizer name translated", expected in option, option)
        check(f"[{lang}] no duplicate composition editor", page.locator("[data-comp]").count() == 0)
        check(f"[{lang}] no JS runtime errors", not errors, errors[:3])
        page.close()

    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE)
    page.wait_for_function("typeof switchTab === 'function' && typeof renderSoilModule === 'function'")
    page.evaluate("localStorage.clear()")
    page.reload()
    open_soil(page)

    # NPK 15-5-15: pot, active growth, 10 L -> 2.00 g at 30 mg/L N.
    page.select_option("#soilStage", "2")
    page.select_option("#soilRecipeProduct", "npk")
    page.select_option("#soilRecipePlace", "pot")
    page.fill("#soilRecipeWater", "10")
    page.fill("#soilRecipeGrams", "10")
    check("NPK pot dose is 2 g / 10 L", abs(number(page.locator(".soil-recipe-big").nth(0)) - 2.0) < 0.01,
          page.locator(".soil-recipe-big").nth(0).inner_text())
    check("NPK inverse water volume is 50 L / 10 g", abs(number(page.locator(".soil-recipe-big").nth(1)) - 50.0) < 0.01,
          page.locator(".soil-recipe-big").nth(1).inner_text())
    metrics = page.locator(".soil-auto-metric").all_inner_texts()
    check("NPK concentration includes N 30 mg/L", any("N" in x and "30" in x for x in metrics), metrics)
    check("NPK oxide-to-element conversion is displayed", any("P" in x for x in metrics) and any("K" in x for x in metrics), metrics)

    # Open ground uses 40 mg/L N; stage 2 multiplier is 1.
    page.select_option("#soilRecipePlace", "ground")
    check("Open-ground dose uses 40 ppm N", abs(number(page.locator(".soil-recipe-big").nth(0)) - (40 / 15)) < 0.02,
          page.locator(".soil-recipe-big").nth(0).inner_text())

    # Manufacturer dilution rate overrides the provisional N target.
    page.fill("#soilPackageGrams", "5")
    page.fill("#soilPackageLitres", "10")
    page.fill("#soilRecipeWater", "20")
    check("Package rate controls mass for 20 L", abs(number(page.locator(".soil-recipe-big").nth(0)) - 10.0) < 0.01,
          page.locator(".soil-recipe-big").nth(0).inner_text())
    check("Package rate calculates water for available mass", abs(number(page.locator(".soil-recipe-big").nth(1)) - 20.0) < 0.01,
          page.locator(".soil-recipe-big").nth(1).inner_text())
    page.fill("#soilPackageLitres", "")
    check("Partial package rate asks for both values",
          "Вкажіть обидва значення" in page.inner_text("#soilRecipeResult") or "Enter both" in page.inner_text("#soilRecipeResult"),
          page.inner_text("#soilRecipeResult")[:180])

    # Nitrogen-free fertilizer requires package instructions.
    page.select_option("#soilRecipeProduct", "sop")
    page.fill("#soilPackageGrams", "")
    page.fill("#soilPackageLitres", "")
    check("N-free fertilizer does not invent an N-based dose",
          "без азоту" in page.inner_text("#soilRecipeResult") or "requires N" in page.inner_text("#soilRecipeResult"),
          page.inner_text("#soilRecipeResult")[:180])
    page.fill("#soilPackageGrams", "2")
    page.fill("#soilPackageLitres", "10")
    page.fill("#soilRecipeWater", "20")
    check("N-free fertilizer follows package dilution", abs(number(page.locator(".soil-recipe-big").nth(0)) - 4.0) < 0.01,
          page.locator(".soil-recipe-big").nth(0).inner_text())
    k_metrics = page.locator(".soil-auto-metric").all_inner_texts()
    check("Potassium sulfate reports elemental K concentration",
          any("K" in x and "83" in x for x in k_metrics), k_metrics)

    # Add a custom fertilizer with secondary and micronutrient composition.
    page.fill("#soilPackageGrams", "")
    page.fill("#soilPackageLitres", "")
    page.select_option("#soilRecipePlace", "pot")
    page.click("#soilAddFertilizer")
    check("Custom fertilizer form opens", page.is_visible("#soilNewFertilizer"))
    page.fill("#soilNewFertName", "Test compound")
    page.fill('[data-new-comp="n"]', "12")
    page.fill('[data-new-comp="p2o5"]', "8")
    page.fill('[data-new-comp="k2o"]', "6")
    page.fill('[data-new-comp="b"]', "0.05")
    page.click("#soilSaveFertilizer")
    check("Custom fertilizer is saved and selected",
          page.locator("#soilRecipeProduct").input_value() == "user:0")
    check("Custom fertilizer calculates from its saved NPK composition",
          abs(number(page.locator(".soil-recipe-big").nth(0)) - 5.0) < 0.02,
          page.locator(".soil-recipe-big").nth(0).inner_text())
    custom_metrics = page.locator(".soil-auto-metric").all_inner_texts()
    check("Custom micronutrient concentration is displayed",
          any("B" in x and ("0.13" in x or "0,13" in x) for x in custom_metrics), custom_metrics)
    check("Custom micronutrient safety warning is shown",
          "Мікроелементи" in page.inner_text("#soilRecipeResult") or "Micronutrients" in page.inner_text("#soilRecipeResult"))

    # Button appearance: green fill plus the animated neon border.
    page.click("#soilAddFertilizer")
    add_style = page.locator("#soilAddFertilizer").evaluate("(e)=>({bg:getComputedStyle(e).backgroundImage,anim:getComputedStyle(e).animationName})")
    save_style = page.locator("#soilSaveFertilizer").evaluate("(e)=>({bg:getComputedStyle(e).backgroundImage,anim:getComputedStyle(e).animationName})")
    check("Add fertilizer button keeps green fill and neon animation",
          "conic-gradient" in add_style["bg"] and "profileNeonOrbit" in add_style["anim"], add_style)
    check("Save fertilizer button matches add-button treatment",
          "conic-gradient" in save_style["bg"] and "profileNeonOrbit" in save_style["anim"], save_style)

    saved = page.evaluate("JSON.parse(localStorage.getItem('soil_module_v1') || '{}')")
    check("Custom fertilizer and recipe persist in isolated storage",
          len(saved.get("userFertilizers", [])) == 1 and saved.get("recipe", {}).get("product") == "user:0")
    page.reload()
    open_soil(page)
    check("Custom fertilizer survives reload",
          page.locator("#soilRecipeProduct").input_value() == "user:0")
    check("Saved custom fertilizer still calculates",
          abs(number(page.locator(".soil-recipe-big").nth(0)) - 5.0) < 0.02,
          page.locator(".soil-recipe-big").nth(0).inner_text())

    # Mobile viewport: no horizontal overflow and key actions remain usable.
    mobile = context.new_page()
    mobile.set_viewport_size({"width": 390, "height": 844})
    mobile.goto(BASE)
    mobile.wait_for_function("typeof switchTab === 'function' && typeof renderSoilModule === 'function'")
    open_soil(mobile)
    overflow = mobile.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("Mobile soil view has no horizontal scroll", overflow <= 1, overflow)
    check("Mobile add-fertilizer action is visible", mobile.is_visible("#soilAddFertilizer"))
    mobile.close()

    # Alternate preview entrypoints must load without JS errors.
    for filename in ["mobile-tabs.html", "soil-dose-preview.html"]:
        alt = context.new_page()
        alt.set_viewport_size({"width": 390, "height": 844})
        alt_errors = []
        alt.on("pageerror", lambda e, bucket=alt_errors: bucket.append(str(e)))
        alt.goto(BASE + filename)
        alt.wait_for_function("typeof switchTab === 'function' && typeof renderSoilModule === 'function'")
        open_soil(alt)
        check(f"{filename} loads soil module without JS errors", not alt_errors, alt_errors[:3])
        alt.close()

    check("Main preview has no uncaught JavaScript errors", not errors, errors[:5])
    browser.close()

srv.shutdown()
print(f"\nSOIL PREVIEW FAILURES: {len(fails)}")
sys.exit(1 if fails else 0)
