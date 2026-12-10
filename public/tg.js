// Слой интеграции с Telegram Mini Apps. Вне Telegram ничего не делает.
(function(){
const TG=window.Telegram&&Telegram.WebApp,IN=!!(TG&&TG.initData),V=['home','pick','res','calc','check','scam','fix','know','fav_view','cmp','catalog'];
let USER=IN&&TG.initDataUnsafe&&TG.initDataUnsafe.user||null;
const cur=()=>{const h=location.hash.slice(1);return V.includes(h)?h:'home'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
if(IN){document.documentElement.classList.add('tg');TG.ready();TG.expand();
 for(const f of [()=>TG.setHeaderColor('bg_color'),()=>TG.setBackgroundColor('bg_color'),()=>TG.disableVerticalSwipes()])try{f()}catch(e){}
 TG.BackButton.onClick(()=>{const v=cur();if(v=='pick'&&S.step>0){S.step--;pick()}else if(v=='res'){S.step=STEPS.length-1;go('pick')}else go('home')});
 TG.MainButton.onClick(sendResult);
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.btn,#bn button'))try{TG.HapticFeedback.selectionChanged()}catch(x){}});}
function greet(v){if(!USER||v!='home'||!app.insertAdjacentHTML)return;app.insertAdjacentHTML('afterbegin','<p class="mut">Привет, '+esc(USER.first_name||'водитель')+(window.VERIFIED?' ✓':'')+'!</p>')}
function sync(v){v=V.includes(v)?v:'home';document.querySelectorAll('#bn button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));if(!IN)return;
 try{v=='home'?TG.BackButton.hide():TG.BackButton.show()}catch(e){}
 try{if(v=='res'){TG.MainButton.setText('Отправить подборку боту');TG.MainButton.show()}else TG.MainButton.hide()}catch(e){}return v}
function sendResult(){const top=scoreList().filter(x=>!x.miss.length).slice(0,5).map(x=>x.c[0]);
 const p={v:1,budget:S.budget,top,filters:{type:S.type,country:S.country,gb:S.gb,drive:S.drive,power:S.power,year:S.year,exp:S.exp,cond:S.cond,diy:S.diy,made:S.made,purpose:S.purpose}};
 try{TG.HapticFeedback.notificationOccurred('success')}catch(e){}TG.sendData(JSON.stringify(p))}
const _view=view;view=function(v){_view(v);const r=sync(v);greet(r)};
async function verify(){if(!IN||location.protocol=='file:')return;try{const r=await fetch('/.netlify/functions/validate',{method:'POST',headers:{'Content-Type':'text/plain'},body:TG.initData});const j=await r.json();if(j.ok){USER=j.user;window.VERIFIED=true;greet(cur())}}catch(e){}}
window.__tg={sendResult,sync,cur};verify();view(cur());
})();
