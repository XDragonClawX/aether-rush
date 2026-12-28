const get=id=>document.getElementById(id);
export const mobile=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
export const touch={x:0,y:0,boost:false};
let stick=null,jet=null;
const pad=get('pad'),boost=get('burn'),knob=get('thumb');
function releaseStick(){
 stick=null;touch.x=touch.y=0;knob.style.transform='';pad.classList.remove('held');
}
function releaseBoost(){
 jet=null;touch.boost=false;boost.classList.remove('held');
}
export function clearTouch(){releaseStick();releaseBoost()}
function drag(e){
 if(stick!==e.pointerId)return;
 const box=pad.getBoundingClientRect(),r=box.width*.34;
 const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
 const length=Math.hypot(x,y),range=Math.min(length,r);
 const force=Math.max(0,(range/r-.09)/.91);
 const nx=x/(length||1),ny=y/(length||1);
 touch.x=nx*force;touch.y=-ny*force;
 knob.style.transform='translate('+nx*range+'px,'+ny*range+'px)';
}
pad.onpointerdown=e=>{
 if(stick!==null||e.button!==0)return;
 stick=e.pointerId;pad.setPointerCapture(stick);pad.classList.add('held');drag(e);
};
pad.onpointermove=drag;
boost.onpointerdown=e=>{
 if(jet!==null||e.button!==0)return;
 jet=e.pointerId;boost.setPointerCapture(jet);touch.boost=true;boost.classList.add('held');
};
for(const event of ['pointerup','pointercancel','lostpointercapture']){
 pad.addEventListener(event,e=>{if(e.pointerId===stick)releaseStick()});
 boost.addEventListener(event,e=>{if(e.pointerId===jet)releaseBoost()});
}
for(const button of [pad,boost])button.oncontextmenu=e=>e.preventDefault();
addEventListener('blur',clearTouch);
addEventListener('resize',clearTouch);
if(mobile)document.body.classList.add('mobile');
export function syncControls(mode,scenic,quality){
 if(!mobile)return;
 const running=mode===1;
 if(!running&&(stick!==null||jet!==null))clearTouch();
 get('controls').hidden=!running;
 get('camera').hidden=scenic;
 get('restart').hidden=mode!==2;
 get('free').hidden=mode!==0;
 get('detail').hidden=mode===3;
 const label='Grafik · '+['Mittel','Hoch','Niedrig'][quality];
 if(get('detail').textContent!==label)get('detail').textContent=label;
 document.body.classList.toggle('flying',running);
}
