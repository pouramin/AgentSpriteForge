'use strict';
const videoId = ''; // YouTube video ID
const $ = id => document.getElementById(id);
const text = (en,fa) => "fa" === document.documentElement.lang ? fa : en;
const format = n => String(n).padStart(2,'0');
const originalTitle = document.title;
const localizable = Array.from(document.querySelectorAll('[data-fa]'));
for (const el of localizable) el.dataset.en = el.textContent;

const scenes = [
  ['court','Court of Two Streams','حیاط دو جویبار','A courier on the bridge below a tiled arch','پیک روی پل، روبه‌روی طاق کاشی‌کاری‌شده'],
  ['west','The Letter Hall','تالار نامه‌ها','Stacks of letters beside three arched doors','نامه‌ها کنار سه در طاقی'],
  ['garden','The Mirror Garden','باغ آینه','The pool reflects the stone arcade','بازتاب طاق‌های سنگی در حوض'],
  ['below','The Hidden Qanat','قنات پنهان','An underground waterway beneath a blue mosaic','آبراهی زیرزمینی زیر کاشی‌های آبی'],
  ['hall','Hall of Returning Bells','تالار پژواک زنگ‌ها','Three bells hang above a tiled star','سه زنگ بر فراز ستاره‌ای کاشی‌کاری‌شده']
];
let slide=0;
function showScene(change=0){
  slide=(slide+change+scenes.length)%scenes.length;
  const [file,en,fa,desc,descFa]=scenes[slide];
  $('scene').src='images/'+file+'.png';
  $('scene').alt=text(desc,descFa);
  $('room').textContent=text(en,fa);
  $('num').textContent=format(slide+1)+' / '+format(scenes.length);
}
$('prev').onclick=()=>showScene(-1);
$('next').onclick=()=>showScene(1);
$('help').onclick=()=>$('guide').showModal();

const groups=[conversation,artwork];
let group=0, step=0, copyTimer;
function selectButton(id,active) {
  Array.from($(id).children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)));
}
function updatePrompt(reveal=false){
  clearTimeout(copyTimer);
  const items=groups[group], [en,fa,body]=items[step];
  $('stage').textContent=text(en,fa);
  $('source').textContent=body;
  $('source').scrollTop=0;
  $('format').textContent=text('Original English · ','متن اصلی انگلیسی · ')+
    (step+1).toLocaleString(document.documentElement.lang)+text(' of ',' از ')+items.length.toLocaleString(document.documentElement.lang);
  $('copyPrompt').querySelector('span').textContent=text('Copy','کپی');
  $('advance').querySelector('span').textContent=step===items.length-1 ? text('First prompt','پرامپت اول') : text('Next prompt','پرامپت بعدی');
  selectButton('steps',step);
  if(reveal){
    const box=$('steps'), active=box.children[step];
    const rect=active.getBoundingClientRect(), parent=box.getBoundingClientRect();
    if(rect.top<parent.top || rect.bottom>parent.bottom) box.scrollTop+=rect.top-parent.top;
    if(rect.left<parent.left || rect.right>parent.right) box.scrollLeft+=(rect.left+rect.right-parent.left-parent.right)/2;
  }
}
function buildSteps(category,initial=0){
  group=category;
  step=initial;
  selectButton('categories',group);
  $('steps').replaceChildren(...groups[group].map(([en,fa],i)=>{
    const button=document.createElement('button');
    const number=document.createElement('span');
    number.className='index';
    number.textContent=format(i+1);
    button.append(number,text(en,fa));
    button.onclick=()=>{ step=i; updatePrompt(true); };
    return button;
  }));
  updatePrompt(true);
}
$('advance').onclick=()=>{step=(step+1)%groups[group].length;updatePrompt(true);};
$('copyPrompt').onclick=async()=>{
  const label=$('copyPrompt').querySelector('span');
  let done=false;
  try{
    await navigator.clipboard.writeText($('source').textContent);
    done=true;
  }catch{
    const range=document.createRange(),selection=window.getSelection();
    range.selectNodeContents($('source'));
    selection.removeAllRanges();
    selection.addRange(range);
    try{done=document.execCommand('copy');}catch{}
    if(done) selection.removeAllRanges();
  }
  label.textContent=done?text('Copied!','کپی شد'):text('Select & copy','انتخاب و کپی');
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>label.textContent=text('Copy','کپی'),2000);
};
const all=groups.map((list,i)=>[i?'Image prompts':'Codex prompts',...list.map(([title,,prompt],j)=>format(j+1)+' · '+title+'\n\n'+prompt)].join('\n\n')).join('\n\n\n');
$('downloadAll').href=URL.createObjectURL(new Blob(['The Last Lantern\n\n',all],{type:'text/plain;charset=utf-8'}));

let collection=0;
const designs=['A-Night-Signal','B-Valley-Glass','C-Paper-Pass','D-Woven-Echo','A-Pass-Courier','B-Wayfinder','C-Songkeeper','D-Caravan-Scout'];
function showDesigns(index){
  collection=index;
  selectButton('collections',index);
  $('artNote').textContent=index
    ? text('The Pass Courier’s ivory hood and red scarf stay visible even at 32 pixels tall.','کلاه عاجی و شال قرمز پیک گردنه حتی در اندازهٔ ۳۲ پیکسل هم به‌خوبی دیده می‌شوند.')
    : text('Four takes on the same courtyard. Valley Glass became the game’s world, with the light shifted toward dusk.','چهار برداشت از یک حیاط. برای دنیای بازی «درهٔ شیشه‌ای» را انتخاب کردیم و نورش را به گرگ‌ومیش نزدیک‌تر کردیم.');
  $('designs').replaceChildren(...designs.slice(index*4,index*4+4).map((file,i)=>{
    const n=index*4+i;
    const title=text(artwork[n][0],artwork[n][1]);
    const button=document.createElement('button');
    button.className=index?'design person':'design';
    const img=new Image();
    img.src='images/'+file+'.webp';
    img.alt='';
    img.loading='lazy';
    const name=document.createElement('strong');
    name.textContent=file[0]+' · '+title;
    button.append(img,name);
    if(n===1 || n===4) {
      button.classList.add('chosen');
      const badge=document.createElement('small');
      badge.textContent=text('Selected','منتخب');
      button.append(badge);
    }
    button.onclick=()=>{
      $('detail').src=img.src;
      $('detail').alt=title;
      $('artTitle').textContent=title;
      $('seePrompt').onclick=()=>{ $('viewer').close(); buildSteps(1,n); };
      $('viewer').showModal();
    };
    return button;
  }));
}
for(const [id,action] of [['categories',buildSteps],['collections',showDesigns]]){
  Array.from($(id).children).forEach((button,i)=>button.onclick=()=>action(i));
}
for(const modal of document.querySelectorAll('dialog')){
  modal.addEventListener('click',event=>{
    if(event.target!==modal) return;
    const rect=modal.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) modal.close();
  });
}
if(/^[a-zA-Z0-9_-]{11}$/.test(videoId)){
  const player=document.createElement('iframe');
  player.loading='lazy';
  player.src='https://www.youtube-nocookie.com/embed/'+videoId;
  player.title='The Last Lantern · TunnelLab';
  player.allowFullscreen=true;
  player.allow='encrypted-media; picture-in-picture; fullscreen';
  player.referrerPolicy='strict-origin-when-cross-origin';
  document.querySelector('.poster').replaceChildren(player);
  $('watch').href='https://www.youtube.com/watch?v='+videoId;
  Object.assign($('watch').firstElementChild.dataset,{en:'Watch on YouTube',fa:'تماشا در یوتیوب'});
}
function localize(language){
  const root=document.documentElement;
  root.lang=language;
  root.dir=text('ltr','rtl');
  document.title=text(originalTitle,'آخرین فانوس · تونل‌لب');
  localizable.forEach(el=>el.textContent=el.dataset[language]);
  const lang=$('language').querySelector('span');
  lang.textContent=text('فارسی','English');
  lang.lang=text('fa','en');
  lang.dir=text('rtl','ltr');
  $('prev').ariaLabel=text('Previous screenshot','تصویر قبلی');
  $('next').ariaLabel=text('Next screenshot','تصویر بعدی');
  document.querySelectorAll('.close').forEach(button=>button.ariaLabel=text('Close','بستن'));
  showScene();
  showDesigns(collection);
  buildSteps(group,step);
}
$('language').onclick=()=>{
  const target=text('fa','en');
  localize(target);
  try{localStorage.setItem('lantern.site.lang',target);}catch{}
};
let language='en';
try{if(localStorage.getItem('lantern.site.lang')==='fa')language='fa';}catch{}
localize(language);
