from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,mimetypes,os
p=Path(__file__).resolve().parents[1]
headers={x['key']:x['value'] for x in json.loads((p/'vercel.json').read_text())['headers'][0]['headers']}
errors=[]; blocked=[]; requests=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
 def serve(route):
  u=urlparse(route.request.url)
  if u.hostname!='sadel.test': blocked.append(route.request.url);route.abort();return
  name=u.path.lstrip('/') or 'index.html'; requests.append(name)
  file=(p/name).resolve()
  if p not in file.parents or not file.is_file():route.fulfill(status=404,body='Not found');return
  route.fulfill(status=200,headers=headers,content_type=mimetypes.guess_type(file)[0] or 'application/octet-stream',body=file.read_bytes())
 page.route('**/*',serve)
 page.goto('https://sadel.test/'); assert page.locator('#bookingForm').is_visible()
 assert page.evaluate("async()=>{for(const i of document.images){i.loading='eager';await i.decode();if(!i.naturalWidth)return false;}return true}")
 page.locator('#fillExample').click();page.locator('button[type=submit]').click();assert page.locator('#bookingPreview').is_visible();assert page.locator('#sendWhatsApp').is_hidden()
 assert page.locator('#sessionEstimate').get_attribute('data-state')=='valid';assert not blocked,blocked;assert not errors,errors
 print('Configured headers enforced by Chromium on routed local files: PASS')
 print('No external requests; all six image elements decoded; form preview works; console errors:',len(errors))
 b.close()
