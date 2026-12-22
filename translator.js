// Reuse the alphabet played on the compass. The translator also accepts numbers and punctuation.
const morseTable = new Map([...alphabet].map(letter => [letter,code(letter)]));
for (const [character,signal] of Object.entries({
 '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....',
 '6':'-....','7':'--...','8':'---..','9':'----.',
 '.':'.-.-.-',',':'--..--','?':'..--..',"'":'.----.','!':'-.-.--','/':'-..-.',
 '(':'-.--.',')':'-.--.-','&':'.-...',':':'---...',';':'-.-.-.','=':'-...-',
 '+':'.-.-.','-':'-....-','_':'..--.-','"':'.-..-.','$':'...-..-','@':'.--.-.'
})) morseTable.set(character,signal);
const toText = new Map([...morseTable].map(([ch,pattern])=>[pattern,ch]));
const normalizeMorse = value => value.replace(/[·•∙⋅●]/gu,'.').replace(/[‐‑‒–—−]/gu,'-');
function translateValue(value,encoding) {
 let errors=0;
 const unknown=()=>{errors++;return '�'};
 const lines=value.replace(/\r\n?/g,'\n').split('\n');
 const output=lines.map(line=>{
  if(!line.trim())return '';
  if(encoding){
   const text=line.trim().replace(/[‘’]/gu,"'").replace(/[“”]/gu,'"').replace(/[‐‑‒–—−]/gu,'-');
   return text.split(/\s+/u).map(word=>Array.from(word,ch=>morseTable.get(ch.toUpperCase())||unknown()).join(' ')).join(' / ');
  }
  const morse=normalizeMorse(line).trim().replace(/\s*[|/]\s*| {3,}|\t+/gu,' / ').trim();
  return morse.split(/\s+/u).map(group=>group==='/'?' ':toText.get(group)||unknown()).join('').trim();
 }).join('\n');
 return {output,errors};
}
const plain=$('plain'),morse=$('morse');
let noticeTimer, playing=false, stepTimer;
function notice(message){
 clearTimeout(noticeTimer);
 $('notice').textContent=message;
 $('notice').hidden=false;
 noticeTimer=setTimeout(()=>$('notice').hidden=true,3100);
}
function updateTranslation(source,fromKey=false){
 cancelPlayback();
 $('notice').hidden=true;
 const encoding=source===plain;
 const {output,errors}=translateValue(source.value,encoding);
 (encoding?morse:plain).value=output;
 if(!fromKey)document.dispatchEvent(new Event('translator-edit'));
 const count=Array.from(plain.value).length;
 $('textCount').textContent=count+' character'+(count===1?'':'s');
 $('copyText').disabled=!plain.value.trim();
 $('copyMorse').disabled=!morse.value.trim();
 $('clearBoth').disabled=!plain.value&&!morse.value;
 $('hear').disabled=!!errors||!plain.value.trim();
 const noun=encoding?'unsupported character':'unknown Morse group';
 $('warning').textContent=errors?errors+' '+noun+(errors===1?'':'s')+' marked with �. '+(encoding?'Use A–Z, numbers and common punctuation.':'Check the dots, dashes and spaces.'):'';
}
for(const field of [plain,morse]){
 field.addEventListener('input',()=>updateTranslation(field));
}
async function pasteInto(field){
 field.focus();
 try{
  const text=await navigator.clipboard.readText();
  if(!text){notice('Your clipboard has no text.');return}
  if($('translator').hidden)return;
  field.setRangeText(text,field.selectionStart,field.selectionEnd,'end');
  updateTranslation(field);
 }catch{
  field.focus();
  notice('Use Ctrl+V, ⌘V or touch and hold to paste.');
 }
}
async function copyFrom(field){
 const value=field.value??field.textContent;
 if(!value)return;
 try{
  await navigator.clipboard.writeText(value);
 } catch {
  if(field.select){field.focus();field.select()}
  else {
   const range=document.createRange();range.selectNodeContents(field);
   const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
  }
  let ok=false;
  try{ok=document.execCommand('copy')}catch{}
  if(!ok){notice('Selected. Use Ctrl+C, ⌘C or the Copy menu.');return}
 }
 notice(field===morse?'Morse code copied':'Text copied');
}
$('pasteText').onclick=()=>pasteInto(plain);
$('pasteMorse').onclick=()=>pasteInto(morse);
$('copyText').onclick=()=>copyFrom(plain);
$('copyMorse').onclick=()=>copyFrom(morse);
$('clearBoth').onclick=()=>{plain.value='';updateTranslation(plain);$('sendKey').focus({preventScroll:true})};
$('copyFree').onclick=()=>copyFrom($('status'));
$('sendFree').onclick=()=>{
 if(!msg)return;
 if((plain.value.trim()||morse.value.trim())&&plain.value!==msg&&!confirm('Replace the current translator message with your Free play text?'))return;
 plain.value=msg;updateTranslation(plain);navigate('translate');
};

// A single pending timer keeps even long pasted messages interruptible.
function cancelPlayback(){
 if(!playing)return;
 playing=false;clearTimeout(stepTimer);stop();
 $('hear').classList.remove('playing');
 $('hear').innerHTML=icon('play')+'Listen';
}
$('hear').onclick=()=>{
 if(playing){cancelPlayback();return}
 if(!window.AudioContext){notice('Audio is unavailable in this browser.');return}
 if(muted)$('sound').click();
 const symbols=translateValue(plain.value,true).output.trim().replace(/\s*\/\s*|\n+/g,'/');
 const unit=prefs.unit;
 playing=true;
 $('hear').classList.add('playing');
 $('hear').innerHTML=icon('halt')+'Stop';
 let index=0;
 function next(){
  if(index>=symbols.length){cancelPlayback();return}
  tone();
  const length=symbols[index++]==='.'?unit:3*unit;
  stepTimer=setTimeout(()=>{
   stop();
   if(index>=symbols.length){cancelPlayback();return}
   const gap=symbols[index]==='/'?7:symbols[index]===' '?3:1;
   if(gap>1)index++;
   stepTimer=setTimeout(next,unit*gap);
  },length);
 }
 next();
};
$('sound').addEventListener('click',cancelPlayback);
$('info').addEventListener('click',cancelPlayback);
window.addEventListener('blur',cancelPlayback);
const modes=['quest','free','translate'];
function selectMode(mode){
 document.dispatchEvent(new Event('translator-switch'));
 if(practice&&seq&&!$('game').hidden)commit();
 cancelPlayback();reset();
 $('notice').hidden=true;
 $('game').hidden=mode==='translate';
 $('translator').hidden=mode!=='translate';
 for(const id of modes)$(id).setAttribute('aria-pressed',id===mode);
 switchGame(mode)
 document.title=mode==='translate'?'MorseQuest — Translator':'MorseQuest — Morse code practice';
}
function readMode(){
 return location.hash==='#translator'?'translate':location.hash==='#free-play'?'free':'quest';
}
function navigate(mode){
 if(readMode()===mode){if(mode==='quest')switchGame(mode);return}
 history.pushState(null,'',mode==='translate'?'#translator':mode==='free'?'#free-play':'#quest');
 selectMode(mode);
}
for(const id of modes)$(id).onclick=()=>navigate(id);
window.addEventListener('popstate',()=>selectMode(readMode()));
updateTranslation(plain);
selectMode(readMode());
