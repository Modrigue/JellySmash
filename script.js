const cv=document.getElementById('c'),g=cv.getContext('2d'),status=document.getElementById('pads');
g.scale(2,2);
const W=800,H=450,SOL=400,FILET=220,R=48,r=32,WIN=15,NOMS=['Mango','Blueberry'];
const keys={};
let blobs,balle,score,etat='menu',pause=false,serveur=0,touches,attente=0,message='',blocked=false,prev=[];

function reset(){score=[0,0];serveur=0;pause=false;service();etat='menu'}
function service(){
  blobs=[0,1].map(i=>({x:i?600:200,y:SOL,vx:0,vy:0,cd:0}));
  balle={x:serveur?600:200,y:252,vx:0,vy:0,a:0};
  touches=[0,0];etat='serve';
}
// bruitages synthétisés (Web Audio)
let audio,muet=false;
function activerSon(){try{audio=audio||new AudioContext();audio.resume()}catch(e){}}
function son(f1,f2,duree,type,vol,retard=0){
  if(muet||!audio||audio.state!=='running')return;
  const t=audio.currentTime+retard,o=audio.createOscillator(),v=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+duree);
  v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+duree);
  o.connect(v).connect(audio.destination);o.start(t);o.stop(t+duree);
}
function point(gagnant){
  score[gagnant]++;serveur=gagnant;attente=80;
  const fin=score[gagnant]>=WIN&&score[gagnant]-score[1-gagnant]>=2;
  (fin?[523,659,784,1047]:[523,784]).forEach((f,k)=>son(f,f,.22,'square',.07,.1+k*.13));
  if(fin){etat='over';message=NOMS[gagnant]+' wins!'}
  else{etat='point';message='Point for '+NOMS[gagnant]}
}
function action(){
  if(etat==='menu')etat='serve';
  else if(etat==='over'){reset();etat='serve'}
}

addEventListener('keydown',e=>{
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
  keys[e.code]=true;
  activerSon();
  if(e.repeat)return;
  if(e.key.toLowerCase()==='m')muet=!muet;
  if(e.code==='Space'||e.code==='Enter')action();
  if(e.code==='KeyP'||e.code==='Escape')pause=!pause;
  if(e.code==='KeyR')reset();
});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
cv.addEventListener('pointerdown',()=>{cv.focus();activerSon();action()});

function manettes(){
  try{return [...navigator.getGamepads()].filter(p=>p&&p.connected)}
  catch(e){blocked=true;return []}
}
// e.code désigne la position physique : KeyA = Q en AZERTY, KeyW = Z
function entrees(){
  const inp=[
    {g:keys.KeyA,d:keys.KeyD,s:keys.KeyW},
    {g:keys.ArrowLeft,d:keys.ArrowRight,s:keys.ArrowUp}
  ];
  const pads=manettes();
  pads.slice(0,2).forEach((p,i)=>{
    const b=n=>!!(p.buttons[n]&&p.buttons[n].pressed);
    let x=p.axes[0]||0;
    if(p.mapping!=='standard'&&Math.abs(p.axes[6]||0)>.5)x=p.axes[6];
    const saut=b(0)||b(1)||b(2)||b(3)||b(12)||(p.axes[1]||0)<-.6;
    inp[i].g=inp[i].g||x<-.35||b(14);
    inp[i].d=inp[i].d||x>.35||b(15);
    inp[i].s=inp[i].s||saut;
    const a=b(0)||b(9),start=b(9),avant=prev[p.index]||{};
    if(a&&!avant.a&&(etat==='menu'||etat==='over'))action();
    else if(start&&!avant.start)pause=!pause;
    prev[p.index]={a,start};
  });
  const txt=blocked?'Gamepads are blocked in this preview: download the file and open it in your browser.'
    :pads.length?pads.slice(0,2).map((p,i)=>'Gamepad '+(i+1)+' → '+NOMS[i]+': connected').join('. ')
    :'No gamepad detected. Plug one in, then press a button.';
  if(status.textContent!==txt)status.textContent=txt;
  return inp;
}

function rebond(nx,ny,e){
  const v=balle.vx*nx+balle.vy*ny;
  if(v<0){balle.vx-=(1+e)*v*nx;balle.vy-=(1+e)*v*ny}
  if(v<-1.5)son(280,150,.08,'triangle',.2);
}
function maj(inp){
  if(etat==='menu'||etat==='over')return;
  blobs.forEach((b,i)=>{
    const c=inp[i];
    b.vx=((c.d?1:0)-(c.g?1:0))*6;
    if(c.s&&b.y>=SOL){b.vy=-13;son(i?260:220,i?520:440,.11,'square',.04)}
    b.vy+=.8;b.x+=b.vx;b.y+=b.vy;
    if(b.y>SOL){b.y=SOL;b.vy=0}
    b.x=Math.max(i?405+R:R,Math.min(i?W-R:395-R,b.x));
    if(b.cd>0)b.cd--;
  });
  if(etat==='point'&&--attente<=0){service();return}
  const n=4;
  for(let s=0;s<n;s++){
    if(etat!=='serve'){balle.vy+=.32/n;balle.x+=balle.vx/n;balle.y+=balle.vy/n}
    if(balle.x<r){balle.x=r;rebond(1,0,.9)}
    if(balle.x>W-r){balle.x=W-r;rebond(-1,0,.9)}
    if(balle.y<r){balle.y=r;rebond(0,1,.9)}
    // filet : segment vertical arrondi
    let dx=balle.x-400,dy=balle.y-Math.max(FILET+6,Math.min(SOL,balle.y)),d=Math.hypot(dx,dy)||1;
    if(d<r+6){const nx=dx/d,ny=dy/d;balle.x+=nx*(r+6-d);balle.y+=ny*(r+6-d);rebond(nx,ny,.85)}
    blobs.forEach((b,i)=>{
      dx=balle.x-b.x;dy=balle.y-b.y;d=Math.hypot(dx,dy)||1;
      if(d>=R+r||etat==='point')return;
      const nx=dx/d,ny=dy/d;
      balle.x=b.x+nx*(R+r);balle.y=b.y+ny*(R+r);
      balle.vx=nx*10.5+b.vx*.3;
      balle.vy=ny*10.5+Math.min(b.vy,0)*.3;
      if(etat==='serve')etat='play';
      if(!b.cd){son(430,170,.16,'sine',.35);touches[i]++;touches[1-i]=0;if(touches[i]>3)point(1-i)}
      b.cd=10;
    });
    if(balle.y>SOL-r){
      balle.y=SOL-r;
      if(balle.vy>2)son(140,50,.18,'sine',.4);
      if(etat==='play')point(balle.x<400?1:0);
      balle.vy*=-.6;balle.vx*=.98;
    }
  }
  balle.a+=balle.vx*.03;
}

function disque(x,y,rad,col){g.fillStyle=col;g.beginPath();g.arc(x,y,rad,0,7);g.fill()}
function texte(t,x,y,taille,col='#fff'){
  g.fillStyle=col;g.font='700 '+taille+'px Fredoka,system-ui,sans-serif';g.textAlign='center';g.fillText(t,x,y);
}
function gelee(b,i){
  const col=i?['#8d6bff','#5a36d6']:['#ffb02e','#f07a12'];
  const etire=1+Math.min(.14,Math.abs(b.vy)*.011);
  disque(b.x,SOL+8,0,'#000');
  g.fillStyle='#0004';g.beginPath();g.ellipse(b.x,SOL+5,R*(1-(SOL-b.y)/300),7,0,0,7);g.fill();
  g.save();g.translate(b.x,b.y);g.scale(1/etire,etire);
  const gr=g.createLinearGradient(0,-R,0,0);gr.addColorStop(0,col[0]);gr.addColorStop(1,col[1]);
  g.fillStyle=gr;g.beginPath();g.arc(0,0,R,Math.PI,0);g.quadraticCurveTo(R,9,R-12,8);g.lineTo(12-R,8);g.quadraticCurveTo(-R,9,-R,0);g.fill();
  g.fillStyle='#fff6';g.beginPath();g.ellipse(-18,-32,13,6,-.6,0,7);g.fill();
  g.fillStyle='#4bd6a5';g.beginPath();g.ellipse(i?-9:9,-R-5,13,6,i?.5:-.5,0,7);g.fill();
  const a=Math.atan2(balle.y-(b.y-22),balle.x-b.x);
  for(const ex of i?[-24,0]:[0,24]){
    disque(ex,-22,9,'#fff');disque(ex+Math.cos(a)*4,-22+Math.sin(a)*4,4.5,'#1c1440');
  }
  g.restore();
}
function dessin(){
  const ciel=g.createLinearGradient(0,0,0,SOL);ciel.addColorStop(0,'#13c4ee');ciel.addColorStop(1,'#c4f6ff');
  g.fillStyle=ciel;g.fillRect(0,0,W,H);
  for(const [x,y] of [[170,140],[330,80]]){disque(x,y,28,'#fff');disque(x+30,y-12,34,'#fff');disque(x+65,y,26,'#fff');disque(x+32,y+8,28,'#fff')}
  // soleil rieur
  g.strokeStyle='#ffab00';g.lineWidth=6;g.lineCap='round';
  for(let k=0;k<12;k++){const c=Math.cos(k*Math.PI/6),s=Math.sin(k*Math.PI/6);g.beginPath();g.moveTo(665+c*49,85+s*49);g.lineTo(665+c*61,85+s*61);g.stroke()}
  disque(665,85,42,'#ffd93b');disque(638,91,6,'#ff7a5999');disque(692,91,6,'#ff7a5999');
  g.strokeStyle='#7a3b00';g.lineWidth=4;
  for(const x of [650,680]){g.beginPath();g.arc(x,77,7,Math.PI,2*Math.PI);g.stroke()}
  g.fillStyle='#7a3b00';g.beginPath();g.arc(665,90,20,0,Math.PI);g.closePath();g.fill();
  disque(665,103,7,'#ff6b81');
  g.fillStyle='#4fbf68';g.beginPath();g.moveTo(0,SOL);g.quadraticCurveTo(150,270,350,SOL);g.quadraticCurveTo(580,230,W,350);g.lineTo(W,SOL);g.fill();
  g.fillStyle='#9a5b4f';g.fillRect(0,SOL,W,H-SOL);
  g.fillStyle='#6f3d3b';for(let x=0;x<W;x+=80)g.fillRect(x,SOL,3,H-SOL);
  g.fillStyle='#14365c';g.fillRect(397,FILET,6,SOL-FILET);disque(400,FILET+4,7,'#ff5c8a');
  blobs.forEach(gelee);
  g.save();g.translate(balle.x,balle.y);g.rotate(balle.a);
  disque(0,0,r,'#3f8f1f');disque(0,0,r-3,'#8cc92c');disque(0,0,r-5,'#f1fad2');
  g.fillStyle='#a6dc3c';g.strokeStyle='#d8f48e';g.lineWidth=2;g.lineCap='round';
  for(let k=0;k<8;k++){
    g.rotate(Math.PI/4);
    g.beginPath();g.moveTo(4.6,1.9);g.arc(0,0,r-7,.08,Math.PI/4-.08);g.closePath();g.fill();
    g.beginPath();g.moveTo(12,5);g.lineTo(19,7.9);g.moveTo(17,3.5);g.lineTo(21,4.4);g.stroke();
  }
  disque(0,0,3,'#f1fad2');
  g.restore();
  if(balle.y<-r)disque(balle.x,8,5,'#fff');
  texte(score[0],120,60,48,'#a84300');texte(score[1],520,60,48,'#4a27b8');
  for(let i=0;i<2;i++)for(let k=0;k<3;k++)disque((i?500:100)+k*20,78,5,k<touches[i]?'#14365c':'#14365c33');
  const voile=(t,s)=>{g.fillStyle='#100a2ecc';g.fillRect(0,110,W,110);texte(t,400,165,40);texte(s,400,200,18)};
  if(pause)voile('Paused','Press P or Start to resume');
  else if(etat==='menu')voile('Ready?','Press Space, click or A to start. First to 15, win by 2.');
  else if(etat==='over')voile(message,'Press Space or A to play again');
  else if(etat==='point')texte(message,400,150,30,'#14365c');
  else if(etat==='serve')texte(NOMS[serveur]+' to serve: jump into the ball',400,150,20,'#14365c');
}

let dernier=0,reste=0;
function boucle(t){
  reste+=Math.min(100,t-dernier);dernier=t;
  const inp=entrees();
  while(reste>=1000/60){if(!pause)maj(inp);reste-=1000/60}
  dessin();requestAnimationFrame(boucle);
}
reset();cv.focus();requestAnimationFrame(boucle);
