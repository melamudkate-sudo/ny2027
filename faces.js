function face(i){
 const hair=['#f3b852','#e3d5c6','#68392a','#462921','#875032','#dac5aa'][i],cap=i===1||i===4;
 let curls='';
 for(let j=0;j<11;j++){let t=j*.31;curls+='<circle cx="'+(50+32*Math.cos(t))+'" cy="'+(45-27*Math.sin(t))+'" r="'+(10+j%3)+'"/>'}
 return '<svg class="face" aria-hidden="true" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="'+['#f79b95','#99cacf','#f6b96c','#f9aeaa','#b8cba4','#a5cdd9'][i]+'"/><g fill="'+hair+'">'+
 (i===3?'<path d="M4 91Q-1 73 12 52T29 18H72Q84 25 92 56T96 97Z"/>':'')+
 ([3,5].includes(i)?curls:'')+'<rect x="13" y="12" width="74" height="'+(i===0||i===3?74:58)+'" rx="30"/></g><path d="M8 106Q16 73 50 73T92 106" fill="'+['#b32821','#26232b','#40324a','#a72a1a','#3f4934','#28354a'][i]+'"/>'+
 (i===1?'<path stroke="#fff0d9" stroke-width="5" d="M34 87h32M34 96h32"/>':'')+
 '<g fill="#ffc799"><ellipse cx="50" cy="52" rx="31" ry="30"/><circle cx="19" cy="54" r="6"/><circle cx="81" cy="54" r="6"/></g>'+
 (cap?'<path fill="#30292a" d="M14 36Q17 8 49 8T86 36Z"/><rect fill="#242128" x="11" y="26" width="78" height="13" rx="5"/><path stroke="#544747" stroke-width="65" stroke-dasharray="2 4" d="M50 28v10"/>':i===2?'<g fill="'+hair+'">'+curls+'</g>':'<path fill="'+hair+'" d="M15 58Q9 10 51 11T85 55Q54 38 42 26Q37 42 15 58Z"/><path fill="none" stroke="#fff5d6" stroke-opacity=".43" stroke-width="3" d="M29 29Q39 9 63 23"/>')+
 '<g fill="#f88970"><ellipse cx="30" cy="60" rx="7" ry="4"/><ellipse cx="70" cy="60" rx="7" ry="4"/></g><g stroke="#39242a" stroke-width="3" stroke-linecap="round" fill="none"><path d="M49 53q-6 7 2 6" stroke="#cf7454"/>'+
 (i===4?'<path d="M30 51q5-7 10 0m20 0q5-7 10 0M38 65Q50 87 62 65Z" fill="#fff2cf"/>':'<path d="M43 65q7 7 14 0"/><path stroke-width="6" d="M36 51v1m28-1v1"/>')+
 (i===1||i===2?'<g stroke-width="4"><rect x="22" y="42" width="24" height="17" rx="5"/><rect x="54" y="42" width="24" height="17" rx="5"/><path d="M46 48h8"/></g>':'<path d="M30 44q4-4 9-2m22 0q5-2 9 2"/>')+
 ([0,3,5].includes(i)?'<path d="M31 49l4 2m34-2l-4 2"/>':'')+
 (i===5?'<path stroke="#2c5079" stroke-width="6" d="M11 54C4 -6 96 -6 89 54"/><path d="M14 46v14m72-14v14" stroke="#325580" stroke-width="15"/>':'')+'</g></svg>'
}
function greenery(){
 let branch='<path fill="none" stroke="#174530" stroke-width="5" d="M0 2Q130 27 260 3"/>';
 for(let i=0;i<37;i++){let x=i*7,y=3+11*Math.sin(i/11);branch+='<path fill="none" stroke="'+['#175337','#2e7249','#123f30'][i%3]+'" stroke-width="4" stroke-linecap="round" d="M'+x+' '+y+'l20 15m-17-14l25 8m-20-8l19-8"/>'}
 return '<div class="pine" aria-hidden="true"><svg viewBox="0 0 270 38">'+branch+'</svg><svg viewBox="0 0 270 38">'+branch+'</svg>'+[0,1,2,3,4,5].map((j)=>'<i style="left:'+([12,33,44,56,67,88][j])+'%;animation-delay:-'+j+'s">✦</i>').join('')+'</div>'
}
const garland=greenery();
