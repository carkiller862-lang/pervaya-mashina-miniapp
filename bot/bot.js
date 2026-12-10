// Минимальный бот (Node 18+, без зависимостей). Запуск: BOT_TOKEN=... WEBAPP_URL=https://... node bot/bot.js
const T=process.env.BOT_TOKEN,URL_=process.env.WEBAPP_URL;if(!T||!URL_)throw new Error('Задайте BOT_TOKEN и WEBAPP_URL');
const api=(m,b)=>fetch(`https://api.telegram.org/bot${T}/${m}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json());
let off=0;(async()=>{await api('setChatMenuButton',{menu_button:{type:'web_app',text:'Подобрать машину',web_app:{url:URL_}}});
for(;;){const r=await api('getUpdates',{offset:off,timeout:30});for(const u of r.result||[]){off=u.update_id+1;const m=u.message;if(!m)continue;
 if(m.web_app_data){let d;try{d=JSON.parse(m.web_app_data.data)}catch{continue}
  await api('sendMessage',{chat_id:m.chat.id,text:'Ваша подборка (бюджет '+d.budget+' тыс. ₽):\n'+(d.top||[]).map((n,i)=>(i+1)+'. '+n).join('\n')+'\n\nЦены ориентировочные, проверяйте перед покупкой.'})}
 else await api('sendMessage',{chat_id:m.chat.id,text:'Привет! Откройте «Первую машину»:',reply_markup:{keyboard:[[{text:'🚗 Подобрать машину',web_app:{url:URL_}}]],resize_keyboard:true}})}}})();
