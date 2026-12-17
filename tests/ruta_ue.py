"""Pruebas locales de la ruta 2027. Requiere Playwright y Chromium.

python -m pip install playwright
python -m playwright install chromium
python tests/ruta_ue.py
"""

import re
import shutil
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
PHASES = {
    "inspiration": "Inspiration Days",
    "hackathon": "Hackathon",
    "academy": "Emprende Academy",
    "bootcamp": "Bootcamp",
    "alineacion": "Alineación DDE",
    "pasarela": "Pasarela de Negocios",
}
MONTHS = "enero febrero marzo abril mayo junio julio agosto septiembre".split()


class StaticSite(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class RutaUE(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        httpd = ThreadingHTTPServer(("127.0.0.1", 0), partial(StaticSite, directory=ROOT))
        Thread(target=httpd.serve_forever, daemon=True).start()
        cls.addClassCleanup(httpd.server_close)
        cls.addClassCleanup(httpd.shutdown)
        cls.base = f"http://127.0.0.1:{httpd.server_port}/"
        pw = sync_playwright().start()
        cls.addClassCleanup(pw.stop)
        cls.browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.errors = []
        self.context = self.browser.new_context(service_workers="block")
        self.addCleanup(self.context.close)
        self.context.route("**/*", self.local_only)
        self.context.on("response", self.check_response)
        self.page = self.context.new_page()
        self.page.set_default_timeout(5000)
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))

    def local_only(self, route):
        request = route.request
        if request.resource_type == "media":
            return route.abort()
        if request.url.startswith(self.base):
            return route.continue_()
        if request.resource_type in ("xhr", "fetch"):
            self.errors.append(f"Solicitud externa inesperada: {request.url}")
        route.abort()

    def check_response(self, response):
        if response.status >= 400:
            self.errors.append(f"HTTP {response.status} al cargar {response.url}")

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def check_width(self):
        width = self.page.viewport_size["width"]
        self.assertLessEqual(self.page.locator("html").evaluate("el => el.scrollWidth"), width)

    def check_phase(self, key):
        selected = self.page.locator('#actividades [data-parada][aria-pressed="true"]')
        expect(selected).to_be_visible()
        expect(selected).to_have_attribute("data-parada", key)
        expect(self.page.locator("#ue-ficha h3")).to_contain_text(PHASES[key])
        self.check_width()

    def test_deep_links_and_manuals(self):
        library = self.context.new_page()
        for key in PHASES:
            with self.subTest(phase=key):
                self.page.goto(f"{self.base}index.html#actividades/{key}")
                self.check_phase(key)
                url = self.page.locator("#ue-manual").evaluate("link => link.href")
                self.assertEqual(url, f"{self.base}documentos-2027/index.html#{key}")
                library.goto(url)
                expect(library.locator("#viewer")).to_be_visible()
                pdf = library.locator(f"#{key} .download").get_attribute("href")
                self.assertTrue(pdf.startswith("ManualOperativo") and pdf.endswith(".pdf"))
                expect(library.locator("#pdfFrame")).to_have_attribute("src", f"{pdf}#page=1")

    def test_map_and_calendar(self):
        for width, height in [(1440, 900), (390, 844), (320, 640)]:
            with self.subTest(width=width):
                self.page.set_viewport_size({"width": width, "height": height})
                self.page.goto(f"{self.base}?ancho={width}")
                if width >= 1025:
                    nav = self.page.locator(".desktop-nav-group").filter(has_text="Unidades de Emprendimiento")
                    nav.locator(".desktop-nav-trigger").click()
                else:
                    self.page.locator("#ham").click()
                    self.page.locator('[aria-controls="nav-group-unidades"]').click()
                    nav = self.page.locator("#nav-group-unidades")
                nav.locator('[data-section="actividades"]').click()
                self.check_phase("inspiration")
                for key in PHASES:
                    self.page.locator(f'#actividades [data-parada="{key}"]').click()
                    self.check_phase(key)
                self.page.locator("#ue-ver-calendario").click()
                calendar = self.page.locator("#ue-calendario")
                expect(calendar).to_be_visible()
                rows = calendar.locator("#ue-meses > li")
                expect(rows).to_have_count(len(MONTHS))
                for i, month in enumerate(MONTHS):
                    expect(rows.nth(i)).to_contain_text(month, ignore_case=True)
                self.check_width()
                calendar.locator('a[href="#actividades/bootcamp"]').click()
                self.check_phase("bootcamp")
                expect(self.page.locator("#ue-tareas")).to_contain_text("Demo Day")

    def test_method_and_checklist(self):
        self.page.emulate_media(reduced_motion="reduce")
        self.page.goto(f"{self.base}index.html#metodologia")
        expect(self.page.locator(".ue-metodo li")).to_have_count(5)
        self.page.locator('#metodologia a[href="#actividades/bootcamp"]').press("Enter")
        self.check_phase("bootcamp")
        expect(self.page.locator("#ue-animar")).to_have_attribute("aria-label", "Reanudar animación")
        first_task = self.page.locator("#ue-tareas input").first
        first_task.check()
        expect(self.page.locator("#ue-total")).to_have_text("1 de 3")
        self.page.locator("#ue-siguiente").click()
        self.check_phase("alineacion")
        expect(self.page.locator("#ue-estado")).to_be_visible()
        expect(first_task).not_to_be_checked()
        self.page.locator("#ue-anterior").click()
        self.page.reload()
        self.check_phase("bootcamp")
        expect(first_task).to_be_checked()

    def test_nova_overview_and_downloads(self):
        self.page.goto(f"{self.base}piloto-ai/")
        self.page.locator("#question").fill(
            "¿Cuál es la ruta de trabajo de las Unidades de Emprendimiento en 2027, "
            "mes a mes de enero a septiembre? Indica las seis fases y dónde se ubica el Demo Day."
        )
        self.page.locator("#send").click()
        guide = self.page.locator("#messages .assistant")
        expect(guide).to_contain_text("cinco pasos")
        expect(guide).to_contain_text("seis fases de febrero a julio")
        expect(guide).to_contain_text("Demo Day es la presentación final del Bootcamp")
        rows = guide.locator("tbody tr")
        expect(rows).to_have_count(len(MONTHS))
        for index, month in enumerate(MONTHS):
            expect(rows.nth(index)).to_contain_text(month, ignore_case=True)
        expect(rows.first).to_contain_text("Convocatoria y capacitación")
        expect(rows.last).to_contain_text("Impulso TUAEMéx")
        expect(rows.last).to_contain_text("premiación")
        expect(guide.locator(".sources a")).to_have_count(5)
        for button in [".word", ".excel"]:
            with self.page.expect_download() as file:
                guide.locator(button).click()
            with ZipFile(file.value.path()) as archive:
                contents = b"".join(archive.read(k) for k in archive.namelist() if k.endswith(".xml"))
                for name in ["Convocatoria", "Demo Day", "Septiembre", "premiación"]:
                    self.assertIn(name.encode(), contents)
        guide.get_by_text("Ampliar respuesta").click()
        expect(self.page.locator(".assistant").last).to_contain_text("Evidencias por fase")

    def test_free_questions_and_network_failure(self):
        # Sustituye únicamente el servicio de respuestas. No consume la cuota real.
        requests = []

        def agent(route):
            requests.append(route.request.post_data_json)
            if len(requests) == 1:
                route.fulfill(json={"answer": "Respuesta de prueba", "kind": "institutional",
                                     "sources": []}, headers={"Access-Control-Allow-Origin": "*"})
            else:
                route.abort()

        self.page.route("**/functions/v1/emprende365-agent", agent)
        self.page.goto(f"{self.base}index.html#actividades/hackathon")
        self.page.locator("#ue-preguntar").click()
        chat = self.page.frame_locator("#nova-frame")
        question = chat.locator("#question")
        expect(question).to_have_value(re.compile("Hackathon"))
        custom = "¿Cuáles son las fases de Scrum en Emprende Academy 2027?"
        question.fill(custom)
        chat.locator("#send").click()
        expect(chat.locator(".assistant")).to_contain_text("Respuesta de prueba")
        self.assertEqual(requests[0]["question"], custom)
        question.press("Escape")
        expect(self.page.locator("#nova-window")).to_be_hidden()
        self.page.locator("#ue-preguntar").click()
        expect(question).to_have_value(re.compile("Hackathon"))
        chat.locator("#send").click()
        failure = chat.locator(".assistant").last
        expect(failure).to_contain_text("No se pudo conectar")
        expect(failure).to_contain_text("Marzo · Hackathon")
        expect(failure).to_contain_text("Reintentar consulta")
        self.assertEqual(requests[1]["turns"][0]["question"], custom)

    def test_nova_draft(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.page.goto(f"{self.base}index.html#actividades/bootcamp")
        self.page.locator("#ue-preguntar").click()
        chat = self.page.frame_locator("#nova-frame")
        question = chat.locator("#question")
        expect(question).to_have_value(re.compile("bootcamp", re.I))
        draft = "Mi pregunta sin enviar"
        question.fill(draft)
        self.page.locator("#nova-close").click()
        self.page.locator('[data-parada="academy"]').click()
        self.page.locator("#ue-preguntar").click()
        expect(chat.locator("#route-conflict")).to_be_visible()
        expect(question).to_have_value(draft)
        expect(chat.locator("#messages")).to_be_empty()
        chat.locator("#route-map").click()
        expect(self.page.locator("#nova-window")).to_be_hidden()
        self.check_phase("academy")


if __name__ == "__main__":
    unittest.main(verbosity=2)
