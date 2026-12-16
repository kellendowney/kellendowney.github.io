from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit
from pathlib import Path
import re,textwrap
c=canvas.Canvas('validation.pdf',pagesize=(612,792))
c.setTitle('Podcast Opportunity Explorer | Validation')
def page(n,title):
 global y
 c.setFillColorRGB(.05,.2,.21);c.rect(0,688,612,104,fill=1,stroke=0)
 c.setFillColorRGB(.74,.95,.76);c.setFont('Helvetica-Bold',9);c.drawString(38,755,'KELLEN DOWNEY   /   M7 PORTFOLIO EDITION                                      VALIDATION     0'+str(n))
 c.setFillColorRGB(1,1,1);c.setFont('Times-Bold',27);c.drawString(38,712,title)
 c.setFillColorRGB(.06,.22,.23);y=659
def para(t,size=11):
 global y
 for line in simpleSplit(t,'Helvetica',size,531):
  c.setFont('Helvetica',size);c.drawString(39,y,line);y-=size*1.32
 y-=10
def sub(t):
 global y
 c.setFont('Helvetica-Bold',13);c.drawString(39,y,t);y-=20
def finish():
 print('Bottom margin',int(y));assert y>28;c.showPage()
s=Path('README.md').read_text()
page(1,'Who gets the first listen?')
para('November 28, 2026   /   Podcast Index   /   68,445 feed records   /   Six independent SQL checks')
for x in s.split('## What to try')[1].split('## Design')[0].split('- **')[1:]:
 a,b=x.split('**. ');sub(a);para(b.strip())
finish()
page(2,'Ranking, scope and failure checks')
for x in s.split('## Design and boundaries')[1].split('## Reproduce')[0].strip().split('\n\n'):para(x)
sub('Regression evidence')
para('The historical empty-address GUID merged unrelated records. Exempting it restores 1 true crime record at 30 and 90 days, 35 Kids records, 32 non-explicit Kids records and 33 Health records. The Spanish music count stays fixed. Each feed reader uses the numeric ID.')
para('In a temporary copy, the episode tile was changed to display the content count. The rendering test failed on case four, reporting 5,916 instead of 6,377. See mutation.txt. The shipped rendering passed all 42 values. This test runs UI handlers in Node with a DOM adapter.')
para('The 42-second captioned case and README use the same 2,257 and 2,680 totals, 423 additions and first two additions as the app. The case ends with a listening decision. The original team video describes the earlier version.')
sub('Published application | December 15, 2026')
para('Opened https://kellendowney.github.io/podcast/ in Chrome. The 30-day and 90-day counts were 2,257 and 2,680. The comparison showed 423 new IDs with 157 primary matches and 266 secondary matches. TrueCrime.FM appeared in the opening pair as shown in the case video.',10)
para('Kids showed 3,174 primary matches and 5,858 across categories. Skookum appeared in the stories list. Health returned 20,821 and Spanish music 1,567. Selecting both La Vitrola entries loaded two distinct descriptions. These checks agreed with the documented cases.',10)
finish()
page(3,'Reproduction log')
para('Run from the podcast folder after python build.py scope.db. The independent SQL check records each stage and a digest of sorted eligible feed IDs. The JavaScript engine checks all six digests. Lines wrap at the page edge.')
for i,t in enumerate(Path('audit.txt').read_text().splitlines()):
 if i in (0,7,14):sub(['python verify.py scope.db','node test.js','node render_test.js'][(0,7,14).index(i)])
 for line in textwrap.wrap(t,103):
  c.setFont('Courier',8.4);c.drawString(39,y,line);y-=11
 y-=3
sub('Separate publisher check | not executed')
para('python verify.py /path/to/podcastindex_feeds.db --publisher',10)
para('The original 4,773,746-row file and raw terminal log were unavailable. The output above covers the complete bundled scope only. No independent verification of the original extraction is claimed.',10)
finish();c.save()
