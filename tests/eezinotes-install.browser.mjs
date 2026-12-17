import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try{
  const page=await browser.newPage({viewport:{width:393,height:852}});
  await page.goto('http://127.0.0.1:8768/');
  await page.locator('#eezinotes').getByRole('link',{name:'Install EeziNotes'}).click();
  await page.waitForURL('**/install/eezinotes/**');
  assert.equal(await page.getByRole('heading',{name:'Install EeziNotes'}).count(),1);
  assert.match(await page.getByRole('status').innerText(),/not available yet/);
  assert.equal(await page.getByRole('link',{name:'Download EeziNotes for Android'}).count(),0);
  console.log('Mobile installation route passed');
}finally{await browser.close();}
