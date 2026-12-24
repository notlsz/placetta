"""Draws the signs the law wants but no agency prints: site/own/<id>.pdf and site/own/own.json.

Each file holds `full` (English alone on the sheet), `top` (English above, room below), `foot` (the law it comes from) and one strip for each other language, so the
buyer's browser can put exactly the languages this kitchen speaks on one sheet. The two Proposition 65 warnings are one sheet per language.
  python3 engine/own.py
"""
import json, asyncio, base64, html
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "site" / "own"; OUT.mkdir(parents=True, exist_ok=True); NM = ROOT / "engine" / "node_modules"
ICON = json.loads((NM / "@iconify-json/fluent-emoji/icons.json").read_text())
def icon(n, s):
    i = ICON["icons"][n]; w = i.get("width", ICON.get("width", 32)); h = i.get("height", ICON.get("height", 32))
    return f'<svg width="{s}" height="{s}" viewBox="0 0 {w} {h}">{i["body"]}</svg>'
def face(fam, f, wt="400 900", rng=""): return f'@font-face{{font-family:"{fam}";font-weight:{wt};src:url(data:font/woff2;base64,{base64.b64encode(f.read_bytes()).decode()}) format("woff2");{rng}}}'
PS = NM / "@fontsource-variable/public-sans/files"; BS = NM / "@fontsource/big-shoulders-display/files"
VI = "unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB;"
FONTS = face("Public Sans", PS / "public-sans-latin-wght-normal.woff2", "100 900") + face("Public Sans", PS / "public-sans-vietnamese-wght-normal.woff2", "100 900", VI) + face("Shoulders", BS / "big-shoulders-display-latin-900-normal.woff2", "900")
CJK = dict(zh="Noto Sans CJK SC", hant="Noto Sans CJK TC", ko="Noto Sans CJK KR")
L = ["en", "es", "zh", "hant", "vi", "ko", "tl"]
HL = dict(en="en", es="es", zh="zh-Hans", hant="zh-Hant", vi="vi", ko="ko", tl="tl")

WASH = dict(en=("Wash your hands", "All food employees must wash their hands before they go back to work."),
  es=("Lávese las manos", "Todo empleado que toca alimentos debe lavarse las manos antes de volver al trabajo."),
  zh=("请洗手", "所有接触食品的员工，回到工作岗位前必须洗手。"), hant=("請洗手", "所有接觸食品的員工，回到工作崗位前必須洗手。"),
  vi=("Hãy rửa tay", "Mọi nhân viên tiếp xúc với thực phẩm phải rửa tay trước khi trở lại làm việc."),
  ko=("손을 씻으세요", "식품을 다루는 모든 직원은 업무로 돌아가기 전에 반드시 손을 씻어야 합니다."),
  tl=("Maghugas ng kamay", "Dapat maghugas ng kamay ang lahat ng empleyadong humahawak ng pagkain bago bumalik sa trabaho."))
SMOKE = dict(en=("No smoking", ""), es=("Prohibido fumar", ""), zh=("禁止吸烟", ""), hant=("禁止吸菸", ""), vi=("Cấm hút thuốc", ""), ko=("금연", ""), tl=("Bawal manigarilyo", ""))
REPORT = dict(en=("Ask to see our inspection report", "A copy of our most recent routine inspection report is available for review by any interested party."),
  es=("Pida ver nuestro informe de inspección", "Hay una copia de nuestro informe de inspección de rutina más reciente a disposición de cualquier persona interesada."),
  zh=("欢迎查阅本店检查报告", "本店备有最近一次例行检查报告的副本，任何人均可查阅。"), hant=("歡迎查閱本店檢查報告", "本店備有最近一次例行檢查報告的副本，任何人均可查閱。"),
  vi=("Quý khách có thể xem báo cáo kiểm tra", "Bản sao báo cáo kiểm tra định kỳ gần nhất của chúng tôi có sẵn cho bất kỳ ai muốn xem."),
  ko=("위생 검사 보고서를 보실 수 있습니다", "가장 최근의 정기 검사 보고서 사본을 누구나 열람하실 수 있습니다."),
  tl=("Maaaring makita ang aming inspection report", "May kopya ng aming pinakahuling regular na ulat ng inspeksiyon na maaaring tingnan ng sinumang interesado."))
BUFFET = dict(en=("Please take a clean plate", "Use clean tableware each time you come back to the buffet or salad bar."), es=("Tome un plato limpio", "Use vajilla limpia cada vez que vuelva al bufé o a la barra de ensaladas."),
  zh=("请换用干净餐具", "每次回到自助餐台或沙拉吧取餐，请使用干净的餐具。"), hant=("請換用乾淨餐具", "每次回到自助餐檯或沙拉吧取餐，請使用乾淨的餐具。"), vi=("Vui lòng lấy đĩa sạch", "Hãy dùng bát đĩa sạch mỗi khi quay lại quầy buffet hoặc quầy salad."),
  ko=("깨끗한 접시를 사용해 주세요", "뷔페나 샐러드 바에 다시 오실 때마다 깨끗한 식기를 사용해 주세요."), tl=("Kumuha po ng malinis na plato", "Gumamit po ng malinis na plato at kubyertos tuwing babalik sa buffet o salad bar."))
TOILET = dict(en=("No public restroom", "Toilet facilities are not provided."), es=("No hay baño público", "Este local no ofrece servicios sanitarios."),
  zh=("本店不设洗手间", "本店不提供卫生间设施。"), hant=("本店不設洗手間", "本店不提供洗手間設施。"), vi=("Không có nhà vệ sinh", "Quán không cung cấp nhà vệ sinh cho khách."),
  ko=("화장실이 없습니다", "이 매장은 고객용 화장실을 제공하지 않습니다."), tl=("Walang palikuran", "Walang palikurang inilalaan para sa mga customer."))
RAW = dict(en=("Raw or undercooked", "Items marked * are served raw or undercooked, or contain or may contain raw or undercooked ingredients. Consuming raw or undercooked meats, poultry, seafood, shellfish, or eggs may increase your risk of foodborne illness, especially if you have certain medical conditions."),
  es=("Crudo o poco cocido", "Los platos marcados con * se sirven crudos o poco cocidos, o contienen o pueden contener ingredientes crudos o poco cocidos. Consumir carne, aves, pescado, mariscos o huevos crudos o poco cocidos puede aumentar su riesgo de contraer una enfermedad transmitida por los alimentos, sobre todo si padece ciertas afecciones médicas."),
  zh=("生食或未全熟", "标有 * 的菜品以生食或未全熟方式供应，或者含有或可能含有生的或未全熟的食材。食用生的或未全熟的肉类、禽类、海鲜、贝类或蛋类，可能增加您患食源性疾病的风险，患有某些疾病的人尤其如此。"),
  hant=("生食或未全熟", "標有 * 的菜品以生食或未全熟方式供應，或者含有或可能含有生的或未全熟的食材。食用生的或未全熟的肉類、禽類、海鮮、貝類或蛋類，可能增加您罹患食源性疾病的風險，患有某些疾病的人尤其如此。"),
  vi=("Món sống hoặc tái", "Các món có dấu * được phục vụ sống hoặc chưa chín kỹ, hoặc có chứa hay có thể chứa nguyên liệu sống hoặc chưa chín kỹ. Ăn thịt, gia cầm, hải sản, động vật có vỏ hoặc trứng sống hay chưa chín kỹ có thể làm tăng nguy cơ mắc bệnh do thực phẩm, nhất là khi quý khách có một số bệnh lý."),
  ko=("날것 또는 덜 익힌 음식", "* 표시가 있는 메뉴는 날것이나 덜 익힌 상태로 제공되거나, 날것 또는 덜 익힌 재료가 들어 있거나 들어 있을 수 있습니다. 육류, 가금류, 해산물, 조개류 또는 달걀을 날것이나 덜 익힌 상태로 드시면 식품 매개 질병에 걸릴 위험이 커질 수 있으며, 특정 질환이 있는 경우 더욱 그렇습니다."),
  tl=("Hilaw o hindi lubos na luto", "Ang mga pagkaing may * ay inihahain nang hilaw o hindi lubos na luto, o may sangkap o maaaring may sangkap na hilaw o hindi lubos na luto. Ang pagkain ng hilaw o hindi lubos na lutong karne, manok, lamang-dagat, kabibe, o itlog ay maaaring magpataas ng panganib na magkasakit mula sa pagkain, lalo na kung mayroon kang ilang kondisyong medikal."))
FOOD = dict(en=("WARNING:", "Certain foods and beverages sold or served here can expose you to chemicals including acrylamide in many fried or baked foods, and mercury in fish, which are known to the State of California to cause cancer and birth defects or other reproductive harm. For more information go to", "."),
  es=("ADVERTENCIA:", "Ciertos alimentos y bebidas que se venden o sirven aquí pueden exponerle a sustancias químicas, entre ellas la acrilamida en muchos alimentos fritos u horneados y el mercurio en el pescado, que el Estado de California sabe que causan cáncer y defectos de nacimiento u otros daños reproductivos. Para más información, visite", "."),
  zh=("警告：", "本店出售或供应的某些食品和饮料可能使您接触到化学物质，包括许多油炸或烘烤食品中的丙烯酰胺，以及鱼类中的汞。加利福尼亚州已知这些物质会导致癌症、出生缺陷或其他生殖伤害。欲知详情，请访问", "。"),
  hant=("警告：", "本店出售或供應的某些食品和飲料可能使您接觸到化學物質，包括許多油炸或烘烤食品中的丙烯醯胺，以及魚類中的汞。加利福尼亞州已知這些物質會導致癌症、出生缺陷或其他生殖傷害。欲知詳情，請造訪", "。"),
  vi=("CẢNH BÁO:", "Một số thực phẩm và đồ uống bán hoặc phục vụ tại đây có thể khiến quý vị tiếp xúc với hóa chất, bao gồm acrylamide trong nhiều món chiên hoặc nướng và thủy ngân trong cá, là những chất mà Tiểu bang California biết là gây ung thư và dị tật bẩm sinh hoặc các tác hại sinh sản khác. Để biết thêm thông tin, hãy truy cập", "."),
  ko=("경고:", "이곳에서 판매하거나 제공하는 일부 음식과 음료는 튀기거나 구운 많은 음식에 들어 있는 아크릴아마이드와 생선에 들어 있는 수은을 비롯하여, 캘리포니아주에 암과 선천적 결함 또는 기타 생식 장애를 일으키는 것으로 알려진 화학물질에 귀하를 노출시킬 수 있습니다. 자세한 정보:", ""),
  tl=("BABALA:", "Ang ilang pagkain at inuming ibinebenta o inihahain dito ay maaaring maglantad sa iyo sa mga kemikal, kabilang ang acrylamide sa maraming prito o hinurnong pagkain, at mercury sa isda, na alam ng Estado ng California na nagdudulot ng kanser at mga depekto sa kapanganakan o iba pang pinsala sa reproduksiyon. Para sa karagdagang impormasyon, pumunta sa", "."))
DRINK = dict(en=("WARNING:", "Drinking distilled spirits, beer, coolers, wine and other alcoholic beverages may increase cancer risk, and, during pregnancy, can cause birth defects. For more information go to", "."),
  es=("ADVERTENCIA:", "Beber licores destilados, cerveza, coolers, vino y otras bebidas alcohólicas puede aumentar el riesgo de cáncer y, durante el embarazo, puede causar defectos de nacimiento. Para más información, visite", "."),
  zh=("警告：", "饮用烈酒、啤酒、预调酒、葡萄酒及其他酒精饮料可能增加患癌风险，怀孕期间饮用可能导致出生缺陷。欲知详情，请访问", "。"),
  hant=("警告：", "飲用烈酒、啤酒、調酒飲料、葡萄酒及其他酒精飲料可能增加罹癌風險，懷孕期間飲用可能導致出生缺陷。欲知詳情，請造訪", "。"),
  vi=("CẢNH BÁO:", "Uống rượu mạnh, bia, đồ uống pha cồn, rượu vang và các đồ uống có cồn khác có thể làm tăng nguy cơ ung thư và, trong thời kỳ mang thai, có thể gây dị tật bẩm sinh. Để biết thêm thông tin, hãy truy cập", "."),
  ko=("경고:", "증류주, 맥주, 쿨러, 와인 및 기타 알코올 음료를 마시면 암 위험이 높아질 수 있으며, 임신 중에 마시면 선천적 결함을 일으킬 수 있습니다. 자세한 정보:", ""),
  tl=("BABALA:", "Ang pag-inom ng distilled spirits, beer, coolers, alak at iba pang inuming may alkohol ay maaaring magpataas ng panganib ng kanser at, sa panahon ng pagbubuntis, ay maaaring magdulot ng mga depekto sa kapanganakan. Para sa karagdagang impormasyon, pumunta sa", "."))

CSS = FONTS + """@page{size:612pt 792pt;margin:0}*{box-sizing:border-box;margin:0}body{font-family:"Public Sans";color:#000;-webkit-print-color-adjust:exact}
.p{width:612pt;height:792pt;position:relative;overflow:hidden;page-break-after:always;padding:44pt 40pt}.p>svg{display:block}
h1{font-weight:900;letter-spacing:-.03em;line-height:.94}h2{font-weight:850;letter-spacing:-.02em;line-height:1.08}p{font-weight:550;line-height:1.32}
.f{position:absolute;left:40pt;bottom:26pt;font-size:8.5pt;font-weight:500}.s{width:612pt;height:792pt;page-break-after:always;padding:0 40pt}.s div{display:inline-block;width:532pt}
.w{font-weight:900}""" + "".join(f':lang({HL[k]}){{font-family:"Public Sans","{v}"}}:lang({HL[k]}) h1,:lang({HL[k]}) h2{{letter-spacing:0;line-height:1.15}}' for k, v in CJK.items())
E = html.escape
def sheet(body, foot, lang="en"): return f'<section class="p" lang="{HL[lang]}">{body}<div class="f" lang="en">{foot}</div></section>'
def combo(words, foot, art, big, mid, sub, strip_h, strip_p):
    """English alone, English on top, then the strips. Returns html and the page index."""
    h, p = words["en"]; P = lambda s: f'<p style="font-size:{s}pt;margin-top:16pt;max-width:520pt">{E(p)}</p>' if p else ""
    out = sheet(f'<div style="height:100%;display:flex;flex-direction:column;justify-content:center;padding-bottom:20pt">{icon(art, 400) if art else ""}<h1 style="font-size:{big}pt;margin-top:{26 if art else 0}pt">{E(h)}</h1>{P(sub + 5)}</div>', foot)
    out += sheet(f'{icon(art, 230) if art else ""}<h1 style="font-size:{mid}pt;margin-top:{16 if art else 0}pt">{E(h)}</h1>{P(sub)}', "")
    out += sheet("", foot)
    for l in L[1:]:
        a, b = words[l]; out += f'<section class="s" lang="{HL[l]}"><div><h2 style="font-size:{strip_h}pt">{E(a)}</h2>' + (f'<p style="font-size:{strip_p}pt;margin-top:5pt">{E(b)}</p>' if b else "") + "</div></section>"
    return out, ["full", "top", "foot"] + L[1:]
def warning(words, foot, url, size):
    return "".join(sheet(f'<div style="height:100%;display:flex;align-items:center;padding-bottom:20pt"><p style="font-size:{size}pt;line-height:1.3;font-weight:600;overflow-wrap:break-word"><span class="w">{E(words[l][0])}</span> {E(words[l][1])} <span style="white-space:nowrap;font-size:{url[1]}">{url[0]}</span>{words[l][2]}</p></div>', foot, l) for l in L), L

FILES = dict(
  wash=combo(WASH, "California Health and Safety Code 113953.5. Hang at every hand sink your food crew uses.", "soap", 104, 74, 17, 33, 12.5),
  smoke=combo(SMOKE, "California Labor Code 6404.5. Hang at each entrance.", "no-smoking", 112, 88, 17, 46, 12.5),
  buffet=combo(BUFFET, "California Health and Safety Code 114075(c). Hang at the buffet or salad bar.", "fork-and-knife-with-plate", 84, 58, 18, 30, 12.5),
  report=combo(REPORT, "California Health and Safety Code 113725.1. Hang where guests can see it.", "", 68, 46, 19, 24, 13.5),
  norestroom=combo(TOILET, "California Health and Safety Code 114276(f). Hang where guests can see it.", "", 92, 70, 20, 33, 14),
  raw=combo(RAW, "California Health and Safety Code 114093. Hang where guests order, and star the raw dishes on your menu.", "", 60, 40, 14.5, 20, 9.6),
  **{"smoke-back": combo(SMOKE, "California Health and Safety Code 113978. Hang where food is prepared, where it is stored, and where dishes are washed.", "no-smoking", 112, 88, 17, 46, 12.5),
     "p65-food": warning(FOOD, "Title 27, California Code of Regulations, sections 25607.5 and 25607.6. Hang at every public entrance.", ("www.P65Warnings.ca.gov/restaurant", "28.5pt"), 30),
     "p65-drink": warning(DRINK, "Title 27, California Code of Regulations, sections 25607.3 and 25607.4. Hang at eye level where alcohol is served.", ("www.P65Warnings.ca.gov/alcohol", "30pt"), 33)},
  under21=(sheet('<div style="height:100%;display:flex;flex-direction:column;justify-content:center;padding-bottom:16pt;font-family:Shoulders;font-weight:900;line-height:.96;white-space:nowrap"><span style="font-size:126pt">NO PERSON</span><span style="font-size:148pt">UNDER 21</span><span style="font-size:158pt">ALLOWED</span></div>', "Title 4, California Code of Regulations, section 107. One at each public entrance, seen from outside, and one inside."), ["full"]))

async def main():
    idx = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome"); pg = await b.new_page()
        for k, (body, names) in FILES.items():
            await pg.set_content(f"<!doctype html><meta charset=utf-8><style>{CSS}</style>{body}"); await pg.evaluate("document.fonts.ready")
            hs = await pg.evaluate("[...document.querySelectorAll('.s div')].map(d=>d.getBoundingClientRect().height*.75)")
            end = await pg.evaluate("(()=>{const p=document.querySelectorAll('.p')[1];if(!p||!document.querySelector('.s'))return 0;const o=p.getBoundingClientRect().top;return Math.max(...[...p.children].filter(e=>!e.className.includes?.('f')&&e.className!=='f').map(e=>e.getBoundingClientRect().bottom-o))*.75})()")
            over = await pg.evaluate("[...document.querySelectorAll('.p')].map(p=>p.scrollHeight>p.clientHeight+1||p.scrollWidth>p.clientWidth+1)")
            await pg.pdf(path=str(OUT / f"{k}.pdf"), prefer_css_page_size=True, print_background=True)
            idx[k] = dict(pages=names, end=round(end), strips=dict(zip(L[1:], [round(h) for h in hs])) if hs else None)
            print(k, len(names), "strips", idx[k]["strips"], "top ends", idx[k]["end"], "OVERFLOW" if any(over) else "")
        await b.close()
    (OUT / "own.json").write_text(json.dumps(idx, ensure_ascii=False))
if __name__ == "__main__": asyncio.run(main())
