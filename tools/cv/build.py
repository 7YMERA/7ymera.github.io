# Build the two CV PDFs from cv.html: python3 tools/cv/build.py  (needs: pip install weasyprint)
#   Muhammad-Alif-Najmi-CV.pdf      with the photo, for people
#   Muhammad-Alif-Najmi-CV-ATS.pdf  same text, no photo, for job portals
# Public files: no phone number, no client names, no test or defect figures from work.
import re, pathlib
from weasyprint import HTML
d = pathlib.Path(__file__).parent; out = d.parent.parent / 'assets'
html = (d / 'cv.html').read_text()
for name, text in (('Muhammad-Alif-Najmi-CV.pdf', html),
                   ('Muhammad-Alif-Najmi-CV-ATS.pdf', re.sub(r'<img[^>]*>', '', html))):
    HTML(string=text, base_url=str(d) + '/').write_pdf(out / name); print('wrote', name)
