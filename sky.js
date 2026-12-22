// Deterministic vector scenery, rendered only on resize.
function paintSky(){
 const c=document.querySelector('#sky'),g=c.getContext('2d'),w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio);
 c.width=w*d;c.height=h*d;g.scale(d,d);
 let seed=999;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const line=(x,y,u,v,width,col)=>{g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
 const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 function aura(x,y,r,col){let light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,col);light.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,light)}
 let grad=g.createLinearGradient(0,0,0,h);
 for(let [y,col] of [[0,'#07101f'],[.42,'#0d2039'],[.69,'#203958'],[.82,'#465378'],[.91,'#a37e88'],[1,'#d59f96']])grad.addColorStop(y,col);
 g.fillStyle=grad;g.fillRect(0,0,w,h);
 aura(.11*w,.94*h,.5*h,'#ff986456');
 for(let i=0;i<w*h/1850;i++){
   let x=rand()*w,y=rand()*h*.87,k=rand()**4;
   g.globalAlpha=.19+.7*rand();
   let color=i%7?'#d5eafa':'#ffe1bf';
   disc(x,y,.32+k*.91,color);
   if(k>.95){aura(x,y,7,color+'55');line(x-3,y,x+3,y,.6,color);line(x,y-4,x,y+4,.6,color)}
 }
 g.globalAlpha=1;
 // A narrow luminous crescent above the western ridge.
 if(w>990){
   let x=w*.076,y=h*.295,r=Math.min(19,w*.013);
   aura(x,y,76,'#ffe5bc18');
   g.fillStyle='#ffe5bb';g.beginPath();
   g.arc(x,y,r,.2,Math.PI*1.37);
   g.bezierCurveTo(x-r*.7,y+r*.09,x+r*.28,y+r*.74,x+r*.98,y+r*.199);g.fill();
 }
 const base=h*.905;
 function ridge(profile,col,rough){
  let pts=[];
  function add(x,y,u,v){
   if(u-x<2){pts.push([x,y]);return}
   let mid=(y+v)*.5+(rand()-.5)*rough*Math.pow(u-x,.73);
   add(x,y,(x+u)*.5,mid);add((x+u)*.5,mid,u,v);
  }
  for(let i=1;i<profile.length;i++){
   let [x,y]=profile[i-1],[u,v]=profile[i];add(x*w,y*h,u*w,v*h)
  }
  pts.push([w,h*profile.at(-1)[1]]);
  g.beginPath();g.moveTo(0,h);for(const p of pts)g.lineTo(...p);
  g.lineTo(w,h);g.closePath();g.fillStyle=col;g.fill();return pts;
 }
 ridge([[0,.74],[.08,.81],[.14,.76],[.22,.84],[.31,.8],[.48,.86],[.56,.78],[.64,.83],[.76,.74],[.85,.81],[.94,.72],[1,.76]],'#37476a',.63);
 ridge([[0,.79],[.12,.85],[.22,.81],[.4,.89],[.48,.86],[.61,.88],[.76,.81],[.89,.86],[1,.78]],'#243959',.47);
 ridge([[0,.82],[.08,.85],[.23,.875],[.38,.91],[.56,.88],[.7,.865],[.85,.88],[1,.81]],'#152b47',.28);
 // Light reflected across the lake.
 const water=g.createLinearGradient(0,base,0,h);
 water.addColorStop(0,'#394967');water.addColorStop(1,'#0b1a31');g.fillStyle=water;g.fillRect(0,base,w,h-base);
 for(let i=0;i<w*.92;i++){
  let x=rand()*w,y=base+rand()*(h-base);
  line(x,y,x+rand()*w*.047,y,.35+rand()*.8,rand()<.6?'#10264366':'#edc7b423')
 }
 function pine(x,y,size,col){
   line(x,y,x,y-size,size*.022,col);
   g.beginPath();g.moveTo(x,y-size);
   for(let side of [1,-1]){
    for(let j=1;j<=19;j++){
     let t=j/20,b=y-size+t*size*.89,dx=side*size*(.008+t*.18)*(.5+rand()*.6);
     g.lineTo(x+dx,b+size*t*.09);g.lineTo(x+dx*.48,b+size*.023);g.lineTo(x+dx*.29,b);
    }
    g.lineTo(x,y);g.lineTo(x,y-size);
   }
   g.fillStyle=col;g.fill();
 }
 const ink='#08162a';
 let coast=ridge([[0,.815],[.08,.85],[.15,.885],[.25,.93],[.35,.959],[.46,1.02],[.65,1.03],[.8,.94],[.9,.915],[1,.82]],ink,.22);
 for(let [x,y] of coast)if(rand()<.45)pine(x,y+3,(.005+rand()*.027)*h,ink);
 // Shortwave tower on the left ridge.
 if(w>800){
  let x=w*.064,y=coast.find(([u])=>u>=x)[1]+8,s=Math.min(w/1350,h/800)*95;
  let edge=(f,side)=>x+side*(.019+.106*f)*s;
  for(let side of [-1,1]){
   line(edge(0,side),y-s,edge(1,side),y,2,ink);
   for(let i=0;i<7;i++)line(edge(i/7,side),y-s+s*i/7,edge((i+1)/7,-side),y-s+s*(i+1)/7,1.2,ink)
  }
  for(let k of [.12,.33])line(x-s*.115,y-s+s*k,x+s*.115,y-s+s*k,2.5,ink);
  line(x,y-s*1.14,x,y-s*.75,2,ink);
  aura(x,y-s*1.14,14,'#ff785595');disc(x,y-s*1.14,2,'#ffbd85');
 }
 const dark='#040d1b';
 let front=ridge([[0,.87],[.08,.95],[.31,1.04],[.67,1.06],[.84,.988],[.94,.94],[1,.88]],dark,.19);
 for(let [x,y] of front){
  let k=Math.abs(x/w-.5)*2;
  if(rand()<.22)pine(x,y+5,(.025+rand()*.15)*h*k**4,dark);
 }
}
paintSky();
addEventListener('resize',paintSky);
