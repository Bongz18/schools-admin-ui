"""Makes the printable 2027 school calendar (public/zimbabwe-school-calendar-2027.pdf and its preview image).

Run again if the Ministry changes a date, after updating TERMS here, lib/schoolCalendar.ts and the guide:
  python3 scripts/make-school-calendar.py CASLON.woff2 HANKEN.woff2
Needs: pip install playwright, and Google Chrome. Checks its own school-day counts against the Ministry's.
"""
import base64, calendar, pathlib, sys
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
Y = 2027
TERMS = [("Term 1", date(Y, 1, 12), date(Y, 3, 25), 52), ("Term 2", date(Y, 5, 4), date(Y, 8, 5), 67), ("Term 3", date(Y, 9, 7), date(Y, 12, 2), 62)]
HOLIDAYS = [
    (date(Y, 1, 1), "New Year's Day"), (date(Y, 2, 21), "National Youth Day"), (date(Y, 2, 22), "Youth Day holiday"),
    (date(Y, 3, 26), "Good Friday"), (date(Y, 3, 27), "Easter Saturday"), (date(Y, 3, 29), "Easter Monday"),
    (date(Y, 4, 18), "Independence Day"), (date(Y, 4, 19), "Independence holiday"), (date(Y, 5, 1), "Workers' Day"),
    (date(Y, 5, 25), "Africa Day"), (date(Y, 8, 9), "Heroes' Day"), (date(Y, 8, 10), "Defence Forces Day"),
    (date(Y, 9, 15), "Munhumutapa Day"), (date(Y, 12, 22), "National Unity Day"), (date(Y, 12, 25), "Christmas Day"),
    (date(Y, 12, 26), "Boxing Day"), (date(Y, 12, 27), "Boxing Day holiday"),
]
off = {d for d, _ in HOLIDAYS}
school, edge = set(), set()
for name, start, end, official in TERMS:
    days = [start + timedelta(i) for i in range((end - start).days + 1)]
    days = [d for d in days if d.weekday() < 5 and d not in off]
    assert len(days) == official, (name, len(days), official)
    school |= set(days); edge |= {start, end}

font = lambda p: base64.b64encode(pathlib.Path(p).read_bytes()).decode()
logo = font(ROOT / "public/logo-mark.png")
short = lambda d: f"{d.strftime('%a')} {d.day} {d.strftime('%b')}"

months = ""
for m in range(1, 13):
    cells = "".join(f"<i>{x}</i>" for x in "MTWTFSS")
    weeks = calendar.Calendar(0).monthdatescalendar(Y, m)
    weeks += [None] * (6 - len(weeks))
    for w in weeks:
        for d in w or [None] * 7:
            if d is None or d.month != m: cells += "<b></b>"; continue
            c = "edge" if d in edge else "off" if d in off else "in" if d in school else ""
            cells += f'<b class="{c}">{d.day}</b>'
    months += f'<div class="m"><h3>{calendar.month_name[m]}</h3><div class="g">{cells}</div></div>'

terms = "".join(f'<div class="t"><h2>{n}</h2><p><span>Opens</span>{short(s)}</p><p><span>Closes</span>{short(e)}</p><small>{k} school days</small></div>' for n, s, e, k in TERMS)
hol = "".join(f"<li><b>{short(d)}</b> {n}</li>" for d, n in HOLIDAYS)

html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Zimbabwe School Calendar 2027</title><style>
@font-face{{font-family:C;src:url(data:font/woff2;base64,{font(sys.argv[1])})}}
@font-face{{font-family:H;font-weight:100 900;src:url(data:font/woff2;base64,{font(sys.argv[2])})}}
@page{{size:A4;margin:0}}*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:210mm;height:297mm;padding:11mm 13mm 9mm;font-family:H;color:#0f2a22;background:#fff;-webkit-print-color-adjust:exact;display:flex;flex-direction:column}}
header{{display:flex;justify-content:space-between;align-items:center;border-bottom:.4mm solid #a9824a;padding-bottom:4mm}}
h1{{font:400 27pt/1 C}}header p{{font-size:10.5pt;color:#55655f;margin-top:1.5mm}}
.brand{{display:flex;align-items:center;gap:2.5mm;font:400 15pt C}}.brand img{{width:11mm}}
.terms{{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin:5mm 0}}
.t{{border:.3mm solid #cdbb9b;border-radius:3mm;padding:3mm 4mm}}h2{{font:400 15pt C;margin-bottom:1mm}}
.t p{{font-size:11.5pt;font-weight:650;line-height:1.45}}.t span{{display:inline-block;width:14mm;font-weight:400;color:#55655f}}small{{font-size:9.5pt;color:#55655f}}
.year{{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm 6mm;flex:1}}
h3{{font:400 13pt C;margin-bottom:.8mm}}.g{{display:grid;grid-template-columns:repeat(7,1fr);gap:.5mm;text-align:center;font-size:9pt}}
.g i{{font-style:normal;font-size:7.5pt;color:#6b7a74}}.g b{{font-weight:500;height:5mm;line-height:5mm;border-radius:1mm}}
.g .in{{background:#d9e8df}}.g .edge{{background:#1c4433;color:#fff;font-weight:700}}.g .off{{border:.35mm solid #a9824a;line-height:4.3mm;font-weight:700;color:#7a5a28}}
.key{{display:flex;gap:7mm;font-size:9.5pt;margin:3mm 0;align-items:center}}.key span{{display:flex;align-items:center;gap:2mm}}.key u{{width:5mm;height:4mm;border-radius:1mm;text-decoration:none}}
.hol{{border-top:.3mm solid #ddd6c8;padding-top:3mm}}.hol h2{{font-size:12.5pt}}ul{{list-style:none;columns:3;column-gap:6mm;font-size:9pt;line-height:1.5}}li b{{display:inline-block;width:19mm}}
footer{{margin-top:3.5mm;border-top:.3mm solid #ddd6c8;padding-top:2.5mm;font-size:8.5pt;line-height:1.4;color:#55655f}}footer strong{{color:#0f2a22}}
</style></head><body>
<header><div><h1>School Calendar 2027</h1><p>Zimbabwe term dates and public holidays</p></div><div class="brand"><img src="data:image/png;base64,{logo}" alt="">SchoolSpot</div></header>
<section class="terms">{terms}</section><section class="year">{months}</section>
<div class="key"><span><u style="background:#1c4433"></u>Term opens or closes</span><span><u style="background:#d9e8df"></u>School day</span><span><u style="border:.35mm solid #a9824a"></u>Public holiday</span></div>
<section class="hol"><h2>Public holidays 2027</h2><ul>{hol}</ul></section>
<footer><strong>Schools reopen for 2028 on Tuesday 11 January.</strong> Made by SchoolSpot Zimbabwe, an independent guide to schools. This is not the Ministry's official calendar. Dates are as announced by the Ministry of Primary and Secondary Education and reported in October 2026. Private and trust schools may set their own dates, and boarders may travel on different days, so check with your school. <strong>Find and compare schools: www.schoolspot.co.zw</strong></footer>
</body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    page = b.new_page(viewport={"width": 794, "height": 1123}, device_scale_factor=1.25)
    page.set_content(html); page.evaluate("document.fonts.ready"); page.wait_for_timeout(300)
    over = page.evaluate("document.body.scrollHeight-document.body.clientHeight")
    assert over <= 0, f"content too tall by {over}px"
    page.pdf(path=str(ROOT / "public/zimbabwe-school-calendar-2027.pdf"), prefer_css_page_size=True, print_background=True)
    page.screenshot(path=str(ROOT / "public/zimbabwe-school-calendar-2027.jpg"), type="jpeg", quality=82)
    b.close()
print("ok")
