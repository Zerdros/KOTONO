// Measure with the WebView's fonts and actual safe area. Only the current scene
// is laid out. Moving between its panels must never advance story progress.
let observer;
export function fitStory(story, resumeTask = false) {
  observer?.disconnect();
  if (!story?.getBoundingClientRect) return;
  const panel = story.querySelector('.location-panel');
  const grid = panel.parentElement;
  const book = panel.querySelector(':scope > details');
  const updateBook = book && bindBook(book);
  const pager = document.createElement('div');
  pager.className = 'story-pager';
  pager.innerHTML = '<button class="back" aria-label="Предыдущая часть">←</button><span></span><button class="secondary">Читать дальше →</button>';
  const [prev, label, next] = pager.children;
  // Split a long test report at answer boundaries, retaining every correction.
  const report = panel.querySelector('.exam-result');
  const corrections = report?.querySelector('details');
  if (corrections) {
    const rows = [...corrections.querySelectorAll('p')];
    const list = document.createElement('p');
    list.innerHTML = rows.map(row=>row.innerHTML).join('<br>');
    corrections.replaceChildren(corrections.querySelector('summary'),list);
  }
  const updateCorrections = corrections && bindBook(corrections);
  if (report) {
    const rows = [...report.querySelectorAll(':scope > div')];
    const after = report.nextElementSibling;
    for (let i=6;i<rows.length;i+=6) {
      const part = report.cloneNode(false);
      part.append(...rows.slice(i,i+6));
      panel.insertBefore(part,after);
    }
  }
  const nodes = [...panel.children];
  const pages = [];
  let index = 0;
  function display(i) {
    index = i;
    for (const el of nodes) el.hidden = !pages[i].includes(el);
    prev.disabled = i === 0;
    label.textContent = (i+1)+' / '+pages.length;
    next.hidden = i === pages.length-1;
    next.textContent = pages[i+1]?.some(el=>el.matches('.picnic-order,.parcel-photos:has([data-trace]),.puzzle,.may-options,.picks')) ? 'Задание ›' : 'Далее ›';
  }
  pager.onclick = event => {
    event.stopPropagation();
    if (event.target === prev || event.target === next) display(index + (event.target === next ? 1 : -1));
  };
  function layout() {
    if (!story.isConnected) return;
    const current = pages[index]?.find(el=>el.matches('.picnic-order,.parcel-photos:has([data-trace]),.puzzle,.may-options,.picks,.next-bar,.print-window'));
    pages.length = 0;
    pager.remove();
    nodes.forEach(el=>{el.hidden=false;});
    story.classList.remove('dense');
    if (getComputedStyle(story).getPropertyValue('--fit').trim() !== 'yes') return;
    const fits = () => panel.getBoundingClientRect().height <= grid.clientHeight -
      (getComputedStyle(grid).getPropertyValue('--reserve').trim() === 'side' ? 0 : 104);
    if (fits()) return;
    story.classList.add('dense');
    if (fits()) return;
    story.querySelector('.location-heading').append(pager);
    label.textContent='1 / 9';
    next.hidden=false;
    const groups = [];
    // Keep small items, e.g. a caption and its button, with the related task.
    for (const el of nodes) {
      el.hidden=true;
      if (el.matches('.next-bar,details,.picks,[role]:empty') && groups.length) groups.at(-1).push(el);
      else groups.push([el]);
    }
    let page=[];
    for (const group of groups) {
      group.forEach(el=>{el.hidden=false;});
      if (page.length && !fits()) {
        pages.push(page);
        page.forEach(el=>{el.hidden=true;});
        page=[];
      }
      page.push(...group);
    }
    pages.push(page);
    if (pages.length===1) pager.remove();
    const result = pages.findIndex(group=>group.some(el=>el.matches('[role=status]:not(:empty)')));
    const task = result>=0 ? result : pages.findIndex(group=>group.some(el=>el.matches('.picnic-order,.parcel-photos:has([data-trace]),.puzzle,.may-options,.picks,.print-window')));
    const target = current ? pages.findIndex(group=>group.includes(current)) : -1;
    display(target>=0 ? target : resumeTask && task>=0 ? task : Math.min(index,pages.length-1));
    resumeTask=false;
  }
  layout();
  if (typeof ResizeObserver!=='undefined') {
    let size = story.clientWidth+'x'+story.clientHeight;
    observer = new ResizeObserver(()=>{
      const now = story.clientWidth+'x'+story.clientHeight;
      if (now===size) return;
      size=now;
      layout();
      updateBook?.();
      updateCorrections?.();
    });
    observer.observe(story);
  }
}

// The notebook is generated from trusted local vocabulary, one entry per line.
function bindBook(book) {
  const text = book.querySelector('p');
  const original = text.innerHTML;
  const lines = original.split('<br>');
  const controls = document.createElement('div');
  controls.className='book-pages';
  controls.innerHTML='<button class="back" aria-label="Предыдущие записи">←</button><span></span><button class="back" aria-label="Следующие записи">→</button>';
  const [prev,label,next] = controls.children;
  let start=0;
  const starts=[];
  function render() {
    if (!book.open || getComputedStyle(book).position!=='fixed') {
      controls.remove();
      text.innerHTML=original;
      return;
    }
    book.append(controls);
    let end=start;
    do {
      text.innerHTML=lines.slice(start,end+1).join('<br>');
      if (end>start && book.scrollHeight>book.clientHeight) break;
      end++;
    } while (end<lines.length);
    text.innerHTML=lines.slice(start,end).join('<br>');
    prev.disabled=!starts.length;
    next.disabled=end===lines.length;
    label.textContent=(start+1)+'–'+end+' / '+lines.length;
    controls.onclick=event=>{
      event.stopPropagation();
      if (event.target===next) { starts.push(start); start=end; }
      else if (event.target===prev) start=starts.pop();
      else return;
      render();
    };
  }
  book.addEventListener('toggle',render);
  return render;
}
