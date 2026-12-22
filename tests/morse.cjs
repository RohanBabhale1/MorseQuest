const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..','public','js',name),'utf8');
// Load the standalone conversion and timing functions without the browser UI.
const logic=read('game.js').split('const angles')[0]+read('translator.js').split('const plain=')[0]+read('morse-key.js').split('function wireTranslatorKey')[0];
const {translateValue,morseTable,nextGap}=new Function(logic+';return {translateValue,morseTable,nextGap}')();
assert.equal(morseTable.size,54);
for(const [letter,code] of morseTable){
 assert.deepEqual(translateValue(letter,true),{output:code,errors:0});
 assert.deepEqual(translateValue(code,false),{output:letter,errors:0});
}
for(const [input,expected,enc,errors=0] of [
 ['SOS 123','... --- ... / .---- ..--- ...--',true],
 ['hello\nworld!','.... . .-.. .-.. ---\n.-- --- .-. .-.. -.. -.-.--',true],
 ['··· ——— ••• / .---- ..--- ...--','SOS 123',false],
 ['... --- ...   .----','SOS 1',false],
 ['... --- ...|.----','SOS 1',false],
 ['... --- .../.----','SOS 1',false],
 ['... --- ...\n.----','SOS\n1',false],
 ['A/B','.- -..-. -...',true],
 ['--..-- .-.-.-',',.',false],
 ['...---...','�',false,1],['🤖','�',true,1],
 ['','',true],['','',false]
])assert.deepEqual(translateValue(input,enc),{output:expected,errors});
console.log('Round trips passed for',morseTable.size,'characters. 13 conversion cases passed.');
for(const [previous,elapsed,manual,expected] of [
 ['',3000,false,''],['.-',800,false,''],['.-',1000,false,' '],
 ['.-',2199,false,' '],['.-',2200,false,' / '],['.- / ',5000,true,''],['.- ',5000,true,'']
])assert.equal(nextGap(previous,elapsed,manual),expected);
console.log('All seven gap timing tests passed.');
