const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slides = all('.scenes img');
const tabs = all('.tabs button');
let current = 0, paused = reduced.matches;

function change(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((image,i) => {
    image.classList.toggle('active', i === current);
    image.setAttribute('aria-hidden', i !== current);
    tabs[i].setAttribute('aria-pressed', i === current);
  });
}
function playback() {
  one('header').classList.toggle('paused', paused || document.hidden || !!one('dialog[open]') || scrollY >= innerHeight);
  one('#pause').textContent = paused ? '▶' : 'Ⅱ';
  one('#pause').setAttribute('aria-label',paused ? 'Reproduzir apresentação' : 'Pausar apresentação');
}
tabs.forEach((tab,i) => {
  tab.onclick = () => change(i);
  tab.onanimationend = e => {
    if(e.animationName === 'progress' && current === i && !paused) change(i+1);
  };
});
one('#prev').onclick = () => change(current-1);
one('#next').onclick = () => change(current+1);
one('#pause').onclick = () => {
  paused = !paused;
  playback();
};
if(reduced.matches) one('#pause').hidden=true;
let start;
one('header').ontouchstart = e => start=e.touches[0].clientX;
one('header').ontouchend = e => {
  const delta = e.changedTouches[0].clientX-start;
  if(Math.abs(delta)>65) change(current+(delta<0?1:-1));
};
const menu = one('#menu');
function toggle(open){
  one('nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.textContent=open?'×':'☰';
}
menu.onclick=()=>toggle(!one('nav').classList.contains('open'));
one('nav').onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
all('.build details').forEach((step,i)=>step.ontoggle=()=>{
  if(!step.open)return;
  all('.build details').forEach(other=>{if(other!==step)other.open=false});
  one('.build').classList.toggle('install',i===1);
});
const model=one('#model'), quote=one('#quote');
const copy=[
 'Os dois pavimentos se voltam para a piscina. Uma varanda coberta prolonga a sala e cria um lugar à sombra para receber amigos.',
 'A planta térrea liga os ambientes ao jardim. Uma varanda contínua protege as aberturas e convida a ficar ao ar livre.',
 'Uma suíte independente para hóspedes ou estadias curtas. A frente de vidro abre o quarto para a paisagem, e as cortinas preservam a privacidade.'
];
let selected;
all('.cards button').forEach((card,i)=>card.onclick=()=>{
  selected=i;
  one('#model img').src=slides[i].src;
  one('#model img').alt=slides[i].alt;
  one('#model h2').textContent=one('select').options[i].text;
  one('#model p').textContent=copy[i];
  model.showModal();
  playback();
});
function budget(i=3){
  one('select').selectedIndex=i;
  quote.showModal();
  playback();
}
one('#choose').onclick=()=>{model.close();budget(selected)};
all('[data-quote]').forEach(btn=>btn.onclick=()=>budget());
all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclose=playback;
});
one('form').onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(e.currentTarget);
  const message=['Olá, Fortaleza Modular! Gostaria de um orçamento.', 'Referência: '+data.get('modelo'), 'Cidade: '+(data.get('cidade').trim()||'a definir'), 'Área: '+(data.get('area')?data.get('area')+' m²':'a definir')].join('\n');
  window.open('https://wa.me/5543999881312?text='+encodeURIComponent(message),'_blank','noopener');
};
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('seen');observer.unobserve(entry.target)}
}));
all('.reveal').forEach(el=>observer.observe(el));
function scrollUpdate(){
  one('.wa').classList.toggle('visible',scrollY>innerHeight*.65);
  playback();
}
addEventListener('scroll',scrollUpdate,{passive:true});
document.addEventListener('visibilitychange',playback);
change(0);
scrollUpdate();
