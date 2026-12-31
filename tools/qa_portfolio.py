"""Local visual and functional smoke tests. Requires Python Playwright and Chromium.
Start: python -m http.server 8765 --directory dist
Run: python tools/qa_portfolio.py
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, threading, http.server, functools
if 'PORTFOLIO_URL' in os.environ:
 BASE=os.environ['PORTFOLIO_URL'].rstrip('/')
else:
 handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent.parent/'dist'))
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 BASE='http://127.0.0.1:'+str(server.server_port)
out=Path(__file__).resolve().parent.parent/'qa';out.mkdir(exist_ok=True)
cases=0
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--no-zygote','--disable-dev-shm-usage'])
 for width,height in [(320,568),(390,844),(430,932),(768,1024),(1024,768),(1440,900)]:
  for lang,url in [('es','/'),('en','/en/')]:
   page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1,has_touch=width<500,is_mobile=width<500)
   errors=[];http_errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('response',lambda r:http_errors.append((r.status,r.url)) if r.status>=400 else None)
   page.goto(BASE+url,wait_until='domcontentloaded')
   page.wait_for_timeout(200)
   assert page.locator('html').get_attribute('lang')==lang
   assert page.locator('.case').count()==13
   assert page.locator('.featured article#signaldesk').count()==1
   assert page.locator('video').count()==2
   assert page.locator('.language-switch a[aria-current=page]').inner_text()==lang.upper()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,lang,page.evaluate('document.documentElement.scrollWidth'))
   page.screenshot(path=out/f'home-{lang}-{width}.png')
   initial_height=page.evaluate('document.documentElement.scrollHeight')
   if width<=1160:
    page.locator('.menu').click();assert page.locator('.menu').get_attribute('aria-expanded')=='true'
    page.locator('#links a[href="#proyectos"]').click()
    assert page.locator('.menu').get_attribute('aria-expanded')=='false'
   else: page.locator('#links a[href="#proyectos"]').click()
   page.locator('#cases-ai > summary').click()
   assert page.locator('#cases-ai').get_attribute('open') is not None
   page.locator('#cases-ai article details summary').first.click()
   assert page.locator('#cases-ai article details[open]').count()==1
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),('open cases',width,lang)
   page.locator('#cases-ai > summary').click()
   page.locator('a[href="#ledgerbridge-video"]').click()
   assert page.locator('#ledgerbridge-video').get_attribute('open') is not None
   page.locator('#ledgerbridge-video video').scroll_into_view_if_needed()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),('video',width,lang)
   # Preload none; direct media play verifies actual local asset can be decoded.
   if width==390:
    v=page.locator('#ledgerbridge-video video')
    v.evaluate('(v) => {v.muted=true; return v.play()}')
    page.wait_for_function('document.querySelector("#ledgerbridge-video video").currentTime>0.1',timeout=15000)
    v.evaluate('(v) => v.pause()')
    page.screenshot(path=out/f'video-{lang}-{width}.png')
   # Cross-language links preserve deep link, including collapsed video.
   switch=page.locator('.language-switch a').filter(has_text='EN' if lang=='es' else 'ES')
   switch.click();page.wait_for_load_state('domcontentloaded')
   assert page.locator('html').get_attribute('lang')!=lang
   assert page.locator('#ledgerbridge-video').get_attribute('open') is not None
   page.goto(BASE+url+'#demo',wait_until='domcontentloaded')
   assert page.locator('#ops-total').inner_text()=='6'
   page.locator('#ops-generate').click();assert page.locator('#ops-total').inner_text()=='7'
   assert ('New activity detected' if lang=='en' else 'Nueva actividad detectada') in page.locator('#ops-detail').inner_text()
   page.locator('[data-classify="Confirmado"]').click()
   assert page.locator('#ops-classified').inner_text()=='3'
   page.locator('#ops-priority').select_option('Alta')
   assert page.locator('#ops-list .ops-event').count()>=2
   page.locator('#ops-priority').select_option('')
   page.locator('#ops-search').fill('movement' if lang=='en' else 'movimiento')
   assert page.locator('#ops-list .ops-event').count()==1
   page.locator('#ops-search').fill('')
   page.locator('#ops-expire').click()
   assert page.locator('#ops-expired').inner_text()=='2'
   page.locator('#ops-org').select_option('B')
   assert page.locator('#ops-total').inner_text()=='3'
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),('demo',width,lang)
   if width in (390,1440):page.screenshot(path=out/f'demo-{lang}-{width}.png')
   for id in ('sos-visuals','berck-visuals','capability-details','cases-operations','cases-security','cases-domains','signaldesk-video'):
    page.locator('#'+id+' > summary').click()
    assert page.locator('#'+id).get_attribute('open') is not None
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(id,width,lang,page.evaluate('document.documentElement.scrollWidth'))
   assert not errors,errors
   assert not http_errors,http_errors
   print(f'PASS {lang} {width}x{height}: scroll height {initial_height}px, menu, groups, deep links, all demo controls, no overflow or JS errors',flush=True)
   cases+=1
   page.close()
 for lang in ('ES','EN'):
  response=browser.new_context().request.get(BASE+'/cv/Pia_Borgoglio_CV_'+lang+'.pdf')
  assert response.ok and response.body().startswith(b'%PDF')
 print(f'{cases} viewport-language runs passed; both PDF resources valid')
 browser.close()
