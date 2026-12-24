# Refresh the CV inside resume.html from tools/cv/cv.html, so the PDF and the page never drift.
# Only the CV body, the "Updated" label and the PDF cache key change; the page around it is edited by hand in resume.html.
# Run after editing cv.html:  python3 tools/cv/build.py && python3 tools/cv/web.py
import re, pathlib, datetime
d = pathlib.Path(__file__).parent; root = d.parent.parent
src = (d / 'cv.html').read_text()
body = src[src.index('<h2>Summary</h2>'):src.index('</body>')]
body = body.replace('<h2>', '<h2 class="cv-h">').replace('class="job"', 'class="cv-job"')
body = re.sub(r'<small>(.*?)</small>', r'<small class="cv-sm">\1</small>', body)
V = 'cv' + re.search(r'site\.css\?v=(\w+)', (root / 'index.html').read_text()).group(1)
page = (root / 'resume.html').read_text()
def sub(pattern, new, text):
    out, n = re.subn(pattern, lambda m: new, text, flags=re.S)
    assert n, 'resume.html no longer has: ' + pattern
    return out
page = sub(r'(?<=<div class="cv-body">\n).*?(?=\n    </div>\n  </div>\n</main>)', body, page)
page = sub(r'(?<=Updated )\w{3} \d{4}', datetime.date.today().strftime('%b %Y'), page)
page = sub(r'(?<=CV\.pdf\?v=)\w+', V, page)
(root / 'resume.html').write_text(page)
print('wrote resume.html, cv key', V)
