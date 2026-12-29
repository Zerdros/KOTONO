import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { connectTelegram } from '../src/telegram.js';

const root = new URL('../', import.meta.url);
const read = file=>readFileSync(new URL(file,root),'utf8');

test('Публикуемые файлы не содержат распространённых форматов секретов',()=>{
  // Report only a file name. Never expose a matched value in a CI log.
  const formats = [
    /\b\d{5,14}:[A-Za-z0-9_-]{30,50}/,
    /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/,
    /(?:gh[pousr]_|github_pat_|sk-(?:proj-)?|xox[baprs]-|AIza|AKIA|ASIA|glpat-|sk_live_|rk_live_)[a-zA-Z0-9_-]{15,}/,
    /\b(?:token|secret|bot[_-]?token|api[_-]?key|password|passwd|authorization|access[_-]?key|client[_-]?secret)["']?\s*[:=]\s*["'][^"'\n]{5,}["']/i,
    /\bBearer\s+[\w./+-]{10,}/i,
  ];
  for (const dir of ['src','assets','bot','docs','.']) {
    for (const f of readdirSync(new URL(dir+'/',root),{withFileTypes:true})) {
      if (!f.isFile() || f.name.startsWith('.')) continue;
      const path=dir+'/'+f.name;
      const text=read(path);
      if (formats.some(pattern=>pattern.test(text))) assert.fail('Проверьте секреты в '+path);
    }
  }
});

test('Политика страницы ограничивает скрипты, отправку данных и встраивание ресурсов',()=>{
  const html=read('index.html');
  const policy=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1].split('; ');
  for(const name of ['default-src','object-src','base-uri','form-action','frame-src','worker-src']) {
    assert.ok(policy.includes(name+" 'none'"));
  }
  for(const name of ['connect-src','media-src']) assert.ok(policy.includes(name+" 'self'"));
  assert.ok(policy.includes("script-src 'self' https://telegram.org/js/telegram-web-app.js"));
  assert.ok(html.includes('name="referrer" content="no-referrer"'));
  for(const name of ['server.js','test','docs','bot']) assert.ok(read('_config.yml').split('\n').includes('  - '+name));
});

test('Значения отступов WebView проверяются перед подстановкой в стили',()=>{
  const css={};
  connectTelegram({platform:'ios',ready(){},expand(){},onEvent(){},
    safeAreaInset:{top:'32',bottom:-7,left:Infinity,right:24},
    contentSafeAreaInset:{right:8},viewportStableHeight:Infinity
  },{}, {setProperty:(name,value)=>{css[name]=value;}});
  assert.deepEqual(css,{'--mini-top':'0px','--mini-bottom':'0px','--mini-left':'0px','--mini-right':'32px'});
});
