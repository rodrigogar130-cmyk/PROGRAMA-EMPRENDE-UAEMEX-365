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

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            # Chromium puede cancelar la transferencia al cerrar el visor de PDF.
            if not self.path.endswith(".pdf"):
                raise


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

    def test_home_and_six_phases_without_case_studies(self):
        self.page.set_viewport_size({"width": 360, "height": 680})
        self.page.emulate_media(reduced_motion="reduce")
        self.page.goto(self.base)
        self.page.locator("#home .ue-inicio").click()
        expect(self.page.locator("#ue-metodo-titulo")).to_be_focused()
        self.check_width()
        expect(self.page.locator(".ue-ejemplo, #ue-caso, #ue-huerto")).to_have_count(0)
        expect(self.page.locator("#metodologia")).not_to_contain_text("cafetería")
        self.page.locator("#metodologia .ue-principal").click()
        for key in PHASES:
            self.page.locator(f'[data-parada="{key}"]').click()
            self.check_phase(key)
            expect(self.page.locator("#ue-mapa")).not_to_contain_text(
                re.compile(r"caso práctico|cafetería|posible respuesta", re.I)
            )
        self.page.locator("#ue-ver-calendario").click()
        expect(self.page.locator("#ue-calendario")).to_be_visible()

    def test_academy_unit_lead_training(self):
        # Los enlaces compartidos antes del cambio siguen abriendo la fase.
        self.page.goto(f"{self.base}index.html#actividades/academy/caso")
        self.check_phase("academy")
        expect(self.page.locator("#ue-objetivo")).to_contain_text("responsables de las Unidades")
        expect(self.page.locator("#ue-equipo-titulo")).to_contain_text("Seguimiento a los equipos")
        expect(self.page.locator("#ue-apoyo")).not_to_contain_text("Participación estudiantil")
        expect(self.page.locator("#ue-tareas")).to_contain_text("Design Thinking, Lean, Scrum y Finanzas")
        expect(self.page.locator("#ue-tareas")).to_contain_text("Envía tus actividades en PDF")
        expect(self.page.locator('#ue-recursos a[href$="#planeacion-p11"]')).to_be_visible()
        self.page.evaluate("""localStorage.setItem('ue-2027-tareas-v1', '["academy-1","bootcamp-0"]')""")
        self.page.reload()
        expect(self.page.locator("#ue-total")).to_have_text("0 de 3")
        self.page.locator("#ue-tareas input").nth(1).check()
        self.page.reload()
        expect(self.page.locator("#ue-total")).to_have_text("1 de 3")
        self.page.locator("#ue-siguiente").click()
        self.check_phase("bootcamp")
        expect(self.page.locator("#ue-tareas input").first).to_be_checked()
        expect(self.page.locator("#ue-equipo-titulo")).to_have_text("Participación estudiantil")
        self.page.locator("#ue-ver-calendario").click()
        april = self.page.locator("#ue-meses > li").nth(3)
        for word in ["Abril", "responsable", "Moodle", "cuatro cursos"]:
            expect(april).to_contain_text(word)
        self.page.locator("#ue-ver-convocatoria").click()
        expect(self.page.locator(".ue-etapas")).to_contain_text("se capacitan en Moodle")

    def test_nova_academy_audience(self):
        self.page.goto(f"{self.base}index.html#actividades/academy")
        self.page.locator("#ue-preguntar").click()
        chat = self.page.frame_locator("#nova-frame")
        question = chat.locator("#question")
        expect(question).to_have_value(re.compile("Soy responsable.*Moodle"))
        chat.locator("#send").click()
        reply = chat.locator(".assistant").last
        for text in ["responsables de las Unidades", "se capacitan en Moodle", "Finanzas", "PDF"]:
            expect(reply).to_contain_text(text)
        expect(reply.locator(".sources a").first).to_have_attribute(
            "href", "../documentos-2027/index.html#planeacion-p11"
        )
        reply.get_by_text("Ampliar respuesta").click()
        expect(reply).to_contain_text("Seguimiento de tu capacitación")
        for i, prompt in enumerate(["¿Los alumnos también?", "¿Quién entrega los PDF?",
                                    "¿Los estudiantes deben entrar a Moodle?",
                                    "¿Quién se capacita en Moddle?", "¿Qué debo hacer en Emprende Academy?"], 3):
            question.fill(prompt)
            question.press("Enter")
            expect(chat.locator(".assistant")).to_have_count(i)
            expect(reply).to_contain_text("se capacitan en Moodle")
            expect(reply).not_to_contain_text("cafetería")

    def test_desktop_dropdown_and_mobile_focus(self):
        self.page.set_viewport_size({"width": 1280, "height": 780})
        self.page.goto(self.base)
        nav = self.page.locator(".desktop-nav-group").filter(has_text="Unidades de Emprendimiento")
        nav.locator(".desktop-nav-trigger").hover()
        nav.locator('a[href="#actividades/stem"]').click()
        expect(nav.locator(".desktop-dropdown")).to_be_hidden()
        self.page.locator("#ue-ver-mapa").click()
        self.check_phase("inspiration")
        self.page.set_viewport_size({"width": 360, "height": 680})
        self.page.locator("#ham").click()
        self.page.locator('#nav-group-unidades [href="#actividades/stem"]').click()
        expect(self.page.locator("#ue-titulo")).to_be_focused()
        expect(self.page.locator("#sidebar")).to_have_js_property("inert", True)
        self.page.keyboard.press("Tab")
        expect(self.page.locator("#ue-ver-mapa")).to_be_focused()
        self.page.keyboard.press("Enter")
        self.page.locator('[data-parada="bootcamp"]').click()
        tasks = self.page.locator("#ue-ver-tareas")
        expect(tasks).to_contain_text("Bootcamp")
        tasks.click()
        expect(self.page.locator("#ue-ficha")).to_be_focused()
        expect(self.page.locator("#ue-tareas")).to_be_in_viewport()

    def test_nova_method_without_examples(self):
        self.page.goto(f"{self.base}piloto-ai/")
        self.page.locator(".example").filter(has_text="metodología de Emprende").click()
        self.page.locator("#send").click()
        guide = self.page.locator(".assistant").last
        expect(guide).to_contain_text("cinco pasos")
        expect(guide).not_to_contain_text("cafetería")
        expect(guide.locator(".sources a").first).to_have_attribute("href", "../index.html#metodologia")
        guide.get_by_text("Ampliar respuesta").click()
        expect(guide).to_contain_text("Tareas y evidencias por fase")
        expect(guide).not_to_contain_text(re.compile(r"cafetería|caso práctico", re.I))
        for name in PHASES.values():
            expect(guide).to_contain_text(name)

    def test_nova_expand_preserves_context_and_draft(self):
        self.page.goto(f'{self.base}piloto-ai/')
        q = self.page.locator('#question')
        respuestas = self.page.locator('.assistant')
        for text in ['¿Qué establece la Edición STEM?', '¿Cómo se evalúa?', '¿Cómo se evalúa la convocatoria general?']:
            q.fill(text)
            self.page.locator('#send').click()
        expect(respuestas.nth(1)).to_contain_text('Edición STEM')
        expect(respuestas.nth(2)).to_contain_text('55 %')
        q.fill('Mi otro borrador sobre robótica')
        respuestas.nth(1).get_by_text('Ampliar respuesta').click()
        expect(respuestas).to_have_count(4)
        expect(respuestas.last).to_contain_text('Edición STEM')
        expect(respuestas.last).to_contain_text('Antes de convocar')
        expect(respuestas.last).not_to_contain_text('55 %')
        expect(q).to_have_value('Mi otro borrador sobre robótica')
        respuestas.nth(2).get_by_text('Ampliar respuesta').click()
        expect(respuestas.last).to_contain_text('55 %')
        expect(q).to_have_value('Mi otro borrador sobre robótica')

    def test_nova_registration_variants(self):
        self.page.goto(f'{self.base}piloto-ai/')
        for text in ['¿Dónde me registro?', '¿Cómo puedo registrarme?', '¿Cuándo se cierran las inscripciones?', '¿Cuándo cierra la inscripción?', '¿Cómo me puedo registrar en Emprende UAEMéx 365?']:
            self.page.locator('#reset').click()
            self.page.locator('#question').fill(text)
            self.page.locator('#send').click()
            expect(self.page.locator('.assistant')).to_contain_text('fecha de cierre y el enlace de registro están pendientes')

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

    def test_convocatoria_and_pdf(self):
        self.page.goto(f"{self.base}index.html#actividades/convocatoria")
        call = self.page.locator("#ue-convocatoria")
        expect(call).to_be_visible()
        expect(call.locator(".ue-etapas h4")).to_have_text([
            "Etapa I · Febrero a mayo", "Etapa II · Junio a septiembre"
        ])
        expect(call.locator("#ue-aviso-registro")).to_contain_text(
            "fecha de cierre y el enlace de registro están pendientes"
        )
        expect(call.locator(".ue-pesos span")).to_have_text(["55 % proyecto", "45 % equipo"])
        call.locator("summary").click()
        sites = call.locator("#ue-sedes li")
        expect(sites).to_have_count(11)
        expect(sites.first).to_be_visible()
        for site in ["Ciencias de la Conducta", "Ingeniería", "Texcoco", "Temascaltepec"]:
            expect(sites.filter(has_text=site)).to_have_count(1)

        pdf = "Convocatoria_Emprende365_2027.pdf"
        file_url = f"{self.base}documentos-2027/{pdf}"
        library = f"{self.base}documentos-2027/index.html#convocatoria-p1"
        links = call.locator("a").evaluate_all("links => links.map(link => link.href)")
        self.assertIn(file_url, links)
        self.assertIn(library, links)
        with self.page.expect_event(
            "requestfinished", predicate=lambda r: r.url == file_url and r.method == "GET"
        ):
            self.page.goto(library)
        expect(self.page.locator("#viewer")).to_be_visible()
        expect(self.page.locator("#pdfFrame")).to_have_attribute("src", f"{pdf}#page=1")
        expect(self.page.locator("#convocatoria .download")).to_have_attribute("href", pdf)
        with self.page.expect_download() as download:
            self.page.locator("#save").click()
        self.assertEqual(download.value.suggested_filename, pdf)
        self.assertEqual(download.value.path().read_bytes(), (ROOT / "documentos-2027" / pdf).read_bytes())

    def test_stem_guidance_without_examples(self):
        self.page.goto(f"{self.base}index.html#actividades/stem")
        stem = self.page.locator("#ue-stem")
        expect(stem).to_be_visible()
        schools = stem.locator("#ue-planteles li")
        expect(schools).to_have_count(3)
        for name in ["Adolfo López Mateos", "Cuauhtémoc", "Ángel María Garibay Kintana"]:
            expect(schools.filter(has_text=name)).to_have_count(1)
        for term in ["Academia STEAM", "robótica", "Departamento de Unidades", "mecanismos de evaluación"]:
            expect(stem).to_contain_text(term, ignore_case=True)
        expect(stem).not_to_contain_text(re.compile(r"(55|45)\s*%"))
        expect(stem.locator('a[href="documentos-2027/Convocatoria_Emprende365_2027.pdf"]')).to_be_visible()

        expect(stem).not_to_contain_text(re.compile(r"huerto|simulación|ejemplo opcional", re.I))

    def test_convocatoria_and_stem_navigation(self):
        for width in [1440, 390, 320]:
            self.page.set_viewport_size({"width": width, "height": 844})
            self.page.goto(f"{self.base}?ancho={width}#actividades")
            for key in ["convocatoria", "stem"]:
                with self.subTest(width=width, view=key):
                    control = self.page.locator(f"#ue-ver-{key}")
                    expect(control).to_have_accessible_name(re.compile(key, re.I))
                    expect(control).to_be_in_viewport(ratio=1)
                    if width == 1440:
                        control.press("Enter")
                    else:
                        control.click()
                    view = self.page.locator(f"#ue-{key}")
                    expect(view).to_be_visible()
                    expect(control).to_have_attribute("aria-controls", f"ue-{key}")
                    expect(control).to_have_attribute("aria-pressed", "true")
                    expect(self.page).to_have_url(re.compile(f"#actividades/{key}$"))
                    self.check_width()
                    self.assertLessEqual(view.evaluate("el => el.scrollWidth"), width)
                    view.locator(f'button[data-consulta="{key}"]').click()
                    chat = self.page.frame_locator("#nova-frame")
                    expect(chat.locator("#question")).to_have_value(re.compile(key, re.I))
                    expect(chat.locator("#messages")).to_be_empty()
                    chat.locator("#route-map").click()
                    expect(self.page.locator("#nova-window")).to_be_hidden()
                    expect(control).to_be_focused()
                    expect(view).to_be_visible()
                    self.page.locator("#ue-ver-mapa").click()
                    expect(self.page.locator("#ue-mapa")).to_be_visible()

    def test_nova_stem_and_follow_up(self):
        self.page.goto(f"{self.base}index.html#actividades/stem")
        self.page.locator('button[data-consulta="stem"]').click()
        chat = self.page.frame_locator("#nova-frame")
        expect(chat.locator("#question")).to_have_value(re.compile("STEM"))
        chat.locator("#send").click()
        answer = chat.locator(".assistant").last
        for term in ["Edición STEM", "Academia STEAM", "robótica", "Cuauhtémoc",
                     "Adolfo López Mateos", "Garibay Kintana", "mecanismos de evaluación"]:
            expect(answer).to_contain_text(term)
        expect(answer).not_to_contain_text(re.compile(r"(55|45)\s*%"))
        expect(answer).not_to_contain_text(re.compile(r"huerto|simulación", re.I))
        answer.locator(".sources summary").click()
        with self.context.expect_page() as opened:
            answer.locator(".sources a").first.click()
        library = opened.value
        expect(library).to_have_url(f"{self.base}documentos-2027/index.html#convocatoria-p1")
        expect(library.locator("#pdfFrame")).to_have_attribute(
            "src", "Convocatoria_Emprende365_2027.pdf#page=1"
        )
        library.close()
        chat.locator("#question").fill("¿Cómo se evalúa?")
        chat.locator("#question").press("Enter")
        expect(chat.locator(".assistant")).to_have_count(2)
        expect(answer).to_contain_text("Edición STEM")
        expect(answer).not_to_contain_text(re.compile(r"(55|45)\s*%"))
        chat.locator("#question").fill("¿Y en la evaluación general de la convocatoria?")
        chat.locator("#send").click()
        expect(answer).to_contain_text("55 %")
        expect(answer).to_contain_text("45 %")

    def test_nova_bases_and_registration(self):
        self.page.goto(f"{self.base}piloto-ai/")
        cases = [
            ("¿Qué establece la convocatoria 2027?",
             ["hasta cinco integrantes", "dos etapas", "Junio a septiembre", "Enero"]),
            ("¿Cuál es la fecha de cierre del registro?", ["fecha de cierre", "pendientes"]),
            ("¿Qué sedes participan y cómo me registro?", ["Texcoco", "Temascaltepec", "comprobante"]),
            ("¿Qué entregables pide la convocatoria?", ["resumen ejecutivo", "30 días"]),
        ]
        for i, (question, terms) in enumerate(cases, start=1):
            with self.subTest(question=question):
                self.page.locator("#question").fill(question)
                self.page.locator("#send").click()
                replies = self.page.locator(".assistant")
                expect(replies).to_have_count(i)
                for term in terms:
                    expect(replies.last).to_contain_text(term)
                expect(replies.last.locator(".sources a").first).to_have_attribute(
                    "href", "../documentos-2027/index.html#convocatoria-p1"
                )
        self.check_width()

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
        expect(rows.nth(3)).to_contain_text("se capacitan en Moodle")
        expect(guide.locator(".sources a")).to_have_count(7)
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
