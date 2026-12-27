"""Serve the portfolio over HTTP so Chrome handles downloads as on Pages."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


def check(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 970},
                            reduced_motion="reduce", accept_downloads=True)
    page.goto(url)
    assert page.evaluate("document.documentElement.scrollWidth") == width
    for link in page.locator('a[href^="#"]').all():
        assert page.locator(link.get_attribute("href")).count() == 1
    for i in (2, 1, 0):
        page.locator(".switches button").nth(i).click()
        assert page.locator("#drawing text").count() == 3
        assert ("SurfaceFlinger", "DRM/KMS", "DSI")[i] in page.inner_text("#layer")
        page.locator("#choices button").nth(i).click()
        assert page.locator(".bar").count() == 2
        assert ("17 ms", "three valid", "16 ms")[i] in page.inner_text("#finding")
    page.locator("#theme").click()
    assert page.locator("html.light").count()
    with page.expect_download() as download:
        page.locator("a[download]").click()
    assert download.value.path().read_bytes() == Path("Anil-Prajapati-Resume.pdf").read_bytes()
    print(width, "layout, links, controls and download passed", flush=True)
    page.close()


with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for width in (1440, 1024, 768, 390, 320):
            check(browser, f"http://127.0.0.1:{server.server_port}/", width)
        browser.close()
    server.shutdown()
