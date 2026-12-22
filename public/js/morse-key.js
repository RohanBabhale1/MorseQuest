// A gap belongs to the next press. Waiting after the final letter never
// leaves a stray slash in the message that gets copied.
function nextGap(value,elapsed,manualGap){
 if(!value.trim()||/[\n/|]\s*$/.test(value))return '';
 if(manualGap||/\s$/.test(value))return '';
 if(elapsed>=keyTiming.word)return ' / ';
 if(elapsed>=keyTiming.letter)return ' ';
 return '';
}
function wireTranslatorKey(){
 const button=$('sendKey'),toggle=$('useSpace'),letter=$('letterGap'),word=$('wordGap'),undo=$('undoKey');
 const label=button.querySelector('span');
 let pressed=null,holdTimer,letterTimer,wordTimer,lastUp=null,manualGap=false;
 const history=[];
 function showBoundary(){
  const tail=morse.value;
  const noWord=!tail.trim()||/[\n/|]\s*$/.test(tail);
  const elapsed=lastUp===null?0:performance.now()-lastUp;
  letter.disabled=noWord||/\s$/.test(tail);
  word.disabled=noWord;
  undo.disabled=!tail;
  const gap=nextGap(tail,elapsed,manualGap);
  letter.classList.toggle('next',gap===' ');
  word.classList.toggle('next',gap===' / ');
 }
 function cancelPress(){
  if(!pressed)return;
  clearTimeout(holdTimer);
  pressed=null;stop();button.classList.remove('down','long');label.textContent='Space';
 }
 function resetTiming(){
  cancelPress();
  clearTimeout(letterTimer);clearTimeout(wordTimer);
  lastUp=null;manualGap=false;
 }
 function manualChange(){
  resetTiming();history.length=0;
  // Preserve an intentional trailing space when switching from text to keying.
  if(plain.value.trim()&&/[ \t]$/.test(plain.value)&&!/[\s/|]$/.test(morse.value))morse.value+=' / ';
  showBoundary();
 }
 function write(value){
  morse.value=value;
  updateTranslation(morse,true);
  for(const field of [morse,plain])field.scrollTop=field.scrollHeight;
  showBoundary();
 }
 function append(suffix,strip=false){
  const base=strip?morse.value.trimEnd():morse.value;
  history.push({at:base.length,removed:morse.value.slice(base.length)});
  if(history.length>500)history.shift();
  write(base+suffix);
 }
 function begin(id){
  if(pressed||$('translator').hidden||document.querySelector('dialog[open]'))return;
  cancelPlayback();
  clearTimeout(letterTimer);clearTimeout(wordTimer);
  const now=performance.now();
  const elapsed=lastUp===null?keyTiming.letter:now-lastUp;
  pressed={id,time:now,gap:nextGap(morse.value,elapsed,manualGap)};
  button.classList.add('down');label.textContent='Dot';tone();
  holdTimer=setTimeout(()=>{
   button.classList.add('long');label.textContent='Dash';
  },keyTiming.dash);
 }
 function finish(id){
  if(pressed?.id!==id)return;
  const now=performance.now();
  vibrate();
  const signal=now-pressed.time>=keyTiming.dash?'-':'.';
  const suffix=pressed.gap+signal;
  cancelPress();
  lastUp=now;manualGap=false;
  append(suffix);
  letterTimer=setTimeout(showBoundary,keyTiming.letter+10);
  wordTimer=setTimeout(showBoundary,keyTiming.word+10);
 }
 function gap(kind){
  resetTiming();manualGap=true;
  append(kind==='word'?' / ':' ',true);
  button.focus({preventScroll:true});
 }
 function erase(){
  resetTiming();
  const previous=history.pop();
  const value=previous?morse.value.slice(0,previous.at)+previous.removed:morse.value.replace(/(?: *[|/] *|\s+|.)$/u,'');
  // The next signal can immediately correct the last one.
  manualGap=true;
  write(value);
  button.focus({preventScroll:true});
 }
 letter.onclick=()=>gap('letter');
 word.onclick=()=>gap('word');
 undo.onclick=erase;
 button.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  e.preventDefault();button.focus({preventScroll:true});button.setPointerCapture(e.pointerId);
  begin(e.pointerId);
 };
 button.onpointerup=e=>finish(e.pointerId);
 button.onpointercancel=button.onlostpointercapture=e=>{if(pressed?.id===e.pointerId)cancelPress()};
 button.oncontextmenu=e=>e.preventDefault();
 // Accessible activation without a physical hold sends one dot.
 button.onclick=e=>{if(e.detail===0&&!pressed){begin('activate');finish('activate')}};
 toggle.onclick=e=>{
  const enabled=toggle.getAttribute('aria-checked')!=='true';
  toggle.setAttribute('aria-checked',enabled);
  if(!enabled){
   cancelPress();
   if(e.detail>0)toggle.blur();
  }
  if(enabled)button.focus({preventScroll:true});
 };
 window.addEventListener('keydown',e=>{
  if($('translator').hidden||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  if(e.target===morse||e.target===plain||e.target.isContentEditable)return;
  if(e.target===toggle)return;
  if(toggle.getAttribute('aria-checked')!=='true'){
   if(e.target===button&&e.code==='Space')e.preventDefault();
   return;
  }
  if(e.code==='Space'){
   e.preventDefault();if(!e.repeat)begin('keyboard');
  }else if(e.key==='Backspace'&&!undo.disabled){
   e.preventDefault();if(!e.repeat)erase();
  }
 });
 window.addEventListener('keyup',e=>{if(e.code==='Space')finish('keyboard')});
 window.addEventListener('blur',cancelPress);
 for(const field of [plain,morse])field.addEventListener('focus',cancelPress);
 for(const id of ['info','sound','hear'])$(id).addEventListener('pointerdown',cancelPress);
 document.addEventListener('translator-edit',manualChange);
 document.addEventListener('translator-switch',()=>{resetTiming();showBoundary()});
 manualChange();
}
wireTranslatorKey();
