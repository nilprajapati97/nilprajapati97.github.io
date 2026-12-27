from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 for w in [1440,1024,768,390,320]:
  t=b.new_page(viewport={'width':w,'height':970}, reduced_motion='reduce')
  t.set_default_timeout(6000)
  t.goto(Path('index.html').resolve().as_uri())
  print(w,t.evaluate('document.documentElement.scrollWidth'))
  assert t.evaluate('document.documentElement.scrollWidth')==w
  for anchor in t.locator('a[href^="#"]').all():assert t.locator(anchor.get_attribute('href')).count()
  for i in [2,1,0]:
   t.locator('.switches button').nth(i).click()
   assert t.locator('#drawing text').count()==3
   t.locator('#choices button').nth(i).click()
   assert t.locator('.bar').count()==2
  t.locator('#theme').click()
  assert t.locator('html.light').count()
  with t.expect_download() as d:t.locator('a[download]').click()
  assert d.value.path().read_bytes()==Path('Anil-Prajapati-Resume.pdf').read_bytes()
  t.close()
 b.close()
