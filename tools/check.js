// Kiểm tra dữ liệu: node tools/check.js [bài...]
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const katex=require(path.join(root,'katex.min.js'));
const all=fs.readdirSync(root+'/data').filter(f=>/^q.*\.js$/.test(f)).map(f=>f.slice(1,-3)).sort();
const only=process.argv.slice(2);let bad=0;const ids=new Map(),texts=new Map();
const err=(l,m)=>{if(!only.length||only.includes(l)){bad++;console.log(`LỖI [${l}] ${m}`)}};
for(const l of all){
  let qs=[],note=null;
  try{new Function('QZ',fs.readFileSync(`${root}/data/q${l}.js`,'utf8'))((k,a)=>{if(k!==l)err(l,'sai mã bài '+k);qs=a})}catch(e){err(l,'q: '+e.message);continue}
  try{new Function('NOTE',fs.readFileSync(`${root}/data/n${l}.js`,'utf8'))((k,s)=>{if(k!==l)err(l,'sai mã bài '+k);note=s})}catch(e){err(l,'n: '+e.message)}
  let longest=0;
  for(const q of qs){
    const t=(q.q||'').slice(0,60);
    for(const f of['id','q','a','e'])if(typeof q[f]!=='string'||!q[f].trim())err(l,`thiếu ${f}: ${t}`);
    if(!['S','X'].includes(q.src))err(l,'src: '+t);if(!['E','H'].includes(q.lv))err(l,'lv: '+t);
    if(!Array.isArray(q.w)||q.w.length!==3||q.w.some(x=>typeof x!=='string'||!x.trim())){err(l,'cần đúng 3 phương án sai: '+t);continue}
    if(new Set([q.a,...q.w].map(x=>x.trim().toLowerCase())).size!==4)err(l,'phương án trùng: '+t);
    if(ids.has(q.id))err(l,'trùng id: '+q.id);ids.set(q.id,l);
    const k=q.q.trim().toLowerCase();if(texts.has(k))err(l,'trùng câu hỏi: '+t);texts.set(k,l);
    if(q.w.every(x=>x.length<q.a.length))longest++;
  }
  for(const q of qs)for(const t of [q.q,q.a,q.e,...q.w]){
    if((t.match(/```/g)||[]).length%2)err(l,'khối code chưa đóng: '+t);
    const c=t.replace(/```[\s\S]*?```/g,'');if((c.match(/`/g)||[]).length%2)err(l,'dấu ` lẻ: '+t);
    const s=c.replace(/`[^`]*`/g,'');
    if((s.match(/\$/g)||[]).length%2)err(l,'số dấu $ lẻ: '+s);
    for(const m of s.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g))try{katex.renderToString(m[1]||m[2],{strict:false})}catch(e){err(l,'công thức: '+(m[1]||m[2])+' → '+e.message)}
  }
  let f=0;if(note)for(const m of note.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)){f++;const s=(m[1]||m[2]).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');try{katex.renderToString(s,{output:'mathml',strict:false})}catch(e){err(l,'công thức: '+s+' → '+e.message)}}
  if(!only.length||only.includes(l))console.log(`Bài ${l}: ${qs.length} câu (S ${qs.filter(q=>q.src==='S').length}, X ${qs.filter(q=>q.src==='X').length}; dễ ${qs.filter(q=>q.lv==='E').length}, khó ${qs.filter(q=>q.lv==='H').length}), đáp án dài nhất ${longest}, ${f} công thức`);
}
console.log(bad?`${bad} lỗi`:'OK');process.exit(bad?1:0);
