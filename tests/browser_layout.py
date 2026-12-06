from playwright.sync_api import sync_playwright
from datetime import date,timedelta
import os
from pathlib import Path
from bs4 import BeautifulSoup
import json,base64,re
p=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((p/'index.html').read_text(),'html.parser')
ids=[x['id'] for x in soup.select('[id]')]; assert len(ids)==len(set(ids)); assert all(a['href'][1:] in ids for a in soup.select('a[href^="#"]')); assert len(soup.select('h1'))==1
assert all(i.has_attr('alt') and i.has_attr('width') and i.has_attr('height') for i in soup.select('img'))
assert set(x['data-booking-service'] for x in soup.select('[data-booking-service]'))==set(x['value'] for x in soup.select('select[name=service] option[value]') if x['value'])
def load(page, scripts=True):
 html=(p/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+ (p/'style.css').read_text()+'</style>')
 for name in ('booking-rules.js','script.js','motion.js'):
  html=html.replace(f'<script src="{name}" defer></script>', '<script>'+ (p/name).read_text()+'</script>' if scripts else '')
 for f in (p/'assets').iterdir():
  mime={'.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'}[f.suffix]
  html=html.replace('src="assets/'+f.name+'"','src="data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()+'"')
 page.set_content(html,wait_until='load')
print('Static structure: PASS',len(ids),'IDs',len(soup.select('a[href^="#"]')),'anchors')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 print('Chromium',b.version)
 errors=[]
 for w in [320,390,720,768,1024,1100,1101,1440,1920]:
  page=b.new_page(viewport={'width':w,'height':900},reduced_motion='reduce');page.on('pageerror',lambda e:errors.append(str(e)))
  load(page);assert page.locator('#bookingForm').is_visible();assert page.locator('#copyBooking').is_hidden();assert 'Sad?' in page.locator('h1').inner_text();assert 'Ayo Padel!' in page.locator('h1').inner_text()
  over=page.evaluate('document.documentElement.scrollWidth > innerWidth'); assert not over, (w,page.evaluate('document.documentElement.scrollWidth'))
  assert page.locator('h1').is_visible();assert page.locator('.nav-actions .button').is_visible()
  if w<=1100:
   assert page.locator('.menu-toggle').is_visible();page.locator('.menu-toggle').click();assert page.locator('#mobileMenu').is_visible();page.keyboard.press('Escape');assert page.locator('#mobileMenu').is_hidden();assert page.locator('.menu-toggle').evaluate('(e)=>e===document.activeElement')
  else: assert page.locator('.desktop-nav').is_visible() and page.locator('.menu-toggle').is_hidden()
  if w in [390,1440]:
   assert page.evaluate("async ()=>{for(const i of document.images){i.loading='eager';await i.decode();if(!i.naturalWidth)return false;}return true}");page.screenshot(path=str(p/f'layout-{w}.png'),full_page=True) if os.environ.get('SADEL_SCREENSHOTS')=='1' else None
  page.close();print(f'Width {w}: no horizontal overflow, navigation/form visible PASS')
 page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');page.on('pageerror',lambda e:errors.append(str(e)));load(page)
 page.locator('.menu-toggle').click();page.locator('#mobileMenu a[href="#play"]').click();assert page.locator('#mobileMenu').is_hidden();assert page.locator('#play').evaluate('(e)=>e===document.activeElement')
 page.locator('button[type=submit]').click();assert page.locator('select[name=service]').get_attribute('aria-invalid')=='true';assert page.locator('#err-service').is_visible();assert page.locator('select[name=service]').evaluate('(e)=>e===document.activeElement');page.locator('#fillExample').click();assert page.locator('input[name=contact]').input_value()=='0000000000';assert page.locator('input[name=name]').input_value()=='Pemain Contoh';assert page.locator('#sendWhatsApp').is_hidden();page.locator('button[type=submit]').click();assert page.locator('#bookingPreview').is_visible();assert page.locator('#copyBooking').is_visible();assert page.locator('[data-summary=service]').inner_text()=='Sewa lapangan';assert '10.00–11.00' in page.locator('[data-summary=time]').inner_text();assert page.locator('#previewTitle').evaluate('(e)=>e===document.activeElement');assert page.locator('#sendWhatsApp').is_hidden();print('Sample form and preview-only handoff PASS')
 for service,label in [('Court rental','Sewa lapangan'),('Coaching','Pelatihan'),('Open play','Main bersama'),('Event','Acara kelompok')]:
  page.locator(f'[data-booking-service="{service}"]').first.click();assert page.locator('select[name=service]').input_value()==service
  page.locator('input[name=name]').fill('Demo');page.locator('input[name=date]').fill(str(date.today()+timedelta(days=2)));page.locator('input[name=time]').fill('10:00');page.locator('select[name=duration]').select_option('60');page.locator('select[name=players]').select_option('4');page.locator('input[name=contact]').fill('081234567890');page.locator('button[type=submit]').click();assert page.locator('#bookingPreview').is_visible();assert f'Sesi: {label}' in page.locator('#bookingMessage').input_value();assert 'tidak ada pesan' in page.locator('#formFeedback').inner_text()
  page.locator('input[name=name]').fill('Demo Baru');assert page.locator('#bookingPreview').is_hidden()
 page.locator('input[name=time]').fill('22:00');page.locator('select[name=duration]').select_option('120');page.locator('button[type=submit]').click();assert page.locator('#bookingPreview').is_hidden();assert page.locator('#formFeedback').inner_text()
 page.locator('input[name=time]').fill('10:00');page.locator('select[name=duration]').select_option('60');page.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async (x)=>{window.copied=x}}})");page.locator('button[type=submit]').click();page.locator('#copyBooking').click();assert 'Sesi: Acara kelompok' in page.evaluate('window.copied');page.evaluate("()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')}}");page.locator('#copyBooking').click();assert 'manual' in page.locator('#formFeedback').inner_text();print('Booking: 4 services, preview, invalidation, close time, clipboard success/denial PASS')
 page.locator('.faq summary').first.click();assert page.locator('.faq details').first.get_attribute('open') is not None
 # Live timing and selection agree with the validator; test exact boundaries.
 page.locator('input[name=time]').fill('21:30');page.locator('select[name=duration]').select_option('90');assert '21.30–23.00' in page.locator('#sessionTiming').inner_text();assert page.locator('#sessionEstimate').get_attribute('data-state')=='valid'
 assert page.locator('.service[data-selected] h3').inner_text()=='Acara kelompok'
 page.locator('select[name=duration]').select_option('120');assert 'melewati' in page.locator('#sessionTiming').inner_text();assert page.locator('#sessionEstimate').get_attribute('data-state')=='invalid'
 page.locator('input[name=time]').fill('10:00');page.locator('select[name=duration]').select_option('60');page.evaluate("()=>{navigator.clipboard.writeText=()=>new Promise(resolve=>{window.finishCopy=resolve})}");page.locator('button[type=submit]').click();page.locator('#copyBooking').click();page.locator('input[name=name]').fill('Data berubah');page.evaluate('window.finishCopy()');page.wait_for_timeout(50);assert page.locator('#bookingPreview').is_hidden();assert page.locator('#formFeedback').inner_text()==''
 print('Timing estimate, selected card, stale clipboard completion PASS')
 page.close()
 # Standard-motion desktop: entrance is optional, pointer movement resets and respects changed preference.
 page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference');page.on('pageerror',lambda e:errors.append(str(e)));load(page)
 page.wait_for_timeout(500);page.evaluate("()=>{window.motionCalls=0;const animate=Element.prototype.animate;Element.prototype.animate=function(...args){window.motionCalls++;return animate.apply(this,args)}}");page.locator('#space').scroll_into_view_if_needed();page.wait_for_function('window.motionCalls>0');page.evaluate("window.scrollTo({top:0,behavior:'instant'})");page.wait_for_timeout(500);frame=page.locator('.hero-photo .media-frame');box=frame.bounding_box();assert box;page.mouse.move(box['x']+box['width']*.8,box['y']+box['height']*.5);page.wait_for_function("document.querySelector('.hero-photo .media-frame').style.getPropertyValue('--pan-scale')==='1.04'");page.mouse.move(5,5);page.wait_for_function("!document.querySelector('.hero-photo .media-frame').style.getPropertyValue('--pan-scale')");page.mouse.move(box['x']+box['width']*.8,box['y']+box['height']*.5);page.wait_for_function("document.querySelector('.hero-photo .media-frame').style.getPropertyValue('--pan-scale')==='1.04'");page.emulate_media(reduced_motion='reduce');page.wait_for_function("!document.querySelector('.hero-photo .media-frame').style.getPropertyValue('--pan-scale')");assert page.locator('.hero-photo img').evaluate("e=>getComputedStyle(e).transform")=='none';page.mouse.move(box['x']+box['width']*.3,box['y']+box['height']*.5);page.wait_for_timeout(100);assert not frame.evaluate("e=>e.style.getPropertyValue('--pan-scale')");page.close();print('Scroll entrance, pointer pan, reset, live reduced-motion change PASS')
 page=b.new_page(viewport={'width':390,'height':844},reduced_motion='no-preference',is_mobile=True,has_touch=True);page.on('pageerror',lambda e:errors.append(str(e)));load(page);page.locator('.menu-toggle').click();assert page.locator('#mobileMenu').is_visible();page.keyboard.press('Escape');assert page.locator('#mobileMenu').is_hidden();assert page.locator('h1').is_visible();page.locator('.faq summary').first.click();assert page.locator('.faq details').first.get_attribute('open') is not None;page.close();print('Touch viewport with standard motion, menu/FAQ PASS')
 page=b.new_page(viewport={'width':320,'height':900},java_script_enabled=False);load(page,False);assert page.locator('.desktop-nav').is_visible();assert page.locator('#bookingForm').is_hidden();assert page.locator('#bookingUnavailable').is_visible();print('No JS: fallback navigation and form protection PASS');page.close();assert not errors,errors
 print('Page errors:',len(errors));b.close()
