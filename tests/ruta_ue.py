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
PLAN = "documentos-2027/Planeacion_Emprende365_2027.pdf"
CALL = "documentos-2027/Convocatoria_Emprende365_2027.pdf"
VIDEO = "Videos/Bootcam_Tecamac.mp4"
PHILOSOPHY = "Filosofía de la Dirección de Desarrollo Empresarial"
CONTEXTUAL_TOPICS = re.compile(
    r"autoempleo|comercializa|reventa|muestra emprendedora|mercado emprendedor|"
    r"qué sostiene tu proyecto|de qué depende su ingreso|antes de presentar los servicios|"
    r"criterio formativo de la DDE|filosofía de la dirección", re.I
)


class StaticSite(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            # Chromium puede cancelar la transferencia al cerrar el visor.
            if not self.path.endswith((".pdf", ".mp4")):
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
        self.mock_errors = []
        self.context = self.browser.new_context(service_workers="block")
        self.addCleanup(self.context.close)
        self.context.route("**/*", self.local_only)
        self.context.on("response", self.check_response)
        self.page = self.context.new_page()
        self.page.set_default_timeout(5000)
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))

    def local_only(self, route):
        request = route.request
        if request.resource_type == "media" and request.url != self.base + VIDEO:
            return route.abort()
        if request.url.startswith(self.base):
            return route.continue_()
        if request.resource_type in ("xhr", "fetch"):
            self.errors.append(f"Solicitud externa inesperada: {request.url}")
        route.abort()

    def check_response(self, response):
        if (self.mock_errors and response.url.endswith("/functions/v1/emprende365-agent")
                and response.status == self.mock_errors[0]):
            self.mock_errors.pop(0)
            return
        if response.status >= 400:
            self.errors.append(f"HTTP {response.status} al cargar {response.url}")

    def tearDown(self):
        self.assertEqual(self.errors, [])
        self.assertEqual(self.mock_errors, [])

    def check_width(self):
        width = self.page.viewport_size["width"]
        self.assertLessEqual(self.page.locator("html").evaluate("el => el.scrollWidth"), width)

    def check_phase(self, key):
        selected = self.page.locator('#actividades [data-parada][aria-pressed="true"]')
        expect(selected).to_be_visible()
        expect(selected).to_have_attribute("data-parada", key)
        expect(self.page.locator("#ue-ficha h3")).to_contain_text(PHASES[key])
        self.check_width()

    def open_viewer(self, link, path, number=1):
        tabs = len(self.context.pages)
        link.click()
        viewer = self.page.locator("dialog#ue-visor")
        expect(viewer).to_be_visible()
        expect(viewer.locator("#ue-cerrar-visor")).to_be_in_viewport()
        expect(viewer.locator("#ue-descargar[download]")).to_have_js_property("href", self.base + path)
        expect(viewer.locator("#ue-original")).to_have_attribute(
            "href", re.compile(rf"^(?:{re.escape(self.base)})?{re.escape(path)}(?:#page=\d+)?$")
        )
        if path.endswith(".pdf"):
            expect(viewer.locator("#ue-pagina")).to_have_value(str(number), timeout=15000)
            expect(viewer.locator("canvas").first).to_be_visible(timeout=15000)
            # Un canvas vacío también puede ser visible mientras carga el documento.
            self.page.wait_for_function("""() => {
                const pdf = document.querySelector('#ue-visor canvas');
                if (!pdf?.width || !pdf.height) return false;
                const ctx = document.createElement('canvas').getContext('2d');
                ctx.drawImage(pdf, 0, 0, 64, 64);
                const pixels = ctx.getImageData(0, 0, 64, 64).data;
                return pixels.some((v, i) => i % 4 === 0 && v !== pixels[0]);
            }""", timeout=15000)
        self.assertEqual(len(self.context.pages), tabs)
        return viewer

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
        expect(self.page.locator(f'#ue-recursos a[href="{PLAN}#page=11"]')).to_be_visible()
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
        expect(self.page.locator("#suggest")).not_to_contain_text(CONTEXTUAL_TOPICS)
        self.page.locator(".example").filter(has_text="metodología de Emprende").click()
        self.page.locator("#send").click()
        guide = self.page.locator(".assistant").last
        expect(guide).to_contain_text("cinco pasos")
        expect(guide).not_to_contain_text("cafetería")
        expect(guide).not_to_contain_text(CONTEXTUAL_TOPICS)
        expect(guide.locator(".sources a").first).to_have_attribute("href", "../index.html#metodologia")
        guide.get_by_text("Ampliar respuesta").click()
        expect(guide).to_contain_text("Tareas y evidencias por fase")
        expect(guide).not_to_contain_text(re.compile(r"cafetería|caso práctico", re.I))
        expect(guide).not_to_contain_text(CONTEXTUAL_TOPICS)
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
                library.goto(f"{self.base}documentos-2027/index.html#{key}")
                expect(library.locator("#viewer")).to_be_visible()
                pdf = library.locator(f"#{key} .download").get_attribute("href")
                self.assertTrue(pdf.startswith("ManualOperativo") and pdf.endswith(".pdf"))
                expect(library.locator("#pdfFrame")).to_have_attribute("src", f"{pdf}#page=1")
                expect(self.page.locator("#ue-manual")).to_have_attribute("href", f"documentos-2027/{pdf}")
                for resource in self.page.locator("#ue-recursos a").all():
                    href = resource.get_attribute("href")
                    self.assertRegex(href, r"^(?:documentos-2027|PDF|Videos)/[^/]+\.(?:pdf|mp4)(?:#page=\d+)?$")
                    self.assertTrue((ROOT / href.split("#")[0]).is_file(), href)

    def test_viewer_page_controls_and_return_to_phase(self):
        self.page.emulate_media(reduced_motion="reduce")
        for width in [1280, 360]:
            with self.subTest(width=width):
                self.page.set_viewport_size({"width": width, "height": 720})
                url = f"{self.base}?ancho={width}#actividades/academy"
                self.page.goto(url)
                task = self.page.locator("#ue-tareas input").first
                task.check()
                link = self.page.locator(f'#ue-recursos a[href="{PLAN}#page=11"]')
                link.evaluate("a => a.scrollIntoView({block: 'center', behavior: 'instant'})")
                before = self.page.evaluate("scrollY")
                viewer = self.open_viewer(link, PLAN, 11)
                number = viewer.locator("#ue-pagina")
                original = viewer.locator("#ue-original")
                expect(original).to_have_js_property("href", self.base + PLAN + "#page=11")
                viewer.locator("#ue-siguiente-pagina").click()
                expect(number).to_have_value("12")
                expect(original).to_have_js_property("href", self.base + PLAN + "#page=12")
                viewer.locator("#ue-anterior-pagina").click()
                expect(number).to_have_value("11")
                number.select_option("1")
                expect(viewer.locator("#ue-anterior-pagina")).to_be_disabled()
                if width == 360:
                    self.page.go_back()
                else:
                    self.page.keyboard.press("Escape")
                expect(viewer).to_be_hidden()
                expect(self.page).to_have_url(url)
                expect(link).to_be_focused()
                expect(task).to_be_checked()
                self.check_phase("academy")
                self.page.wait_for_function("y => Math.abs(scrollY - y) <= 1", arg=before)

    def test_viewer_manual_download_and_video(self):
        self.page.goto(f"{self.base}index.html#actividades/bootcamp")
        manual = self.page.locator("#ue-manual")
        path = "documentos-2027/ManualOperativoEmprende365_BC_V3.pdf"
        viewer = self.open_viewer(manual, path)
        with self.page.expect_download() as download:
            viewer.locator("#ue-descargar").click()
        self.assertEqual(download.value.path().read_bytes(), (ROOT / path).read_bytes())
        viewer.locator("#ue-cerrar-visor").click()
        expect(manual).to_be_focused()
        link = self.page.locator(f'#ue-recursos a[href="{VIDEO}"]')
        viewer = self.open_viewer(link, VIDEO)
        video = viewer.locator("video")
        expect(video).to_be_visible()
        expect(video).to_have_js_property("controls", True)
        expect(video).to_have_js_property("paused", True)
        expect(video).to_have_js_property("currentSrc", self.base + VIDEO)
        if video.evaluate("""v => v.canPlayType('video/mp4; codecs="avc1.42E01E"')"""):
            self.page.wait_for_function("document.querySelector('#ue-visor video').videoWidth > 0")
        viewer.locator("#ue-cerrar-visor").click()
        expect(viewer).to_be_hidden()
        expect(link).to_be_focused()
        self.check_phase("bootcamp")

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
        method = self.page.locator("#metodologia")
        expect(method).not_to_contain_text(CONTEXTUAL_TOPICS)
        expect(method.locator('.ue-criterio, [data-consulta="criterio"], a[href*="campana.html"]')).to_have_count(0)
        expect(method.locator(".ue-metodo li")).to_have_count(5)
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

        link = call.locator(f'a[href="{CALL}"]').first
        viewer = self.open_viewer(link, CALL)
        viewer.locator("#ue-cerrar-visor").click()
        expect(link).to_be_focused()
        expect(sites.first).to_be_visible()

        # La biblioteca conserva su visor y su descarga independientes.
        pdf = Path(CALL).name
        library = call.locator('a[href="documentos-2027/index.html#convocatoria-p1"]')
        expect(library).to_be_visible()
        with self.page.expect_event(
            "requestfinished", predicate=lambda r: r.url == self.base + CALL and r.method == "GET"
        ):
            self.page.goto(library.evaluate("link => link.href"))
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
        source = answer.locator(".sources a").first
        expect(source).to_have_attribute("href", "../documentos-2027/index.html#convocatoria-p1")
        viewer = self.open_viewer(source, CALL)
        viewer.locator("#ue-cerrar-visor").click()
        expect(self.page.locator("#nova-window")).to_be_visible()
        expect(self.page.locator("#ue-stem")).to_be_visible()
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
        references = self.page.locator(".assistant").last.locator(".sources")
        references.locator("summary").click()
        with self.context.expect_page() as opened:
            references.locator("a").first.click()
        library = opened.value
        expect(library).to_have_url(f"{self.base}documentos-2027/index.html#convocatoria-p1")
        expect(library.locator("#pdfFrame")).to_have_attribute("src", Path(CALL).name + "#page=1")
        library.close()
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

    def test_nova_guide_on_provider_failure_and_retry(self):
        # Un fallo con ocho resultados de búsqueda no debe atribuirle ocho citas a NOVA.
        requests = []
        self.mock_errors = [503, 504, 502]
        replies = [
            (503, {"provider_status": 503, "sources": [{"title": "Sin usar"}] * 8}),
            (200, {"kind": "institutional", "answer": "Respuesta recuperada"}),
            (504, {"provider_status": 504, "sources": [{"title": "Sin usar"}] * 8}),
            (502, {"provider_status": 429, "error": "Cuota agotada"}),
        ]

        def agent(route):
            requests.append(route.request.post_data_json)
            status, data = replies.pop(0)
            route.fulfill(status=status, json=data, headers={"Access-Control-Allow-Origin": "*"})

        self.page.route("**/functions/v1/emprende365-agent", agent)
        self.page.set_viewport_size({"width": 360, "height": 800})
        self.page.goto(f"{self.base}index.html#actividades/hackathon")
        self.page.locator("#ue-preguntar").click()
        chat = self.page.frame_locator("#nova-frame")
        question = chat.locator("#question")
        question.fill("Crea una lista de verificación para el Hackathon")
        chat.locator("#send").click()
        first = chat.locator(".assistant").first
        expect(first).to_contain_text("Guía del mapa 2027")
        expect(first).to_contain_text("Marzo · Hackathon")
        source = first.locator(".sources a")
        expect(source).to_have_count(1)
        expect(source).to_be_visible()
        viewer = self.open_viewer(source, "documentos-2027/ManualOperativoEmprende365_Hack_V3.pdf", 2)
        viewer.get_by_role("button", name="Volver a NOVA").click()
        expect(viewer).to_be_hidden()
        expect(source).to_be_focused()

        retry = first.get_by_text("Reintentar consulta")
        question.fill("Borrador")
        retry.click()
        expect(question).to_have_value("Borrador")
        self.assertEqual(len(requests), 1)
        question.fill("")
        retry.click()
        last = chat.locator(".assistant").last
        expect(last).to_contain_text("Respuesta recuperada")
        self.assertEqual(requests[0], requests[1])

        question.fill("Compara el Hackathon con el Bootcamp")
        chat.locator("#send").click()
        last.get_by_text("Ver guía de las seis fases").click()
        expect(last.locator(".sources")).to_have_count(0)
        expect(chat.locator("#route-guide")).to_have_js_property("open", True)
        self.assertEqual(len(requests[-1]["turns"]), 1)
        question.fill("Prepara el programa del Hackathon")
        chat.locator("#send").click()
        expect(last).to_contain_text("Cuota agotada")
        expect(last.locator("button")).to_have_count(0)

    def test_nova_filosofia_contextual_y_transicion(self):
        self.page.set_viewport_size({"width": 360, "height": 800})
        self.page.goto(self.base + "index.html#metodologia")
        self.check_width()
        self.page.locator("#nova-launcher").click()
        chat = self.page.frame_locator("#nova-frame")
        expect(chat.locator("#suggest")).to_be_visible()
        expect(chat.locator("#suggest")).to_contain_text("Unidad de Emprendimiento")
        expect(chat.locator("#suggest")).not_to_contain_text(CONTEXTUAL_TOPICS)
        expect(chat.locator("#messages")).to_be_empty()
        q = chat.locator("#question")
        expect(q).to_have_value("")
        q.fill("¿Cómo distingo comercialización, autoempleo y emprendimiento para orientar a mi equipo?")
        chat.locator("#send").click()
        reply = chat.locator(".assistant").last
        for word in ("pueden coexistir", "modelo de negocio", "costos e ingresos", "Inspiration Days"):
            expect(reply).to_contain_text(word)
        reply.locator(".sources summary").click()
        source = reply.locator(".sources a").filter(has_text=PHILOSOPHY)
        expect(source).to_have_attribute("href", "../ruta-2027/campana.html#guia")
        expect(reply.locator('.sources a[href*="#metodologia"]')).to_have_count(0)
        with self.context.expect_page() as popup:
            source.click()
        guide = popup.value
        expect(guide).to_have_url(self.base + "ruta-2027/campana.html#guia")
        expect(guide.locator("#guia")).to_be_visible()
        guide.close()
        q.fill("Mi borrador")
        reply.get_by_role("button", name="Trabajo por mi cuenta").click()
        expect(reply).to_contain_text("a la vez emprender")
        expect(q).to_have_value("Mi borrador")
        reply.get_by_role("button", name="Estoy construyendo un modelo de negocio").click()
        expect(reply).to_contain_text("quién se encarga")
        reply.get_by_role("button", name="Ya tengo un prototipo").click()
        expect(reply).to_contain_text("Prueba tu propuesta")
        reply.locator(".nova-paso a").click()
        self.check_phase("bootcamp")
        expect(self.page.locator("#nova-window")).to_be_hidden()
        self.page.locator("#nova-launcher").click()
        expect(q).to_have_value("Mi borrador")
        self.assertEqual(len(self.context.pages), 1)

    def test_nova_orienta_proyectos_desde_su_actividad_actual(self):
        for fase, actividad, claves in [
            ("inspiration", "Nuestro proyecto consiste solo en la reventa de productos.",
             ("comercialización", "modelo de negocio", "hipótesis")),
            ("hackathon", "Nuestro proyecto es solo de autoempleo. Ofrecemos servicios por cuenta propia.",
             ("autoempleo", "emprender", "costos", "ingresos")),
        ]:
            with self.subTest(fase=fase):
                self.page.goto(f"{self.base}index.html?prueba={fase}#actividades")
                self.page.locator("#nova-launcher").click()
                chat = self.page.frame_locator("#nova-frame")
                chat.locator("#question").fill(actividad)
                chat.locator("#send").click()
                reply = chat.locator(".assistant").last
                for clave in claves:
                    expect(reply.locator(".answer-content")).to_contain_text(clave, ignore_case=True)
                expect(reply.locator(".sources")).to_contain_text(PHILOSOPHY)
                reply.locator(".nova-paso a").click()
                expect(self.page.locator("#nova-window")).to_be_hidden()
                self.check_phase(fase)
                self.assertEqual(len(self.context.pages), 1)

    def test_nova_ventas_y_validacion(self):
        self.page.goto(self.base + "piloto-ai/")
        replies = self.page.locator(".assistant")
        q = self.page.locator("#question")

        def ask(text):
            count = replies.count()
            q.fill(text)
            self.page.locator("#send").click()
            expect(replies).to_have_count(count + 1)
            expect(replies.last.locator(".answer-content")).to_contain_text("Emprende UAEMéx 365")
            return replies.last

        venta = ask("Compro productos para revender, ¿eso ya es emprender?")
        expect(venta).to_contain_text("comercialización")
        expect(venta).to_contain_text("modelo de negocio")
        for pregunta in ["¿Y si las hago yo?", "¿Y si las compro?"]:
            respuesta = ask(pregunta)
            expect(respuesta).to_contain_text("comercialización")
            expect(respuesta).to_contain_text("hipótesis")
        muestra = ask("¿Es un bazar la Muestra Emprendedora?")
        expect(muestra).to_contain_text("sin datos personales")
        expect(muestra).to_contain_text("sin comprar")
        expect(muestra).to_contain_text("Bootcamp")
        expect(ask("¿Me cobran?")).to_contain_text("Confirma las condiciones")
        mercado = ask("¿Qué aprendo en el Mercado Emprendedor?")
        mercado.get_by_text("Ampliar respuesta").click()
        expect(replies.last).to_contain_text("Bitácora sugerida")
        expect(ask("¿Cómo distingo el autoempleto del emprendimiento?")).to_contain_text("Autoempleo")
        # Cambiar de tema debe dejar atrás la filosofía aunque la pregunta
        # empiece como una continuación de la conversación anterior.
        pasos = ask("¿Qué sigue en la metodología de Emprende UAEMéx 365?")
        expect(pasos).to_contain_text("cinco pasos")
        expect(pasos).not_to_contain_text(CONTEXTUAL_TOPICS)
        metodo = ask("¿Cómo explico la metodología de Emprende 365 a las Unidades de Emprendimiento?")
        expect(metodo).to_contain_text("cinco pasos")
        expect(metodo).not_to_contain_text(CONTEXTUAL_TOPICS)
        expect(metodo.locator('.sources a[href*="campana.html"]')).to_have_count(0)

    def test_campana_para_responsables(self):
        kit = self.page
        kit.set_viewport_size({"width": 320, "height": 700})
        kit.goto(self.base + "ruta-2027/campana.html")
        expect(kit.locator("#piezas .lamina")).to_have_count(6)
        expect(kit.locator("#codigo")).to_have_attribute("href", re.compile("#metodologia$"))
        self.assertLessEqual(kit.locator("html").evaluate("el => el.scrollWidth"), 320)
        with kit.expect_download() as download:
            kit.locator(".guardar").last.click()
        png = download.value.path().read_bytes()
        self.assertEqual(png[1:4], b"PNG")
        self.assertEqual(int.from_bytes(png[16:20], "big"), 1080)
        self.assertEqual(int.from_bytes(png[20:24], "big"), 1350)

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
