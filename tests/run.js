// Запуск: node tests/run.js  (без браузера: DOM и Telegram.WebApp заменены заглушками)
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),path=require('path');
const {validate}=require('../netlify/functions/validate.js');
let bad=0,n=0;const T=(name,ok)=>{n++;if(!ok){bad++;console.log('FAIL',name)}};
function boot(inTg,hash){const els={},calls=[];const mk=()=>({innerHTML:'',value:'',textContent:'',dataset:{},classList:{add(c){calls.push('cls:'+c)},toggle(){}},insertAdjacentHTML(p,h){this.innerHTML=h+this.innerHTML}});
 const BB={show(){calls.push('back:show')},hide(){calls.push('back:hide')},onClick(f){BB.f=f}},MB={setText(t){calls.push('main:'+t)},show(){calls.push('main:show')},hide(){calls.push('main:hide')},onClick(f){MB.f=f}};
 const tg=inTg?{initData:'x',initDataUnsafe:{user:{first_name:'Аня'}},ready(){calls.push('ready')},expand(){calls.push('expand')},BackButton:BB,MainButton:MB,HapticFeedback:{selectionChanged(){},notificationOccurred(){}},setHeaderColor(){},setBackgroundColor(){},disableVerticalSwipes(){},sendData(d){calls.push('send:'+d)}}:null;
 const ctx={console,els,calls,BB,MB,document:{getElementById:i=>els[i]||(els[i]=mk()),documentElement:mk(),querySelectorAll:()=>[],addEventListener(){}},location:{_h:(hash||'').replace(/^#/,''),get hash(){return this._h?'#'+this._h:''},set hash(v){this._h=String(v).replace(/^#/,'')},protocol:'https:'},localStorage:{getItem(){return null},setItem(){}},addEventListener(){},fetch:async()=>({json:async()=>({ok:false})}),Telegram:tg&&{WebApp:tg}};
 ctx.scrollTo=()=>{};ctx.window=ctx;vm.createContext(ctx);for(const f of ['cars-db.js','app.js','tg.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../public',f),'utf8'),ctx,{filename:f});return ctx}
const q=(c,s)=>vm.runInContext(s,c);
// 1. Запуск вне Telegram и с «грязным» hash от Telegram
let c=boot(false);T('browser boot',q(c,'C.length')==40);
c=boot(true,'#tgWebAppData=query_id%3DAA&tgWebAppVersion=7.10');T('tg hash не ломает роутинг',q(c,'els.app.innerHTML').includes('Первая машина'));
T('ready+expand',c.calls.includes('ready')&&c.calls.includes('expand')&&c.calls.includes('cls:tg'));
T('приветствие',q(c,'els.app.innerHTML').includes('Привет, Аня'));
// 2. Кнопка «Назад» и MainButton
q(c,"go('pick')");T('Back показан на подборе',c.calls.includes('back:show'));
q(c,'S.step=3;pick();BB.f()');T('Back на шаге 3 -> шаг 2',q(c,'S.step')==2);
q(c,"S.step=0;go('home')");T('Back скрыт на главной',c.calls.lastIndexOf('back:hide')>c.calls.lastIndexOf('back:show'));
q(c,"S.budget=500;go('res')");T('MainButton на результате',c.calls.includes('main:show'));
q(c,'MB.f()');const sent=c.calls.find(x=>x.startsWith('send:'));T('sendData валиден и <4096 Б',sent&&Buffer.byteLength(sent)<4096&&JSON.parse(sent.slice(5)).top.length>0);
// 3. Все экраны и карточки
for(const v of ['home','pick','res','calc','check','scam','fix','know','fav_view','cmp','catalog','мусор'])q(c,`view(${JSON.stringify(v)})`);
T('карточки+стоимость владения',q(c,'C.every(x=>{const s=card(x,"t",1,"w");return s.includes("Стоимость владения")&&s.includes("Источники")})'));
// 4. База и аудит-исправления
const g=s=>q(c,s);
T('40 моделей',g('C.length')==40);
T('ссылки X.e/b валидны',g('Object.values(X).every(x=>(x.e||[]).every(i=>E[i])&&(x.b||[]).every(i=>G[i]))'));
T('Granta: АКПП Jatco',g("X['Lada Granta'].b.includes('at4')&&gbOf(C.find(x=>x[0]=='Lada Granta')).includes('at')"));
T('Camry: МКПП и 6АКПП',g("X['Toyota Camry XV40'].b.includes('mt')&&X['Toyota Camry XV40'].b.includes('at6')"));
T('CR-V III: R20A',g("X['Honda CR-V'].e.includes('r20')"));
T('бренд vs сборка',g("C.find(x=>x[0]=='Skoda Rapid')[5]=='cz'&&C.find(x=>x[0]=='Chevrolet Niva')[5]=='us'&&PR['Chevrolet Niva'][0]=='ru'"));
// 5. Фильтры: сверка с независимой проверкой для всех 40 моделей
const base="{budget:2000,type:'any',country:'any',gb:'any',drive:'any',power:'any',year:0,purpose:'uni',exp:'any',cond:'any',diy:'any',made:'any',noRes:1}";
const ok=(k,v,pred)=>T(`filter ${k}=${v}`,g(`C.every(x=>{const e=evalCar(x,{...${base},${k}:${JSON.stringify(v)}});const m=e&&!e.miss.length;return m===!!(${pred})})`));
for(const t of ['sedan','hatch','wagon','cross','suv'])ok('type',t,`x[4].includes(${JSON.stringify(t)})`);
for(const k of ['ru','de','jp','kr','fr','it','cn','us','cz'])ok('country',k,`x[5]==${JSON.stringify(k)}`);
for(const b of ['mt','at','cvt','robot'])ok('gb',b,`gbOf(x).includes(${JSON.stringify(b)})`);
for(const d of ['fwd','rwd','awd'])ok('drive',d,`dr(x).includes(${JSON.stringify(d)})`);
ok('power','p1','hp(x)[0]<=100');ok('power','p2','hp(x)[1]>=100&&hp(x)[0]<=150');ok('power','p3','hp(x)[1]>=150');
for(const y of [2005,2010,2015])ok('year',y,`yE(x)>=${y}`);
ok('made','ru',"PR[x[0]]&&PR[x[0]].includes('ru')");ok('made','imp',"PR[x[0]]&&!PR[x[0]].includes('ru')");
T('бюджет: цена мин ≤ бюджет×0.85',g("C.every(x=>{const e=evalCar(x,{...S,budget:300});return !e||x[2]<=255})"));
T('опыт/ремонт/условия меняют ранжирование',g("(()=>{const t=o=>C.map(x=>evalCar(x,{...S,budget:500,...o})).filter(Boolean).sort((a,b)=>b.s-a.s)[0].c[0];return t({cond:'rural'})!=t({cond:'city'})})()"));
T('альтернативы при узком запросе',(()=>{q(c,"S={step:3,budget:300,type:'sedan',purpose:'calm',country:'de',gb:'cvt',drive:'any',power:'any',year:2010,exp:'new',cond:'mix',diy:'yes',made:'any'};res()");return q(c,'els.app.innerHTML').includes('Ближайшие альтернативы')})());
T('сравнение: н/д не побеждает',(()=>{q(c,"els.m0={value:'14'};els.m1={value:'0'};els.m2={value:''};cmpRun()");const h=q(c,'els.cm.innerHTML');return h.includes('Вердикт')&&!/н\/д ✓/.test(h)})());
T('стоимость владения зависит от пробега',g("(()=>{const a=ownHtml(C[0]);OWN.km=2000;const b=ownHtml(C[0]);OWN.km=1000;return a!=b})()"));
// 6. Проверка initData
const tok='123:TEST',mkInit=(o={})=>{const p=new URLSearchParams({auth_date:String(o.ad||Math.floor(Date.now()/1000)),query_id:'AA',user:JSON.stringify({id:7,first_name:'Аня'})});const dcs=[...p.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(([k,v])=>k+'='+v).join('\n');const s=crypto.createHmac('sha256','WebAppData').update(o.tok||tok).digest();p.set('hash',crypto.createHmac('sha256',s).update(dcs).digest('hex'));return p.toString()};
T('initData валиден',validate(mkInit(),tok)?.id==7);
T('initData: чужой токен',validate(mkInit({tok:'9:X'}),tok)===null);
T('initData: подмена',validate(mkInit().replace('%D0%90','B'),tok)===null);
T('initData: просрочен',validate(mkInit({ad:1000}),tok)===null);
T('initData: пусто',validate('',tok)===null&&validate(mkInit(),'')===null);
T('токен не в клиентском коде',!/\d{6,}:[A-Za-z0-9_-]{30,}/.test(['app.js','tg.js','cars-db.js','index.html'].map(f=>fs.readFileSync(path.join(__dirname,'../public',f),'utf8')).join('')));
console.log(bad?`ПРОВАЛЕНО: ${bad} из ${n}`:`ВСЕ ТЕСТЫ ПРОЙДЕНЫ: ${n}`);process.exit(bad?1:0)
