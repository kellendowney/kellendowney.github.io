from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as w:
 b=w.chromium.launch(headless=True)
 p=b.new_page(viewport=dict(width=1440,height=950))
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.set_default_timeout(10000)
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/')
 p.wait_for_selector('#tiles strong')
 def apply():p.click('.go')
 expect=json.load(open('expected.json'))
 for i,(cat,lang,days,flag) in enumerate([('true crime','en',30,'any'),('true crime','en',90,'any'),('kids','en',90,'any'),('kids','en',90,'0'),('music','es',90,'any'),('health','en',90,'any')]):
    for k,v in zip(['cat','lang','days','flag'],[cat,lang,days,flag]):p.select_option('#'+k,str(v))
    apply()
    assert [int(x.replace(',','')) for x in p.locator('#tiles strong').all_text_contents()]==expect[i][0]
    assert p.locator('#cards article').count()==10
    print('PASS',cat,lang,days,flag,'7 displayed counts')
 p.click('[data-case="2"]');p.fill('#find','La Vitrola')
 for id,word in [(1168189,'Ponete'),(1198772,'homenaje')]:
    p.click(f'[data-id="{id}"]')
    p.wait_for_function(f'document.querySelector("#d{id}")?.textContent.includes("{word}")')
 assert p.locator('#compare h3').all_inner_texts()==['La Vitrola']*2
 p.fill('#min','9'*5000);apply();assert 'Minimum episodes' in p.inner_text('#status')
 p.fill('#min','1001');apply();assert '1000' in p.inner_text('#status')
 p.click('[data-case="3"]');p.fill('#min','1000');apply();assert '1,000+' in p.inner_text('#cards')
 p.click('[data-case="1"]');assert '3,174' in p.inner_text('#summary')
 p.click('[data-case="0"]');assert '423 additions' in p.inner_text('#summary')
 with p.expect_download() as d:p.click('#csv')
 assert len(d.value.path().read_text().splitlines())==11
 p.set_viewport_size(dict(width=390,height=844));assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert not errors,errors
 print('PASS duplicate descriptions, long numbers, cap, primary Kids, window delta, CSV, mobile width')
 b.close()
