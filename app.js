'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const prefers=matchMedia('(prefers-reduced-motion:reduce)');
const byId=new Map(pieces.map(p=>[p.id,p]));
const services={bh:'Posters',ps:'Explainers',ebg:'Illustrations',photo:'Photography'};
const series={
 bh:['Poster','https://x.com/bharatamverse','A poster from one of my own projects. I can make one like this for an event, offer, product or launch.'],
 ps:['Explainer','https://x.com/psychsync_','An explainer from one of my own projects. I can make a post or a small set of slides like this for you.'],
 ebg:['Illustration','https://x.com/eBhagavadGeeta','An illustration from one of my own projects. I can make a cover, a scene or a set of pictures for your story.'],
 photo:['Personal photography','https://mallow.art/u/vipul','A photograph of my own, taken with a camera.']
};
const EMAIL='veeepulll@gmail.com';
const MAIL_SUBJECT="A design I'd like to make";
function mailLink(make){
 const body="Hi veeepulll,\n\nI'd like to make:"+(make?' '+make:'')+"\n\nI'll use it for (optional):\n\nWhen I need it (optional):\n";
 return 'mailto:'+EMAIL+'?subject='+encodeURIComponent(MAIL_SUBJECT)+'&body='+encodeURIComponent(body)
}
const menu=$('#menu'),nav=$('#nav'),viewer=$('#viewer');
function expand(open){
 const wasOpen=nav.classList.contains('open');
 menu.textContent=open?'Close':'Menu';
 menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);
 if(open&&!wasOpen&&!prefers.matches)nav.animate([{height:'0px',opacity:0},{height:nav.offsetHeight+'px',opacity:1}],{duration:400,easing:'cubic-bezier(.2,.7,.2,1)'})
}
menu.onclick=()=>expand(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){expand(false);menu.focus()}
});
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('nav a'))expand(false)});
const params=new URLSearchParams(location.search);
const section=Object.hasOwn(services,params.get('type'))?params.get('type'):'all';
const pad=v=>String(v).padStart(2,'0');
const cards=$$('#archive .piece'),arc=$$('.tile'),archive=$('#archive'),art=$('#art');
let group=[],page=1,view='grid',current=null,returnTo=null,fromHere=false;
function updateQuery(){
 const url=new URL(location.href);
 for(const [k,v] of Object.entries({q:$('#find').value,view:view==='list'?view:'',page:page>1?page:''})){
  if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)
 }
 history.replaceState(history.state,'',url.href)
}
function display(){
 const q=$('#find').value.trim().toLocaleLowerCase();
 group=pieces.filter(w=>(section==='all'||w.section===section)&&[w.title,w.collection,w.alt,services[w.section],w.id].some(s=>s.toLocaleLowerCase().includes(q)));
 const pages=Math.ceil(group.length/12);
 page=Math.max(1,Math.min(page,pages));
 const start=(page-1)*12,seen=new Set(group.slice(start,start+12).map(w=>w.id));
 for(const el of cards)el.hidden=!seen.has(el.dataset.piece);
 archive.classList.toggle('list',view==='list');
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
 const prefix=section==='photo'?'Photography · camera':section==='all'?'All work':services[section];
 $('#results').textContent=prefix+'   /   '+(group.length?(start+1)+'–'+(start+seen.size)+' of '+group.length:'0 works');
 $('#empty').hidden=!!group.length;
 const pagination=$('#pages');pagination.replaceChildren();
 if(pages>1)for(let n=1;n<=pages;n++){
  const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-label','Page '+n);
  if(n===page)b.setAttribute('aria-current','page');
  b.onclick=()=>{page=n;display();updateQuery();$('.filterbar').scrollIntoView();$('#results').tabIndex=-1;$('#results').focus({preventScroll:true})};
  pagination.append(b)
 }
}
if(archive){
 $('#find').value=params.get('q')||'';
 view=params.get('view')==='list'?'list':'grid';page=parseInt(params.get('page'),10)||1;
 for(const a of $$('[data-filter]')){
  if(a.dataset.filter===section)a.setAttribute('aria-current','true');
  a.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey)return;
   if(view==='list'){e.preventDefault();const url=new URL(a.href);url.searchParams.set('view',view);location.assign(url)}
  }
 }
 const follow=$('#collectionLink');follow.href=section==='all'?'https://x.com/VipulPapriwal':series[section][1];
 follow.textContent=section==='photo'?'Mallow ↗':'Follow on X ↗';
 $('#find').oninput=()=>{page=1;display();updateQuery()};
 $$('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;display();updateQuery()});
 display()
}
function pieceGroup(el){
 if(archive)return group;
 return $$('[data-piece]').filter(a=>(el.classList.contains('tile')?a.classList.contains('tile'):a.parentElement.closest('section,.ticker')===el.parentElement.closest('section,.ticker'))).map(a=>byId.get(a.dataset.piece))
}
function openPiece(w,el){
 if(!archive)group=pieceGroup(el);
 returnTo=el;fromHere=true;
 history.pushState({piece:w.id},'','#'+w.id);
 syncViewer()
}
$$('[data-piece]').forEach(el=>el.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();openPiece(byId.get(el.dataset.piece),el)
}));
function syncViewer(){
 const item=byId.get(location.hash.slice(1));
 const origin=!viewer.open&&fromHere?returnTo?.getBoundingClientRect():null;
 if(!item){
  if(viewer.open){viewer.close();if(returnTo?.isConnected&&!returnTo.hidden)returnTo.focus({preventScroll:true})}
  fromHere=false;return
 }
 current=item;
 if(!group.includes(item)){
  const target=$$('[data-piece]').find(a=>a.dataset.piece===item.id);
  group=target&&!archive?pieceGroup(target):pieces.filter(p=>p.section===item.section)
 }
 const k=item.section,photo=k==='photo';
 const [label,follow,copy]=series[k];
 $('#place').textContent=pad(group.indexOf(item)+1)+' / '+pad(group.length);
 $('#back').hidden=$('#forward').hidden=group.length===1;
 $('#original').href=$('#size').href=item.full;
 $('#size').textContent=item.width+' × '+item.height+' ↗';
 art.alt=item.alt;art.src=item.full;
 $('#medium').textContent=label+(photo?'':' · AI');
 $('#piece-title').textContent=item.title;
 $('#series').href='work.html?type='+k;
 $('#series').textContent=(photo?'All photographs':'More '+services[k].toLowerCase())+' ↗';
 $('#invite').textContent=copy;
 const a=$('#request');
 a.href=photo?follow:'contact.html?type='+k+'&art='+item.id;
 a.textContent=photo?'View Mallow ↗':'Email me ↗';
 a.target=photo?'_blank':'_self';a.rel='noopener';
 if(!viewer.open){
  viewer.showModal();
  $('#close').focus({preventScroll:true});
 }
 viewer.scrollTop=0;fanOut(origin)
}
function fanOut(origin){
 const stage=$('#plates'),focus=$('#stack'),frame=$('#original');
 const index=group.indexOf(current);
 const canFan=group.length>2;
 focus.hidden=!canFan;
 stage.classList.toggle('single',!canFan);
 for(const [name,sign] of [['before',-1],['after',1]]){
  const card=$('#plates .'+name),next=group[(index+sign+group.length)%group.length];
  card.querySelector('img').src=next.thumb;
  card.setAttribute('aria-label','View '+next.title);card.onclick=()=>turn(sign);
 }
 function setMode(single){
  stage.classList.toggle('single',single);
  focus.textContent=single?'Spread artworks':'Focus on artwork';
  focus.setAttribute('aria-pressed',String(single));
  $$('#plates button').forEach(b=>b.inert=single)
 }
 setMode(!canFan);focus.onclick=()=>setMode(!stage.classList.contains('single'));
 stage.getAnimations({subtree:true}).forEach(a=>a.cancel());
 if(prefers.matches)return;
 const target=frame.getBoundingClientRect();
 const transform=origin?'translate('+(origin.x+origin.width/2-target.x-target.width/2)+'px,'+(origin.y+origin.height/2-target.y-target.height/2)+'px) scale('+origin.width/target.width+','+origin.height/target.height+')':'translateY(12px) scale(.94)';
 const easing='cubic-bezier(.2,.7,.2,1)';
 frame.animate([{transform,opacity:origin?.width?1:.5},{transform:'none',opacity:1}],{duration:origin?420:320,easing});
 if(canFan)for(const side of $$('#plates button')){
  side.animate([{transform:'none',opacity:0},{transform:getComputedStyle(side).transform,opacity:1}],{duration:650,delay:origin?210:50,fill:'backwards',easing})
 }
}
function turn(d){
 const w=group[(group.indexOf(current)+d+group.length)%group.length];
 history.replaceState(history.state,'','#'+w.id);syncViewer()
}
function closeViewer(){
 if(fromHere){history.back();return}
 history.replaceState(null,'',location.pathname+location.search);syncViewer()
}
$('#forward').onclick=()=>turn(1);$('#back').onclick=()=>turn(-1);$('#close').onclick=closeViewer;
viewer.oncancel=e=>{e.preventDefault();closeViewer()};
viewer.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}};
viewer.onclick=e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeViewer()}};
addEventListener('hashchange',syncViewer);syncViewer();
for(const b of $$('[data-copy]')){
 const label=b.textContent;let reset;
 b.onclick=async()=>{
  const text=b.dataset.copy==='email'?(($('.mail')&&$('.mail').textContent)||EMAIL).trim():location.href;
  try{await navigator.clipboard.writeText(text);b.textContent='Copied';clearTimeout(reset);reset=setTimeout(()=>b.textContent=label,1700)}
  catch{prompt(label,text)}
 }
}
if($('#topics')){
 const ref=byId.get(params.get('art'));
 const validRef=ref&&ref.section!=='photo'?ref:null;
 const offers={
  bh:{make:'a poster',prompt:'Tell me about the poster. Include the event, offer, product or launch, and say if it is for posting online or printing.'},
  ps:{make:'a social post or explainer carousel',prompt:'Tell me the topic, and whether you need one post or a small set of swipe-through slides.'},
  ebg:{make:'illustrations for a story',prompt:'Tell me about the book, article or story, and whether you need a cover, a scene or a set of pictures.'},
  small:{make:'a small visual update',prompt:'Tell me about the profile picture, cover image, or the poster or post you would like a cleaner version of.'}
 };
 const asked=params.get('type');
 let chosen=Object.hasOwn(offers,asked)?asked:(validRef?validRef.section:null);
 if(validRef){
  const a=document.createElement('a'),img=new Image();img.src=ref.thumb;img.alt=ref.alt;a.href='work.html?type='+ref.section+'#'+ref.id;
  a.textContent='Reference — '+ref.title+' ↗';a.className='textlink';
  $('#reference').append(img,a);$('#reference').hidden=false
 }
 function choose(){
  for(const a of $$('[data-topic]')){
   if(a.dataset.topic===chosen)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')
  }
  const offer=offers[chosen];
  let make=offer?offer.make:'';
  if(validRef){
   const like='something like “'+ref.title+'”';
   make=make?make+' — '+like:like
  }
  $('#prompt').textContent=offer?offer.prompt:'A rough idea is fine. I’ll reply with a few thoughts and let you know the price.';
  $('#write').href=mailLink(make)
 }
 for(const a of $$('[data-topic]'))a.onclick=e=>{
  e.preventDefault();chosen=a.dataset.topic;const u=new URL(location.href);u.searchParams.set('type',chosen);history.replaceState(null,'',u);choose()
 };
 choose()
}
if(arc.length){
 const stage=$('.stage'),ring=$('.ring'),play=$('#play'),center=$('#current');
 let auto=!prefers.matches,angle=0,front=-1,goal=null,inView=false,drag=null,dragged=false,hover=false,last=0,frame=0;
 const interval=360/arc.length;
 arc.forEach((a,i)=>{a.style.setProperty('--i',i);a.draggable=false});
 function paint(){
  ring.style.transform='rotateY('+angle+'deg)';
  const n=((Math.round(-angle/interval)%arc.length)+arc.length)%arc.length;
  if(n===front)return;
  front=n;
  const w=byId.get(arc[n].dataset.piece);
  $('#number').textContent=pad(n+1);$('.count').style.setProperty('--at',100*(n+1)/arc.length+'%');
  $('#current b').textContent=arc[n].dataset.line||w.title;
  arc.forEach((a,i)=>{a.tabIndex=i===front?0:-1;const delta=Math.abs(n-i);a.inert=Math.min(delta,arc.length-delta)>3})
 }
 function running(){return inView&&!document.hidden&&!viewer.open&&!drag&&(goal!==null||auto&&!hover&&!stage.contains(document.activeElement))}
 function tick(now){
  frame=0;if(!running())return;
  const dt=Math.min(90,now-last);last=now;
  if(goal!==null){angle+=(goal-angle)*(1-Math.exp(-dt/85));if(Math.abs(goal-angle)<.025){angle=goal;goal=null}}
  else angle-=dt*.006;
  paint();if(running())frame=requestAnimationFrame(tick)
 }
 function run(){if(!frame&&running()){last=performance.now();frame=requestAnimationFrame(tick)}}
 function setPlay(value){auto=value;play.classList.toggle('paused',!auto);play.setAttribute('aria-label',auto?'Pause carousel':'Play carousel');run()}
 function seek(n){setPlay(false);goal=n;if(prefers.matches){angle=n;goal=null;paint()}run()}
 function step(d){seek((Math.round((goal??angle)/interval)-d)*interval)}
 $('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);play.onclick=()=>setPlay(!auto);
 center.onclick=()=>{openPiece(byId.get(arc[front].dataset.piece),arc[front]);returnTo=center};
 stage.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);play.focus({preventScroll:true})}};
 stage.addEventListener('click',e=>{if(dragged&&e.detail){e.stopPropagation();e.preventDefault()}},true);
 stage.onpointerdown=e=>{if(e.button||!e.isPrimary)return;dragged=false;drag={x:e.clientX,a:angle,id:e.pointerId};goal=null};
 stage.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;
  const dx=e.clientX-drag.x;if(!dragged&&Math.abs(dx)<6)return;
  if(!dragged){stage.setPointerCapture(e.pointerId);dragged=true;setPlay(false);stage.classList.add('dragging')}
  angle=drag.a+dx*interval/(arc[0].offsetWidth*1.22);paint()
 };
 function finish(e){if(e.pointerId!==drag?.id)return;drag=null;stage.classList.remove('dragging');if(dragged)seek(Math.round(angle/interval)*interval);else run()}
 window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);
 stage.onpointerenter=e=>{hover=e.pointerType==='mouse'};stage.onpointerleave=()=>{hover=false;run()};
 stage.onfocusout=()=>requestAnimationFrame(run);
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;run()}).observe(stage);
 viewer.addEventListener('close',run);document.addEventListener('visibilitychange',run);
 prefers.addEventListener('change',()=>setPlay(false));paint();setPlay(auto);
}

// Viewport entrances, photo wipes and scroll-bound type.
const ease='cubic-bezier(.2,.7,.2,1)';
function appear(node,delay=0,dy=40){
 node.animate([{opacity:0,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],{duration:1100,easing:ease,delay,fill:'backwards'})
}
function photoWipe(el){
 const img=el.querySelector('img');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx||!img.naturalWidth)return;
 const w=canvas.width=Math.min(1100,Math.round(el.clientWidth*1.6)),h=canvas.height=Math.round(el.clientHeight*w/el.clientWidth);
 if(!w||!h)return;
 el.append(canvas);
 const zoom=img.animate([{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:1800,easing:ease});
 const start=performance.now();
 function draw(now){
  const t=Math.min(1,Math.max(0,(now-start)/1800));
  if(t>=1||prefers.matches){canvas.remove();if(prefers.matches)zoom.finish();return}
  const y=h*(1.18-1.38*(1-(1-t)**3));
  ctx.clearRect(0,0,w,h);
  ctx.beginPath();ctx.moveTo(0,0);
  for(let x=0;x<=w+3;x+=3){
   const u=x/w;
   const noise=Math.sin(u*7+t*9)+.52*Math.sin(u*19-t*11)+.3*Math.cos(u*59+t*19)+.13*Math.sin(u*137-t*43);
   ctx.lineTo(x,y+noise*h*.06*(1-t))
  }
  ctx.lineTo(w,0);ctx.closePath();ctx.fillStyle='#d8d8d0';ctx.fill();
  ctx.strokeStyle='#fe938c';ctx.lineWidth=1+h*.046*(1-t);ctx.stroke();
  requestAnimationFrame(draw)
 }
 draw(start)
}
function enter(el){
 if(prefers.matches)return;
 if(el.matches('.fluid')){photoWipe(el);return}
 if(el.matches('.feature,.piece')){
  if(archive?.classList.contains('list')){appear(el,0,15);return}
  const frame=el.querySelector('.frame');
  frame.animate([{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0% 0 0)'}],{duration:1300,easing:'cubic-bezier(.7,0,.2,1)'});
  frame.querySelector('img').animate([{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:1800,easing:ease});
  appear(el.querySelector('.row'),350,24);return
 }
 if(el.matches('h2')){
  const words=el.textContent.split(' ');el.replaceChildren();
  words.forEach((s,i)=>{const span=document.createElement('span');span.textContent=s;span.style.display='inline-block';el.append(span);if(i<words.length-1)el.append(' ');appear(span,i*50,48)});
  return
 }
 if(el.dataset.count){
  const n=Number(el.dataset.count),start=performance.now();
  function count(now){
   const t=prefers.matches?1:Math.min(1,(now-start)/1600);el.textContent=Math.round(n*(1-(1-t)**3));
   if(t<1)requestAnimationFrame(count)
  }
  requestAnimationFrame(count);return
 }
 appear(el,el.matches('article,.trio>*')?Array.from(el.parentNode.children).indexOf(el)*150:0)
}
const watch=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  watch.unobserve(target);enter(target)
 }
});
$$('main h2,.feature,.piece,.offers article,.steps a,.clientsteps li,.startlist li,.interests,.facts,.fluid,[data-count],.social,.contactgrid,.trio').forEach(el=>watch.observe(el));
const paragraphs=$$('.words').map(el=>{
 const nodes=[],scan=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 while(scan.nextNode())nodes.push(scan.currentNode);
 for(const node of nodes)node.replaceWith(...node.data.split(/(\s+)/).map(word=>{
  if(!word.trim())return word;
  const span=document.createElement('span');span.textContent=word;return span
 }));
 return [el,Array.from(el.querySelectorAll('span'))]
});
const paraPhotos=$$('.diary .fluid,.portrait .fluid');
let scheduled=false;
function scrollUpdate(){
 scheduled=false;
 for(const [el,words] of paragraphs){
  const r=el.getBoundingClientRect(),progress=(innerHeight*.85-r.top)/(.45*innerHeight+r.height);
  words.forEach((span,i)=>span.classList.toggle('dim',!prefers.matches&&i>=Math.round(words.length*progress)))
 }
 paraPhotos.forEach((el,i)=>{
  const r=el.parentElement.getBoundingClientRect();
  el.style.translate='0 '+(prefers.matches?0:Math.max(-60,Math.min(60,(innerHeight*.5-r.top-r.height/2)*[.05,.04,.1,.06,.08][i])))+'px'
 })
}
function queueUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollUpdate)}}
if(paragraphs.length){
 window.addEventListener('scroll',queueUpdate,{passive:true});window.addEventListener('resize',queueUpdate);
 document.fonts.ready.then(queueUpdate);prefers.addEventListener('change',queueUpdate);queueUpdate()
}
const ticker=$('.ticker');
if(ticker){
 const track=$('.track'),toggle=$('#ticker-toggle');
 const copies=[...track.children].map(el=>{
  const link=document.createElement('a'),img=el.querySelector('img').cloneNode();
  link.className='photo-art';link.href=el.href;link.tabIndex=-1;link.setAttribute('aria-hidden','true');link.append(img);
  link.onclick=e=>{e.preventDefault();openPiece(byId.get(el.dataset.piece),el);returnTo=toggle};return link
 });
 track.append(...copies);
 let active=!prefers.matches,hold=false,shown=false,frame=0,t=0,offset=0;
 function running(){return shown&&active&&!hold&&!document.hidden&&!viewer.open&&!ticker.matches(':focus-within')}
 function tick(now){
  frame=0;if(!running())return;
  offset+=Math.min(80,now-t)*.034;t=now;
  const end=copies[0].offsetLeft-track.firstElementChild.offsetLeft;
  if(ticker.scrollLeft>=end)offset-=end;
  ticker.scrollLeft=offset;frame=requestAnimationFrame(tick)
 }
 function refresh(){toggle.textContent=active?'Pause photographs':'Play photographs';if(!frame&&running()){offset=ticker.scrollLeft;t=performance.now();frame=requestAnimationFrame(tick)}}
 toggle.onclick=()=>{active=!active;refresh()};
 ticker.onpointerenter=()=>hold=true;ticker.onpointerleave=()=>{hold=false;refresh()};
 ticker.onpointerdown=e=>{if(e.pointerType!=='mouse'){active=false;refresh()}};
 ticker.onfocusout=()=>requestAnimationFrame(refresh);viewer.addEventListener('close',refresh);
 prefers.addEventListener('change',()=>{active=false;refresh()});document.addEventListener('visibilitychange',refresh);
 new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;refresh()}).observe(ticker);refresh()
}
if(archive&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 const preview=new Image();preview.className='preview';preview.hidden=true;preview.alt='';document.body.append(preview);
 const hide=()=>preview.hidden=true;
 archive.onpointermove=e=>{
  const card=e.target.closest('.piece');
  if(!card||!archive.classList.contains('list')||prefers.matches){hide();return}
  const url=card.querySelector('img').src;
  if(preview.src!==url)preview.src=url;
  const width=Math.min(innerWidth*.28,340),height=Math.min(innerHeight*.36,380);
  const x=e.clientX+width+30>innerWidth?e.clientX-24-width:e.clientX+24;
  const y=Math.max(16,Math.min(e.clientY-height/2,innerHeight-height-16));
  preview.style.transform='translate('+x+'px,'+y+'px)';preview.hidden=false
 };
 archive.onpointerleave=hide;window.addEventListener('scroll',hide,{passive:true});document.addEventListener('click',hide)
}
