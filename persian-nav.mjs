const sheet='[data-slot="compact-nav-sheet"]';
async function ready(open, reducedMotion) {
 const page=await open('/issues',{viewport:{width:390,height:844},locale:'fa',reducedMotion});
 await page.context().addCookies([{name:'multica-locale',value:'fa',url:page.url()}]);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.documentElement.dir==='rtl');
 await page.getByRole('button',{name:'Toggle left sidebar'}).waitFor({state:'visible',timeout:60000});
 return page;
}
export default async function({open,sample,record,check,checks}) {
 for (const reduced of [false,true]) {
  const page=await ready(open,reduced);
  const frames=await sample(page, reduced?'Persian nav reduced motion':'Persian nav motion',{sheet},()=>page.getByRole('button',{name:'Toggle left sidebar'}).click());
  const x=checks.track(frames,'sheet','x');
  check(`${reduced?'Reduced motion':'Motion'}: sheet stays at right edge`,{ok:Math.abs((frames.at(-1)?.rects.sheet?.x??-1000)+(frames.at(-1)?.rects.sheet?.w??0)-390)<1,detail:`right edge ${((frames.at(-1)?.rects.sheet?.x??0)+(frames.at(-1)?.rects.sheet?.w??0)).toFixed(1)}px`});
  check(`${reduced?'Reduced motion':'Motion'}: sheet ${reduced?'moves instantly':'does not reverse'}`,reduced?checks.instant(x):checks.monotonic(x));
 }
 const page=await ready(open,false);
 await record(page,'persian-mobile-nav',{x:0,y:0,width:390,height:844},async()=>{await page.getByRole('button',{name:'Toggle left sidebar'}).click();await page.waitForTimeout(800);await page.keyboard.press('Escape')});
}
