import { clips } from './voice-index.js';

let current, context;
const recent = new Map();

export function stopClip(){
  if(!current) return;
  const {cancel,button}=current;
  current=null;
  cancel?.();
  button.classList.remove('voicing');
  button.removeAttribute('aria-busy');
}

async function bufferedClip(Context,clip,url,done){
  // Resume inside the original tap so mobile browsers allow sound.
  if(!context || context.state==='closed') context=new Context();
  const ctx=context;
  if(ctx.state!=='running') await ctx.resume();
  if(current!==clip) return;
  let buffer=recent.get(clip.id);
  if(!buffer){
    const response=await fetch(url);
    if(!response.ok) throw new Error('Audio unavailable');
    buffer=await ctx.decodeAudioData(await response.arrayBuffer());
    if(current!==clip) return;
    if(recent.size>=16) recent.delete(recent.keys().next().value);
    recent.set(clip.id,buffer);
  }
  const source=ctx.createBufferSource();
  source.buffer=buffer;
  source.connect(ctx.destination);
  source.onended=done;
  source.start();
  clip.started=true;
  clip.cancel=()=>{
    source.onended=null;
    source.stop();
    source.disconnect();
  };
}

export function playClip(button,finished,failed){
  const id=clips[button.dataset.listen];
  if(!id || typeof Audio==='undefined') return false;
  if(current?.id===id) {
    current.next=null;
    return true;
  }
  // One pending request at most. A tap during loading still replaces the old request.
  if(current?.started){
    current.next={button,finished,failed};
    return true;
  }
  stopClip();
  const url=new URL('../assets/ja/'+id+'.mp3?v=mao-1',import.meta.url).href;
  const clip=current={id,button};
  button.classList.add('voicing');
  button.setAttribute('aria-busy','true');
  const end=callback=>{
    if(current!==clip) return;
    stopClip();
    callback?.();
    const next=clip.next;
    if(!current && next?.button.isConnected) playClip(next.button,next.finished,next.failed);
  };
  const fallback=()=>{
    if(current!==clip) return;
    try {
      const player=new Audio(url);
      clip.cancel=()=>{
        player.onended=player.onerror=null;
        player.pause();
      };
      player.onended=()=>end(finished);
      player.onerror=()=>end(failed);
      player.play()?.then(()=>{clip.started=true;},()=>end(failed));
    } catch { end(failed); }
  };
  const Context=globalThis.AudioContext || globalThis.webkitAudioContext;
  if(Context) bufferedClip(Context,clip,url,()=>end(finished)).catch(fallback);
  else fallback();
  return true;
}

export function clipButton(text,compact=false){
  if(!Object.hasOwn(clips,text)) return '';
  return `<button type="button" class="clip" data-listen="${text}" aria-label="Послушать ${text}">▶${compact?'':' <span lang="ja">'+text+'</span>'}</button>`;
}

export function examples(page,solved,sent){
  if(page.hear || page.recording || page.compare || page.compareTopic) return '';
  if(!solved && (page.answers || page.match || page.envelope || page.rule || page.beat)) return '';
  const shown=new Set([page.word,page.kana,page.sample,page.voice,...(page.lines||[]).map(line=>line[0])].map(s=>clips[s]));
  const buttons=[];
  function include(text){
    if(!text) return;
    text=text.replaceAll(' ','');
    if(!clips[text] || shown.has(clips[text])) return;
    shown.add(clips[text]);
    buttons.push(clipButton(text));
  }
  if(page.answers){
    include(page.answers[page.correct]);
    include(page.answers[page.also]);
    if(!buttons.length) include(page.card?.slice(2));
  }
  if(page.rule) return '';
  if(page.roster) ['こと','ゆい',...(page.together||solved?['みお']:[])].forEach(include);
  if(page.intro) ['なまえ','すきなもの'].forEach(include);
  if(page.sent) include(sent);
  for(const text of [page.text,...(page.chat||[]).map(row=>row[1])]){
    // A recorded sentence takes precedence over its individual words.
    for(const [fragment] of text.matchAll(/[ぁ-ゖー]+(?:[、。 　]+[ぁ-ゖー]+)*[。？！]?/gu)){
      const joined=fragment.replace(/[ 　]/g,'');
      const phrase=[joined,joined+'。',joined.replace(/。$/,'')].find(s=>clips[s]);
      if(!phrase){
        // Keep vocabulary practice when the whole phrase has no recording.
        for(const [word] of fragment.matchAll(/[ぁ-ゖー]{2,}/gu)) include(word);
        continue;
      }
      // Never present a standalone topic marker as the syllable "ha".
      if(phrase==='は' && /частиц|тем[ыуа]/i.test(text)) continue;
      if(phrase.length>1 || !page.word) include(phrase);
    }
  }
  return buttons.length ? '<div class="clip-row">'+buttons.join('')+'</div>' : '';
}
