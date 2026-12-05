"""Phat lai chuoi thao tac cuon hoc tu video (motion/gestures.json).

Cach dung:
  python motion/replay.py --dry-run            # chi in ra ke hoach
  python motion/replay.py --appium http://127.0.0.1:4723 --udid <UDID> --bundle com.vng.zalo

Can: pip install Appium-Python-Client  (iOS qua XCUITest/WebDriverAgent).
Mo san man hinh cuoc tro chuyen truoc khi chay.
"""
import argparse
import json
import pathlib
import time

HERE = pathlib.Path(__file__).parent


def load(path):
    data = json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
    return data["gestures"]


def swipe(driver, g):
    from selenium.webdriver.common.actions.action_builder import ActionBuilder
    from selenium.webdriver.common.actions.pointer_input import PointerInput
    from selenium.webdriver.common.actions import interaction

    finger = PointerInput(interaction.POINTER_TOUCH, "finger")
    ab = ActionBuilder(driver, mouse=finger)
    (x0, y0), (x1, y1) = g["from"], g["to"]
    steps = 6  # chia nho de giu van toc deu -> tha tay tao quan tinh (fling)
    step_ms = int(g["drag_s"] * 1000 / steps)
    ab.pointer_action.move_to_location(x0, y0)
    ab.pointer_action.pointer_down()
    for i in range(1, steps + 1):
        ab.pointer_action.pause(step_ms / 1000)
        ab.pointer_action.move_to_location(
            round(x0 + (x1 - x0) * i / steps), round(y0 + (y1 - y0) * i / steps))
    ab.pointer_action.release()
    ab.perform()


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--file", default=HERE / "gestures.json")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--appium", default="http://127.0.0.1:4723")
    p.add_argument("--udid")
    p.add_argument("--bundle", help="bundleId cua app can dieu khien")
    p.add_argument("--speed", type=float, default=1.0, help=">1 = nhanh hon video")
    a = p.parse_args()
    gestures = load(a.file)

    driver = None
    if not a.dry_run:
        from appium import webdriver
        from appium.options.ios import XCUITestOptions
        o = XCUITestOptions()
        if a.udid:
            o.udid = a.udid
        if a.bundle:
            o.bundle_id = a.bundle
        o.no_reset = True
        driver = webdriver.Remote(a.appium, options=o)

    t0 = time.monotonic()
    try:
        for i, g in enumerate(gestures, 1):
            wait = g["t_start_s"] / a.speed - (time.monotonic() - t0)
            if wait > 0:
                time.sleep(wait)
            print(f"[{g['t_start_s']:5.2f}s] #{i:02d} vuot {g['finger']:4s} "
                  f"{g['from']}->{g['to']} trong {g['drag_s']}s ({g['scroll']})")
            if driver:
                swipe(driver, g)
    finally:
        if driver:
            driver.quit()


if __name__ == "__main__":
    main()
