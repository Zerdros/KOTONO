import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connectTelegram } from '../src/telegram.js';

test('Нет SDK или открыт обычный браузер',()=>{
  connectTelegram(undefined);
  connectTelegram({platform:'unknown'});
});

test('WebView готов, поля обновляются, кнопка «Назад» выбирает действие текущего экрана',t=>{
  const events={}, css={}, calls=[];
  let update, back, controls=[];
  const root={querySelector:s=>controls.includes(s) ? {click:()=>calls.push(s)} : null};
  globalThis.MutationObserver=class {
    constructor(fn){update=fn;}
    observe(node){assert.equal(node,root);}
  };
  t.after(()=>delete globalThis.MutationObserver);
  const tg={
    platform:'android', isVersionAtLeast:()=>true,
    safeAreaInset:{top:28,bottom:12},contentSafeAreaInset:{top:48},
    viewportStableHeight:740,
    onEvent:(key,fn)=>{events[key]=fn;},
    ready:()=>calls.push('ready'), expand:()=>calls.push('expand'),
    disableVerticalSwipes:()=>calls.push('swipes'),
    BackButton:{show:()=>calls.push('show'),hide:()=>calls.push('hide'),onClick:fn=>{back=fn;}},
  };
  connectTelegram(tg,root,{setProperty:(key,val)=>{css[key]=val;}});
  assert.deepEqual(calls,['hide','swipes','ready','expand']);
  assert.equal(css['--mini-top'],'76px');
  assert.equal(css['--mini-bottom'],'12px');
  tg.safeAreaInset={left:35};
  events.safeAreaChanged();
  assert.equal(css['--mini-left'],'35px');
  tg.viewportStableHeight=410;
  events.viewportChanged();
  assert.equal(css['--mini-height'],'410px');
  for(const action of ['[data-mini="end"]','[data-back]:not(:disabled)','[data-pause]','[data-exit]']){
    controls=[action,'[data-menu]'];
    update();
    back();
    assert.deepEqual(calls.slice(-2),['show',action]);
  }
});

test('На старом клиенте доступны запуск и раскрытие окна',()=>{
  let count=0;
  connectTelegram({platform:'ios',onEvent(){},isVersionAtLeast:()=>false,ready(){count++;},expand(){count++;}}, {}, {setProperty(){}});
  assert.equal(count,2);
});

test('Переход через тестовое меню к каждой сцене всех 15 глав не меняет сохранения',async()=>{
  globalThis.Image=class {};
  globalThis.window={scrollTo(){}};
  let writes=0;
  globalThis.localStorage={getItem:()=>null,setItem:()=>writes++};
  const {openAdmin}=await import('../src/admin.js');
  const {chapters}=await import('../src/chapter.js');
  assert.equal(chapters.length,15);
  const handlers=new Set();
  let select, submit;
  const input={value:'test',focus(){}};
  const form={isConnected:true,querySelector:()=>input,addEventListener:(type,fn)=>{submit=fn;}};
  const app={
    querySelector:()=>form,
    addEventListener(type,fn){if(type==='change') select=fn; else handlers.add(fn);},
    removeEventListener(type,fn){handlers.delete(fn);},
  };
  const close=openAdmin(app,()=>{},async code=>code==='test');
  input.value='invalid';
  await submit({preventDefault(){}});
  assert.equal(input.value,'');
  assert.doesNotMatch(app.innerHTML,/data-chapter/);
  input.value='test';
  await submit({preventDefault(){}});
  assert.match(app.innerHTML,/data-chapter/);
  form.isConnected=false;
  const click=(key,value='')=>{
    const button={dataset:{[key]:value},hasAttribute:a=>a==='data-'+key,
      parentElement:{querySelector:s=>s==='[data-scene]'?{value:scene}:null}};
    for(const fn of [...handlers]) fn({target:{closest:()=>button}});
  };
  let scene;
  for(const [n,c] of chapters.entries()){
    select({target:{matches:()=>true,value:n}});
    assert.ok(app.innerHTML.includes('data-launch="'+n+'"'));
    for(scene=0;scene<c.pages.length;scene++){
      click('launch',n);
      assert.ok(app.innerHTML.includes('Тест · Сцена '+(scene+1)+' из '+c.pages.length),c.title);
      assert.doesNotMatch(app.innerHTML,/undefined|NaN/);
      const forward = app.innerHTML.includes('data-forward');
      assert.equal(app.innerHTML.includes('can-advance'),forward);
      assert.equal(app.innerHTML.includes('class="next-bar"'),forward);
      click('pause');
      assert.match(app.innerHTML,/data-chapter/);
    }
  }
  close();
  assert.equal(writes,0);
});

test('Telegram 8+ — полный экран, смена отступов и отказ клиента',()=>{
  const events={}, css={}, calls=[];
  const tg={
    platform:'ios',isVersionAtLeast:v=>v==='8.0',
    onEvent:(key,handler)=>{events[key]=handler;},
    ready:()=>calls.push('ready'), expand:()=>calls.push('expand'),
    requestFullscreen:()=>calls.push('full'),
  };
  const connect=()=>connectTelegram(tg,{}, {setProperty:(k,v)=>{css[k]=v;}});
  connect();
  assert.deepEqual(calls,['ready','full']);
  tg.isFullscreen=true;
  tg.safeAreaInset={top:40,bottom:25};
  tg.contentSafeAreaInset={top:50};
  events.fullscreenChanged();
  assert.equal(css['--mini-top'],'90px');
  assert.equal(css['--mini-bottom'],'25px');
  connect();
  events.fullscreenFailed();
  assert.deepEqual(calls,['ready','full','ready']);
  tg.isFullscreen=false;
  events.fullscreenFailed();
  assert.equal(calls.at(-1),'expand');
  tg.requestFullscreen=()=>{throw Error('Unsupported');};
  connect();
  assert.equal(calls.at(-1),'expand');
});

test('Системная кнопка сначала закрывает тетрадь и возвращает к предыдущей части сцены',async()=>{
  const {backTarget}=await import('../src/telegram.js');
  const controls=new Set(['.story details[open] summary','.story-pager .back:not(:disabled)','[data-back]:not(:disabled)']);
  const root={querySelector:s=>controls.has(s)?s:null};
  for (const selector of controls) {
    assert.equal(backTarget(root),selector);
    controls.delete(selector);
  }
  assert.equal(backTarget(root),undefined);
});

test('Фоны комнаты, улицы и остановки сохраняют пропорции одного кадра', async () => {
  const {stage} = await import('../src/actors.js');
  const {menu} = await import('../src/menu.js');
  const {previewProgress} = await import('../src/admin.js');
  const cases = [
    ['home',0,0], ['evening',768,0], ['hill',0,512], ['meeting',768,512],
  ];
  for (const [scene,x,y] of cases) {
    const html = stage({scene});
    assert.ok(html.includes(`viewBox="${x} ${y} 768 512"`),scene);
    assert.match(html,/preserveAspectRatio="xMidYMid slice"/);
  }
  assert.match(stage({scene:'desk'}),/preserveAspectRatio="xMaxYMid slice"/);
  assert.match(menu(previewProgress(0)),/viewBox="0 0 768 512"/);
  assert.doesNotMatch(stage({scene:'park'}),/scenes\.webp/);
});
