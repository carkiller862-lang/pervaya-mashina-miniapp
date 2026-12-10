// Серверная проверка Telegram initData (HMAC-SHA256). Токен бота берётся только из переменной окружения BOT_TOKEN.
const crypto=require('crypto');
function validate(initData,token,maxAge=3600,now=Date.now()/1000){
  const p=new URLSearchParams(initData||''),hash=p.get('hash');if(!hash||!token)return null;p.delete('hash');
  const dcs=[...p.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(([k,v])=>k+'='+v).join('\n');
  const secret=crypto.createHmac('sha256','WebAppData').update(token).digest();
  const h=crypto.createHmac('sha256',secret).update(dcs).digest('hex');
  const a=Buffer.from(h),b=Buffer.from(hash);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;
  const ad=+p.get('auth_date');if(!ad||now-ad>maxAge)return null;
  try{const u=JSON.parse(p.get('user')||'null');return u?{id:u.id,first_name:u.first_name,username:u.username,language_code:u.language_code}:null}catch{return null}}
const J=(c,o)=>({statusCode:c,headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});
exports.validate=validate;
exports.handler=async e=>{if(e.httpMethod!=='POST')return J(405,{ok:false});
  const t=process.env.BOT_TOKEN;if(!t)return J(500,{ok:false,error:'BOT_TOKEN не задан'});
  const u=validate(e.body,t);return u?J(200,{ok:true,user:u}):J(401,{ok:false})};
