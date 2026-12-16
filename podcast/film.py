from PIL import Image,ImageDraw,ImageFont
import subprocess,math
from functools import lru_cache
@lru_cache(None)
def font(size,bold=False):
 return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
scenes=[
('01   THE BRIEF','Which show should we hear first?','Find a weekly, fact-led crime series for editorial review.',[('True Crime','English · all variants'),('90 days','20+ episodes'),('Nov 28, 2026','Snapshot date')],'Start with the 90-day screen. Then isolate feeds missed at 30 days.'),
('02   THE SCREEN','From 68,445 feeds to ten listens','Filter by language, date, category and catalog depth.',[('52,609','Active English feeds'),('2,680','Eligible after ID check'),('10','Distinct bylines')],'Discovery is a directory popularity score. It cannot tell us audience size.'),
('03   WINDOW COMPARISON','Select “Crime · new in 90 days”','The app compares feed IDs across two windows.',[('2,257','30-day matches'),('2,680','90-day matches'),('+423','Additional IDs')],'Just 157 additions list True Crime first. The other 266 use a secondary tag.'),
('04   LISTENING PRIORITY','How the first two earn their places','Primary matches lead. Within that group, the score rewards weekly fit.',[('60 pts','Recent releases'),('30 pts','Near 4.35 per month'),('10 pts','Catalog depth')],'Keep the best entry per author. The first two open together for comparison.'),
('05   FIRST IN THE LIST','Ouch! Was that a Ghost?','Feed #6584292 · Liss',[('77.5','Weekly fit / 100'),('4.24','Releases per month'),('169','Episodes')],'The description emphasizes paranormal stories. Crime is an occasional topic.'),
('06   SECOND IN THE LIST','TrueCrime.FM','Feed #5648390 · Kristine',[('75.2','Weekly fit / 100'),('5.06','Releases per month'),('255','Episodes')],'The description promises researched case accounts. Verify that claim by listening.'),
('07   EDITORIAL DECISION','Listen to TrueCrime.FM first','The second show better matches the fact-led brief.',[('01','Check recent episodes'),('02','Verify reporting'),('03','Request rights data')],'Export the shortlist. Confirm release gaps, ownership and audience before outreach.')]
fps=12;frames=72
out=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r',str(fps),'-i','-','-c:v','libx264','-threads','3','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','demo.mp4'],stdin=subprocess.PIPE)
for j,(name,heading,sub,metrics,foot) in enumerate(scenes):
 for i in range(frames):
  im=Image.new('RGB',(1280,720),'#102e32');d=ImageDraw.Draw(im)
  def label(x,y,s,size,c='#fffdf5',b=False,width=1140):
   while d.textlength(s,font=font(size,b))>width:size-=1
   d.text((x,y),s,font=font(size,b),fill=c)
  green='#b6efb6';label(64,45,'PODCAST OPPORTUNITY EXPLORER     /     '+name,20,green,True)
  label(64,127,heading,54,b=True);label(64,214,sub,27)
  for k,(number,detail) in enumerate(metrics):
   x=64+k*388;y=306+int(28*max(0,1-(i-3*k)/8)**2)
   d.rounded_rectangle((x,y,x+365,y+163),16,green if k==2 else '#214448')
   ink='#102e32' if k==2 else '#fffdf5'
   label(x+22,y+21,number,45,ink,True,325);label(x+22,y+100,detail,22,ink,False,325)
  label(64,533,foot,26);label(64,626,'KELLEN DOWNEY    /    M7 PORTFOLIO EDITION',17,green,True)
  d.rectangle((0,710,int(1280*(j+(i+1)/frames)/len(scenes)),719),fill=green)
  out.stdin.write(im.tobytes())
out.stdin.close();assert out.wait()==0
