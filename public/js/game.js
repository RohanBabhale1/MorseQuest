const keyTiming = {dash:230,letter:1000,word:2200};
const $ = id => document.getElementById(id);
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const codes = '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(' ');
const code = l => codes[alphabet.indexOf(l)];
const decode = s => alphabet[codes.indexOf(s)] || '?';
const angles = {
 E:180,T:0,
 A:225,N:315,M:45,I:135,
 R:202.5,W:247.5,D:292.5,K:335,O:25,G:67.5,S:112.5,U:157.5,
 L:204,P:235,J:258,B:282,X:306,C:323,Y:354,Q:49,Z:72,H:96,V:121,F:151
};
const coords = (r,a) => [Math.cos(a*Math.PI/180)*r,Math.sin(a*Math.PI/180)*r].map(n=>+n.toFixed(2));
const positions = Object.fromEntries([...alphabet].map(l=>[l,coords([0,94,164,239,315][code(l).length],angles[l])]));
const bars = s => [...s].map(b=>'<i class="'+(b==='.'?'dot':'dash')+'"></i>').join('');
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const map = $('map');
const mint='#75efd3',gold='#ffc678';
const dot = l => code(l).endsWith('.');
const color = l => dot(l)?mint:gold;
function buildMap(){
 let mesh='<defs><radialGradient id="glass"><stop stop-color="#132a41" stop-opacity=".6"/><stop offset="1" stop-color="#091629" stop-opacity=".76"/></radialGradient></defs><circle r="368" fill="url(#glass)" stroke="#738ebb" stroke-opacity=".26"/>';
 for(let r of [94,164,239,315]) mesh+='<circle r="'+r+'" stroke="#879ec7" stroke-opacity=".26" stroke-dasharray="3 6" fill="none"/>';
 for(let a=0;a<360;a+=2) {
  let major=a%45===0;
  mesh+='<path d="M'+coords(major?357:361,a)+'L'+coords(365,a)+'" stroke="#aac2dd" stroke-width="'+(major?2:1)+'" opacity="'+(major?.65:.32)+'"/>';
 }
 for(let a=0;a<360;a+=90)mesh+='<path transform="rotate('+a+')" d="M0 -376L5 -367 0 -358 -5 -367Z" fill="#aec5db"/>';
 let wires='',nodes='';
 for(let l of alphabet){
  let s=code(l), [x,y]=positions[l], [u,v]=positions[decode(s.slice(0,-1))]||[0,0];
  wires+='<path id="wire'+l+'" class="route" d="M'+u+' '+v+'L'+x+' '+y+'" stroke-linecap="round"/>';
  let shape=dot(l)?'<circle r="25"':'<rect x="-36" y="-21" width="72" height="42" rx="9"';
  let ring=dot(l)?'<circle r="32"':'<rect x="-43" y="-28" width="86" height="56" rx="15"';
  nodes+='<g transform="translate('+x+' '+y+')" class="node" id="node'+l+'" role="button" tabindex="0" data-letter="'+l+'" aria-label="'+l+', '+[...s].map(b=>b==='.'?'dot':'dash').join(' ')+'"><circle r="38" fill="transparent"/>'+ring+' class="halo" fill="none" stroke="'+color(l)+'" stroke-width="1.5"/>'+shape+' class="face" stroke-width="2" stroke="'+color(l)+'"/><text text-anchor="middle" y="9">'+l+'</text></g>';
 }
 map.innerHTML=mesh+wires+'<circle r="37" fill="#14273d" stroke="#99acc8" stroke-width="1.6"/><path d="M0 -21 15 4 0 -1 -15 4Z" fill="#f6f8fc"/><text text-anchor="middle" y="20" fill="#f6f8fc" font-family="DM" font-size="12" font-weight="bold" letter-spacing=".8">START</text>'+nodes;
}
function draw(path){
 for(let l of alphabet){
  const s=code(l), active=path.startsWith(s), tip=path===s, paint=color(l);
  const node=$('node'+l),wire=$('wire'+l);
  node.classList.toggle('active',active);
  const hits=stats.letters[l]?.[0]||0;
  node.classList.toggle('learned',hits>0);
  node.classList.toggle('mastered',hits>=3);
  wire.classList.toggle('lit',active);
  node.style.setProperty('--shine',paint+'77');
  node.querySelector('.halo').style.opacity=tip?1:0;
  node.querySelector('.face').style.fill=active?paint:dot(l)?'#12313b':'#302d2e';
  node.querySelector('.face').style.strokeOpacity=active?1:.8;
  node.querySelector('text').style.fill=active?'#071a26':dot(l)?'#a4f5e2':'#ffda9c';
  wire.style.stroke=active?paint:'#5c718a';
  wire.style.strokeWidth=active?5:2.5;
 }
}
let seq='',idx=0,points=0,practice=false,msg='',hint='',timer,hold,down=null,ac,osc,muted=false,wordGap=false,last=0,playTimers=[],finished=false;
function render(note=''){
 const target=order[idx],done=!practice&&finished;
 const blind=isListening()&&!practice&&!done;
 $('round').innerHTML=practice?'Free play':roundText();
 $('score').innerHTML=practice?'':icon('star')+points+' pts';
 $('track').style.visibility=practice?'hidden':'visible';
 $('track').firstElementChild.style.width=(finished?order.length:idx)/order.length*100+'%';
 $('label').textContent=hint?'Explore':practice?'Decoded':done?'Complete':blind?'Identify the sound':'Target signal';
 $('letter').textContent=hint||(practice?(seq?decode(seq):msg.slice(-1)||'·'):done?'★':blind?'♪':target);
 const example=hint?code(hint):practice||done||blind||kind==='survival'?'':morseTable.get(target);
 $('example').innerHTML=bars(example);
 $('entry').innerHTML=Array.from({length:Math.max(4,example.length,seq.length)},(_,i)=>seq[i]?'<span>'+bars(seq[i])+'</span>':'<span class="empty"></span>').join('');
 $('status').textContent=note||(hint?(practice?'Press Space to start typing':'Press Space to return to '+target):practice?msg||'Type your first letter':done?'Press Space to play again':blind?'Listen, then choose a letter':seq?'Receiving '+decode(seq)+'…':'Start at the triangle and follow the path');
 $('messageActions').hidden=!!note||!practice||!msg||!!hint||!!seq||!!down;
 $('status').classList.toggle('success',note.startsWith('Correct'));
 $('listen').style.visibility=(practice&&!hint&&!msg)||(done&&!hint)?'hidden':'visible';
 $('skip').innerHTML=icon(hint?'x':practice||done?'again':'next');
 $('skip').title=hint?'Close preview':practice?'Clear message':done?'Play again':'Skip letter';
 $('skip').setAttribute('aria-label',$('skip').title);
 $('key').querySelector('span').textContent=down?(down.dash?'Dash':'Dot'):'Space';
 draw(seq||example);
 updateHUD(blind);
}
function stop(){
 if(!osc)return;
 let {o,g}=osc,t=ac.currentTime;
 g.gain.setTargetAtTime(0,t,.004);o.stop(t+.03);osc=null;
}
function tone(){
 stop();if(muted||!window.AudioContext)return;
 ac??=new AudioContext();ac.resume();
 let o=ac.createOscillator(),g=ac.createGain();
 o.frequency.value=prefs.pitch;g.gain.value=0;g.gain.setTargetAtTime(.12,ac.currentTime,.005);
 o.connect(g).connect(ac.destination);o.start();osc={o,g};
}
function clearPlay(){playTimers.forEach(clearTimeout);playTimers=[];stop()}
function reset(){clearTimeout(timer);clearTimeout(hold);clearPlay();down=null;$('key').className='';seq=hint=''}
function start(id){
 if(down||document.querySelector('dialog[open]'))return;
 if(!practice&&finished)begin(kind,lesson);
 if(!practice&&isListening())return replay();
 startClock();
 clearPlay();clearTimeout(timer);
 if(seq.length>=Math.max(4,morseTable.get(order[idx])?.length||0)&&!practice)commit();
 if(practice&&seq.length===4)commit();
 if(!practice&&(finished||isListening()))return;
 if(!seq)wordGap=performance.now()-last>=keyTiming.word;
 hint='';down={id,t:performance.now()};$('key').className='down';tone();render('Release for a dot or keep holding');
 hold=setTimeout(()=>{down.dash=true;$('key').className='down long';render('Release to send a dash')},keyTiming.dash);
}
function end(id){
 if(down?.id!==id)return;
 stop();clearTimeout(hold);$('key').className='';vibrate();last=performance.now();seq+=last-down.t>=keyTiming.dash?'-':'.';down=null;render();timer=setTimeout(commit,keyTiming.letter);
}
function explore(l){if(!practice&&!finished){if(isListening())return answer(l);if(kind==='survival')return}reset();hint=l;render()}
onkeydown=e=>{
 if($('game').hidden||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
 if(isListening()&&!practice&&!finished&&/^[a-z]$/i.test(e.key)&&!e.repeat)return answer(e.key.toUpperCase());
 if(e.code==='Space'&&e.target.dataset.letter){e.preventDefault();if(!e.repeat)explore(e.target.dataset.letter);return}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)start('kb')}
 if(e.key==='Backspace'){e.preventDefault();$('erase').click()}
 if(e.key==='Escape'){reset();render()}
 if(e.key==='Enter'&&e.target.dataset.letter)explore(e.target.dataset.letter);
};
onkeyup=e=>{if(!$('game').hidden&&e.code==='Space')end('kb')};
let key=$('key');
key.onpointerdown=e=>{if(e.button===0){e.preventDefault();key.setPointerCapture(e.pointerId);start(e.pointerId)}};
key.onpointerup=e=>end(e.pointerId);
key.oncontextmenu=e=>e.preventDefault();
key.onpointercancel=onblur=()=>{if(!$('game').hidden){reset();render()}};
map.onclick=e=>{let l=e.target.closest('.node')?.dataset.letter;if(l)explore(l)};
$('info').onclick=()=>{reset();render();$('guide').showModal()};
$('skip').onclick=()=>{
 let preview=hint;reset();
 if(!preview){
  if(practice)msg='';
  else if(finished)return begin(kind,lesson);
  else return answer('',true);
 }
 render();
};
$('erase').onclick=()=>{
 let prev=seq,preview=hint;reset();seq=prev.slice(0,-1);
 if(!prev&&practice&&!preview)msg=msg.slice(0,-1).trimEnd();
 if(seq)timer=setTimeout(commit,keyTiming.letter);render();
};
$('sound').onclick=()=>{
 muted=!muted;prefs.muted=muted;savePrefs();stop();$('sound').innerHTML=icon(muted?'mute':'audio');
 $('sound').title=muted?'Unmute audio':'Mute audio';
 $('sound').setAttribute('aria-label',$('sound').title);
};
$('listen').onclick=()=>{
 if(isListening()&&!practice&&!finished)return replay();
 if(muted)$('sound').click();
 let l=hint||(practice?msg.slice(-1):order[idx]);if(!l)return;
 let old=hint;reset();hint=old;render('Listen to '+l+'…');
 let t=0,s='';
 for(let b of morseTable.get(l)){
  s+=b;let p=s;
  let beep=()=>{tone();if(kind!=='survival'||practice)draw(p)};
  if(!t)beep();else playTimers.push(setTimeout(beep,t));
  t+=prefs.unit*(b==='.'?1:3);playTimers.push(setTimeout(stop,t));t+=prefs.unit;
 }
 playTimers.push(setTimeout(()=>render(),t));
};
buildMap();
