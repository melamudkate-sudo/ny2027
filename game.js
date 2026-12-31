'use strict';
const names='Лена Вадим Вова Катя Лёша Нина Саша Наташа'.split(' '),R=bank.rounds,Q={},$=id=>document.getElementById(id),app=$('app');
const sets=R.map(r=>(r.questions||[].concat(...r.categories.map(c=>c.questions))).map(q=>{Q[q.id]=q;return q.id}));
[...bank.bonus.riddleReserves,R[6].tiebreak].forEach(q=>Q[q.id]=q);
const key='ny2027-v3',read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){notice('Сохранение недоступно. Не закрывайте игру.')}};
let cfg=read(key+'p')||{players:names.slice(0,6),short:false,music:3,voice:9,fx:6,muted:false,win:false},saved=read(key),s=null,menu='',files={},running=false,unlocked=false;
// The bundled excerpts have opaque IDs. A local override is kept in memory only.
sets[2].forEach(id=>{files[id]={url:'audio/'+id+'.mp3',start:0,bundled:true}});
if(saved&&saved.r<=2&&saved.ids[2].length===0)saved.ids[2]=plan(saved.ids[0].length===5)[2];
const bg=new Audio('bg.mp3'),speech=new Audio(),fx=new Audio();bg.loop=true;
function play(a,fail){try{let p=a.play();if(p)p.catch(()=>{if(fail)fail()})}catch(e){if(fail)fail()}}
function music(){bg.volume=cfg.music*.037*(speech.paused?1:.2);if(!unlocked||cfg.muted||!cfg.music||menu==='pause'||s&&s.page==='q'&&(s.r===2||s.r===4&&$('clip')))bg.pause();else if(bg.paused)play(bg)}
function notice(t){let n=document.createElement('aside');n.textContent=t;document.body.appendChild(n);setTimeout(()=>n.remove(),3500)}
function full(){try{let d=document,e=d.documentElement,p=d.fullscreenElement||d.webkitFullscreenElement?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(p)p.catch(wide)}catch(e){wide()}}
function wide(){notice('Полный экран недоступен. Игра займёт окно браузера.')}
let actions=[];
function b(label,fn,cls='',disabled=false,title=''){let id=actions.push(fn)-1;return '<button data-i="'+id+'" class="'+cls+'" '+(disabled?'disabled ':'')+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+label+'</button>'}
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',go=(t,f,d)=>b(t,f,'go',d),icon=(title,path,f)=>b('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>',f,'icon',false,title);
function tools(){return icon(cfg.muted?'Включить музыку':'Отключить музыку',cfg.muted?'M3 3l18 18M5 14H2v-4h3l6-5v4M11 15v4l-4-4M17 5q6 4 4 11':'M9 18V5l12-3v13M9 18a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l12-3',()=>{cfg.muted=!cfg.muted;write(key+'p',cfg);music();draw()})+icon('Настройки','M3 6h4m4 0h10M3 18h10m4 0h4M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M3 12h18',()=>openMenu('settings'))+icon('Во весь экран','M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',full)}
function ball(i){let base=['#c7282b','#31597b','#d78821','#df6b77','#30746a','#923258','#d65934','#7b8744'][i],pat=['❄','✦','✴','✧','❅','✷','✶','❆'][i];return '<i style="--color:'+base+'">'+pat+'</i>'}
function home(){let p=cfg.players,amount=sets[2].filter(id=>files[id]).length;return '<nav>'+tools()+'</nav><h1 aria-label="Семейный эфир: 2027">Семейный эфир<b>2027</b></h1><h3>Кто сегодня играет?</h3><div class="grid">'+names.map((n,i)=>{let on=p.includes(n);return b(ball(i)+n+'<small>'+(on?'✓':'+')+'</small>',()=>{cfg.players=names.filter(x=>x===n?!on:p.includes(x));write(key+'p',cfg);draw()},'person '+(on?'':'off'),false,n+(on?' · играет':' · добавить'))}).join('')+'</div><div class="row mode">'+['Полная <span>· '+(65+amount)+'</span>','Короткая <span>· '+(36+Math.min(8,amount))+'</span>'].map((t,i)=>b(t,()=>{cfg.short=!!i;write(key+'p',cfg);draw()},cfg.short===!!i?'on':'')).join('')+'</div>'+row(saved?go('Продолжить',resume):'',b(saved?'Новая игра':'Начать игру',()=>saved?openMenu('new'):start(),saved?'':'go',!p.length))}
function draw(){stopClip();actions=[];app.className=menu||s?'play'+(!menu&&s.page==='end'?' finale':''):'home';app.innerHTML=menu?dialog():s?screen():home();if(s){saved=s;write(key,s);preload()}music();if($('clip'))$('clip').onerror=mediaFail}
app.onclick=e=>{let t=e.target.closest('button');if(!t||t.disabled)return;unlocked=true;let i=+t.dataset.i;actions[i]();music();if(!t.isConnected&&e.detail===0){let a=Array.from(app.querySelectorAll('button:enabled'));let match=a.find(u=>u.textContent===t.textContent&&u.className===t.className);let target=match||app.querySelector('.choices button.on,.board button:enabled,.go:enabled,.yes,.pad button')||a[0];if(target)target.focus()}}
function snow(win=false){document.querySelectorAll('.flake').forEach(e=>e.remove());for(let i=0;i<(win?77:26);i++){let f=document.createElement('span');f.className='flake'+(win?' confetti':'');f.textContent=win?'':i%4?'•':'✦';f.style.cssText='left:'+Math.random()*96+'%;animation-duration:'+(win?3+Math.random()*4:12+Math.random()*18)+'s;animation-delay:-'+Math.random()*20+'s;font-size:'+(1+Math.random()*1.3)+'vmin';document.body.appendChild(f)}}
function shuffle(a){a=a.slice();for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function plan(short){
 if(!short)return sets;
 return sets.map((a,i)=>{
 if(i===4)return [shuffle(a.slice(0,4))[0],shuffle(a.slice(4))[0]];
 if(i===1||i===2){let order=shuffle([0,1,2,3,4]),extra=shuffle([0,1,2,3,4]).slice(0,3);
 return a.filter((id,j)=>{let c=Math.floor(j/5),offset=(order[j%5]+c)%5;return offset<(i===1?3:extra.includes(c)?2:1)})}
 return shuffle(a).slice(0,i===6?1:5)})
}
function start(){
 let ids=plan(cfg.short),secret=shuffle(ids[1].filter(id=>[300,400].includes(Q[id].points)))[0];
 if(cfg.short){let available=sets[2].filter(id=>files[id]);ids[2]=ids[2].filter(id=>files[id]);for(let id of shuffle(available))if(!ids[2].includes(id)&&ids[2].length<8)ids[2].push(id)}s={ids,secret,p:cfg.players.map(n=>({n,score:0})),turn:0,r:0,page:'intro',used:[],log:[],res:[],bets:[],correct:{},guesses:[],elapsed:0};menu='';running=false;snow();draw();speak('intro')
}
function resume(){s=saved;menu='';running=false;if(s.page==='bet'&&!s.p[s.bets.length].score)return nextBet();draw();announce()}
const round=()=>R[s.r],todo=()=>s.ids[s.r].filter(id=>!s.used.includes(id)),who=()=>s.p[s.turn],qnow=()=>Q[s.alt||s.id],worth=()=>qnow().points*(s.id===s.secret?2:1);
function stop(){running=false;speech.pause();speech.onended=null;fx.pause();stopClip()}
function openMenu(m){stop();menu=m;draw()}
function back(){let zoom=menu==='zoom';menu='';draw();if(s&&!zoom)announce()}
function sayTurn(){speak('turn'+names.indexOf(who().n))}
function announce(){if(s.page==='intro'){s.elapsed=0;speak('intro')};if(s.page==='rules'&&(s.r!==2||todo().some(id=>files[id])))speak('round'+s.r);if(s.page==='board'||s.page==='q'&&s.r<6&&!s.reveal)sayTurn();if(s.page==='end'){snow(true);congrats()}}
function rules(i){stop();menu='';if(i===2&&!s.ids[2].some(id=>files[id]))i++;if(i>6)return finish();s.r=i;s.page='rules';s.id=null;s.alt=null;s.reveal=false;draw();sound(i===6?5:1);if(i!==2||todo().some(id=>files[id]))speak('round'+i)}
function begin(){stop();if(s.r===2&&!todo().some(id=>files[id]))return rules(3);if(s.r===6){s.page='rank';draw()}else next()}
function next(){
 stop();let a=todo();if(s.r===2)a=a.filter(id=>files[id]);if(!a.length){s.page='done';draw();speak('next');return}
 if(round().categories){s.page='board';draw();sayTurn()}else{ask(a[0]);if(!files[a[0]])sayTurn()}
}
function ask(id,alt=null){
 stop();s.id=id;s.alt=alt;s.page=id===s.secret&&!alt?'secret':'q';s.left=s.total=[20,30,15,30,20,10,45][s.r];s.reveal=false;s.attempts={};s.person=s.turn;s.clipPart=0;s.failed=false;s.passed=false;running=s.r===1&&s.page==='q';tickAt=Date.now();draw();if(files[id]&&[2,4].includes(s.r))countdown();sound(s.page==='secret'?4:0);if(s.page==='secret')speak('hard')
}
function award(factor){
 if(s.page!=='q'||s.r===6||factor&&!s.reveal)return;
 stop();let amount=worth()*factor,person=s.person;
 s.undo=JSON.stringify({...s,undo:null});s.gain=amount;s.p[person].score+=amount;s.used.push(s.id);if(s.alt)s.res.push(s.alt);
 s.log.push(amount?s.p[person].n+'  +'+amount:s.reveal?'Нет верного ответа':'Пропуск');s.page='earned';
 s.turn=cfg.win&&amount&&round().categories?person:(s.turn+1)%s.p.length;draw();if(amount){celebrate(amount,person);sound(2);speak('good')}
}
function undo(){if(!s.undo)return;stop();s=JSON.parse(s.undo);menu='';snow();draw()}
function ranking(){return s.p.map((p,i)=>i).sort((i,j)=>s.p[j].score-s.p[i].score)}
function table(){let order=ranking();if(s.page==='results')order.sort((a,b)=>Number(s.winners.includes(b))-Number(s.winners.includes(a)));return '<div class="table">'+order.map((i,j)=>'<div><span>'+(s.page==='results'&&s.winners.includes(i)?'★':j+1)+'　'+s.p[i].n+'</span><b>'+s.p[i].score+'</b></div>').join('')+'</div>'}
function leaders(){return ranking().filter(i=>s.p[i].score===s.p[ranking()[0]].score)}
function settle(){
 if(s.page!=='grade')return;
 s.undo=JSON.stringify({...s,undo:null});s.p.forEach((p,i)=>p.score=Math.max(0,p.score+(s.correct[i]?1:-1)*s.bets[i]));s.log.push('Ставки учтены');s.tied=leaders();
 if(s.tied.length>1){s.page='tie';s.id='tie1';s.reveal=false;s.left=s.total=45;draw()}else finish()
}
function finish(w=leaders()){stop();menu='';s.page='end';s.winners=w;snow(true);draw();sound(6);congrats()}
function congrats(){
 let queue=s.winners.map(i=>'win'+names.indexOf(s.p[i].n));
 if(s.winners.length>2)queue=['final'];
 speak(queue.shift(),queue.concat(s.winners.length>2?['wish']:['final','wish']))
}
function resolveTie(){let d=s.guesses.map(n=>Math.abs(n-Number(Q.tie1.answer)));finish(s.tied.filter((i,j)=>d[j]===Math.min(...d)))}
function nextBet(){
 while(s.bets.length<s.p.length&&!s.p[s.bets.length].score)s.bets.push(0);
 if(s.bets.length===s.p.length)return ask('f1');
 s.page='bet';s.number='';draw()
}
function keypad(tie){
 let list=tie?s.guesses:s.bets,i=tie?s.tied[list.length]:list.length,p=s.p[i],max=tie?99999999:p.score;
 function put(n){s.number=String(Math.min(max,Number(n)));draw()}
 let keys='<div class="pad">'+[1,2,3,4,5,6,7,8,9,'Сброс',0,'⌫'].map(n=>b(n,()=>put(n==='Сброс'?0:n==='⌫'?(s.number||'').slice(0,-1):(s.number||'')+n))).join('')+'</div>';
 function accept(){
 list.push(Number(s.number||0));s.number='';
 if(!tie)return nextBet();
 if(list.length===s.tied.length)s.page='checkTie';
 draw()
 }
 return '<div class="betting"><div class="column"><h2>'+p.n+'</h2><h3>'+(tie?'Ваш ответ':'На счету '+max)+'</h3><div class="betNumber">'+(s.number||0)+'</div>'+(tie?'':row(b('Половина',()=>put(Math.floor(max/2))),b('Всё',()=>put(max))))+go(tie?'Принять':'Поставить '+(s.number||0),accept,tie&&!s.number)+'</div>'+keys+'</div>'
}
function board(){
 return '<h3>'+who().n+', выбирай тему и стоимость</h3><div class="board">'+round().categories.map(c=>'<div>'+c.name+'</div>'+c.questions.map(q=>{let ok=s.ids[s.r].includes(q.id)&&(s.r!==2||!!files[q.id]),used=s.used.includes(q.id);return b(!ok?'·':used?'❄':q.points,()=>ask(q.id),'',!ok||used)}).join('')).join('')+'</div>'+row(b('Дальше по раундам',()=>openMenu('skip')),s.undo?b('Отменить начисление',undo):'')
}
function scores(){
 return '<footer>'+s.p.map((p,i)=>b(p.n+'<strong>'+p.score+'</strong>',()=>{if(s.page==='q'&&s.r<6&&!s.reveal){if(i!==s.person){s.attempts={};s.person=i;draw();speak('turn'+names.indexOf(s.p[i].n))}}else if(s.page==='board'){s.turn=i;draw();sayTurn()}else if(s.page!=='q')openMenu('points')},s.r<6&&i===(['q','earned'].includes(s.page)?s.person:s.turn)?'current':'')).join('')+'</footer>'
}
function timer(){
 return '<div class="clock">'+b(running?'Ⅱ':'▶',()=>{if(!s.left)s.left=s.total;running=!running;tickAt=Date.now();draw()},'startClock',false,running?'Остановить таймер':'Запустить таймер')+'<span id="time">'+s.left+'</span><div class="track"><i id="bar" style="width:'+100*s.left/s.total+'%"></i></div>'+b('+10 с',()=>{s.left+=10;s.total=Math.max(s.total,s.left);draw()},'more')+'</div>'
}
function reveal(){running=false;speech.pause();stopClip();s.reveal=true;draw();if(s.r===4&&$('clip'))runClip(true)}
function answer(q){return '<div class="answer">'+q.answer+'</div><p>'+[q.trackTitle,q.artist,q.sourceTitle,q.answerExplain].filter(Boolean).join(' · ')+'</p>'}
function ticket(content,tag,cls=''){
 return '<div class="ticket '+cls+'"><div class="ribbon">'+tag+'</div>'+content+'</div>'
}
function question(){
 let q=qnow(),end=s.r===6,media=files[q.id]&&!s.failed,video=s.r===4&&media;
 let prompt=!media&&q.fallbackQuestion?q.fallbackQuestion:q.question;
 let tag=end?q.category:(s.id===s.secret?'×2 · ':'')+worth()+' баллов';
 let h='';
 if(!s.reveal){
 h=ticket('<div class="question">'+prompt+'</div>',tag,q.options||q.asset?'short':'');
 let art=mediaView(q,media);
 if(s.r===3&&art){
 let zoom=b(art,()=>{menu='zoom';draw()},'zoom',false,'Увеличить изображение');
 return '<div class="clue">'+zoom+'<div class="column">'+h+timer()+go('Показать ответ',reveal)+b('Пропустить',()=>award(0),'ghost')+'</div></div>'
 }
 h+=art;
 if(!video||s.clipPart===1){
 if(q.options)h+='<div class="choices">'+q.options.map((v,j)=>b('<em>'+'АБВГ'[j]+'</em>'+v,()=>{s.attempts={[s.person]:j};draw()},s.attempts[s.person]===j?'on':'')).join('')+'</div>';
 if(end)h+='<p>Запишите ответы, не показывая друг другу.</p>';
 h+=timer()+row(go('Показать ответ',reveal,!!q.options&&s.attempts[s.person]==null),!end?b('Пропустить',()=>award(0),'ghost'):'')
 }
 }else{
 let option=q.options?q.options.indexOf(q.answer):-1;
 let result=option<0?'Правильный ответ':'Верный ответ · '+'АБВГ'[option];
 h=ticket(answer(q),result,'solution');
 if(video)h='<div class="videoAnswer">'+h+'<div class="column">'+mediaView(q,media)+'</div></div>';
 let chosen=s.attempts[s.person];
 if(chosen!=null)h+='<h3>'+s.p[s.person].n+' · '+'АБВГ'[chosen]+' '+(chosen===option?'✓':'×')+'</h3>';
 h+=end?go('Проверить ставки',()=>{s.page='grade';draw()}):row(b('✓　Верно',()=>award(1),'yes'),s.r===2&&!q.answerMode?b('Исполнитель +'+worth()/2,()=>award(.5)):'',b('×　Неверно',()=>award(0),'no'))
 }
 return h
}
function celebrate(amount,person){
 let score=document.querySelectorAll('footer strong')[person],num=$('gain');
 if(!score||!num)return;
 let to=s.p[person].score,t0=performance.now();
 function frame(t){if(!num.isConnected)return;let x=Math.min(1,(t-t0)/1200),v=Math.round(amount*(1-Math.pow(1-x,3)));score.textContent=to-amount+v;num.textContent='+'+v;if(x<1)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 for(let i=0;i<42;i++){
 let a=i*2.4,r=18+Math.random()*42,e=document.createElement('span');e.className='burst';e.textContent=['❄','✦','❅'][i%3];e.style.cssText='--x:'+Math.cos(a)*r+'vmin;--y:'+Math.sin(a)*r+'vmin;animation-delay:'+Math.random()*.22+'s;font-size:'+(2+Math.random()*4)+'vmin';app.appendChild(e);setTimeout(()=>e.remove(),2200)
 }
}
const wish='С Новым годом, дорогие мои! Пусть дома всегда будет тепло, а за этим столом почаще собираются все, кого вы любите!';
const rulesText=R.map(r=>r.speech);
rulesText[1]='А теперь открываем большое игровое поле. Выбирайте тему и стоимость. Чем выше стоимость, тем каверзнее вопрос! За верный ответ получаете баллы. Ошиблись? Просто переходим к следующему вопросу!';
rulesText[2]=rulesText[2].split(' Кто ответит')[0];
rulesText[4]='Проверим, насколько хорошо вы помните любимые фильмы и мультфильмы. Выберите один из четырёх вариантов. А потом узнаем, что было дальше!';
intro=intro.replace('За правильный ответ вы получаете баллы, а если не знаете ответа — возможность переходит к другому игроку.','На каждый вопрос — одна попытка. За верный ответ получаете баллы. Ошиблись? Ничего страшного, идём дальше!');
function screen(){
 let h='',r=s.r,p=s.page;
 switch(p){
 case 'intro':h='<div class="column intro">'+host()+'<h3>Дед Мороз в эфире</h3><p class="speech" id="words">'+caption()+'</p>'+b('Пропустить заставку',()=>rules(0))+'</div>';break;
 case 'rules':h=host()+'<h2>'+round().title+'</h2><div class="panel"><p>'+(r===2&&!todo().some(id=>files[id])?'В этом выпуске нет записей песен. Продолжаем игру с визуальными загадками.':rulesText[r])+'</p></div>'+([1,2].includes(r)?'<p class="hint">'+(cfg.win?'Следующую клетку выбирает тот, кто ответил верно.':'Ход переходит по кругу.')+'</p>':'')+row(go(r===2&&!todo().some(id=>files[id])?'К уликам на экране':'Начать раунд',begin),b('Пропустить раунд',()=>openMenu('skip')));break;
 case 'board':h=board();break;
 case 'secret':h=host()+'<h2>Секретный вопрос ×2</h2><h3>'+worth()+' баллов</h3>'+go('Открыть вопрос',()=>{s.page='q';running=true;tickAt=Date.now();draw()});break;
 case 'q':h=question();break;
 case 'earned':h=ticket(s.gain?'<div id="gain">+'+s.gain+'</div>':'<div class="answer">'+(s.reveal?'Ничего страшного!':'Идём дальше!')+'</div>',s.gain?s.p[s.person].n+' · Верно!':s.reveal?'Без штрафа':'Пропуск','solution')+row(go('Дальше',next),b('Отменить',undo,'ghost'));break;
 case 'done':h='<h2>Раунд завершён</h2>'+table()+row(go('Следующий раунд',()=>rules(r+1)),b('Отменить',undo,'',!s.undo));break;
 case 'rank':h='<h2>Перед суперигрой</h2>'+table()+'<h3>'+Q.f1.category+'</h3>'+(s.p.some(p=>!p.score)?'<p>При нулевом счёте ставка равна нулю.</p>':'')+go(s.p.some(p=>p.score)?'Сделать ставки':'Открыть вопрос',nextBet);break;
 case 'bet':h=keypad(false);break;
 case 'grade':if(!s.bets.some(Boolean)){h=answer(Q.f1)+go('Подвести итоги',settle);break}h=answer(Q.f1)+'<p>Отметьте тех, кто ответил верно. Остальные потеряют ставку.</p><div class="grid">'+s.p.map((p,i)=>b(p.n+' '+(s.correct[i]?'+':'−')+s.bets[i],()=>{s.correct[i]=!s.correct[i];draw()},s.correct[i]?'on':'')).join('')+'</div>'+go('Подвести итоги',settle);break;
 case 'tie':h='<h3>Ничья · '+s.tied.map(i=>s.p[i].n).join(', ')+'</h3><p class="question">'+Q.tie1.question+'</p>'+timer()+go('Ввести ответы',()=>{running=false;s.page='guess';draw()});break;
 case 'guess':h='<p>'+Q.tie1.question+'</p>'+keypad(true);break;
 case 'checkTie':h=s.reveal?answer(Q.tie1)+s.guesses.map((n,i)=>s.p[s.tied[i]].n+' · '+n).join('　')+go('Показать итоги',resolveTie):go('Показать ответ',reveal);break;
 case 'end':return victory();
 case 'results':h='<h2>Итоги эфира</h2>'+table()+row(go('На главную',()=>openMenu('reset')),b('Ещё раз',()=>finish(s.winners)),s.undo?b('Отменить',undo):'');break
 }
 let corner=['intro','rules','secret'].includes(p)?'':'<div class="corner '+(p==='earned'?s.gain?'happy':'kind':p==='q'&&s.reveal?'nod':'')+'">'+host()+'</div>';return '<header><div class="branding">'+corner+'<h3>'+(p==='intro'||p==='end'?'Семейный эфир · 2027':(r+1)+' / 7　'+round().title)+'</h3></div>'+row(tools(),b('Ⅱ Пауза',()=>openMenu('pause')))+'</header><section>'+h+'</section>'+(['end','rank','done','results'].includes(p)?'':scores())
}

let adjust=0,mediaTab=2,selected='';
function dialog(){
 let m=menu,h='',title='',cancel=b('Назад',back);
 if(m==='zoom')return b(mediaView(qnow(),files[s.id]&&!s.failed),()=>{menu='';draw()},'magnified',false,'Вернуться к вопросу');
 if(m==='settings'){
 title='Настройки';
 h=['music','voice','fx'].map((k,i)=>{function change(d){cfg[k]=Math.max(0,Math.min(10,cfg[k]+d));if(!i)cfg.muted=false;write(key+'p',cfg);draw();if(i===1)speak('good');if(i===2)sound(0)}
 return row(['Музыка','Дед Мороз','Эффекты'][i],b('−',()=>change(-1)),cfg[k]*10+'%',b('+',()=>change(1)))}).join('')+b('Ход '+(cfg.win?'за верный ответ':'по кругу'),()=>{cfg.win=!cfg.win;write(key+'p',cfg);draw()})+row(b('Мои файлы',()=>openMenu('media')),b('Во весь экран',full))
 }else if(m==='media'){title='Мои файлы';h=mediaMenu()}
 else if(m==='pause'){title='Пауза';h=(s.page==='q'&&!s.reveal&&s.r===1&&s.id.startsWith('b4-')&&!s.alt&&s.res.length<2?b('Заменить загадку',()=>openMenu('reserve')):'')+row(b('Настройки',()=>openMenu('settings')),b('Счёт и история',()=>openMenu('points')),b('Отменить начисление',undo,'',!s.undo))+row(b('Пропустить раунд',()=>openMenu('skip')),b('Завершить игру',()=>openMenu('finish')),b('Сохранить и выйти',()=>{s=null;menu='';snow();draw()}));cancel=go('Продолжить',back)}
 else if(m==='points'){
 title='Счёт и история';adjust=Math.min(adjust,s.p.length-1);
 h=row(...s.p.map((p,i)=>b(p.n+' '+p.score,()=>{adjust=i;draw()},i===adjust?'on':'')))+row(...[-100,-50,50,100].map(d=>b((d>0?'+':'')+d,()=>{let a=s.p[adjust];s.undo=JSON.stringify({...s,undo:null});a.score+=d;s.log.push(a.n+' '+(d>0?'+':'')+d);draw()},'',s.p[adjust].score+d<0||s.r===6||s.page==='end'||s.page==='results')))+'<p>'+s.log.slice(-4).join('　·　')+'</p>'+b('Отменить начисление',undo,'',!s.undo)
 }else if(m==='pass'){title='Кому передать вопрос?';h=row(...s.p.map((p,i)=>b(p.n,()=>{who().passed=true;s.passed=true;s.person=i;menu='';draw();speak('turn'+names.indexOf(p.n))},'',i===s.turn)))}
 else if(m==='reserve'){title='Заменить загадку?';h=row(...bank.bonus.riddleReserves.filter(q=>!s.res.includes(q.id)).map(q=>b(q.points+' баллов',()=>{menu='';ask(s.id,q.id)})))}
 else {title={new:'Заменить сохранённую игру?',reset:'Вернуться на главную и сбросить счёт?',skip:'Пропустить остаток раунда?',finish:'Завершить игру с текущим счётом?'}[m];h=go('Да',()=>{menu='';if(m==='new')start();else if(m==='skip')rules(s.r+1);else if(m==='finish')finish();else{saved=s=null;write(key,null);snow();draw()}})}
 return '<section><h2>'+title+'</h2>'+h+cancel+'</section>'
}
let voiceId='',tickAt=0,clipTimer,preloads=[];
function sound(i){fx.src='fx'+i+'.mp3';fx.volume=cfg.fx*.065;play(fx)}
function speak(id,queue=[]){
 speech.pause();voiceId=id;speech.src='voice/'+id+'.mp3';speech.volume=cfg.voice/10;
 speech.onended=()=>{if(queue.length)speak(queue[0],queue.slice(1));else music()};
 speech.onerror=()=>music();if(cfg.voice)play(speech,music);music()
}
function caption(){
 let phrases=intro.match(/[^.!?]+[.!?]+/g),ratio=Math.min(.999,s.elapsed/43.4),left=ratio*intro.length;
 for(let phrase of phrases){left-=phrase.length;if(left<0)return phrase}return phrases[phrases.length-1]
}
setInterval(()=>{
 if(!s||menu)return;
 let mouth=document.querySelector('.mouth');
 if(mouth){let v=!speech.paused&&envelope[voiceId]&&Number(envelope[voiceId][Math.floor(speech.currentTime*20)]);mouth.style.transform='scaleY('+(.11+(v||0)/10)+')'}
 if(s.page==='intro'){
 s.elapsed=voiceId==='intro'&&!speech.paused?speech.currentTime:s.elapsed+.05;
 if($('words'))$('words').textContent=caption();
 if(s.elapsed>=43.6)rules(0)
 }
 if(running&&Date.now()-tickAt>=1000){let d=Math.floor((Date.now()-tickAt)/1000);tickAt+=1000*d;s.left=Math.max(0,s.left-d);write(key,s);
 if(!s.left){running=false;draw();sound(3);speak('time')}else if($('time')){$('time').textContent=s.left;$('bar').style.width=100*s.left/s.total+'%';$('bar').className=s.left<=5?'urgent':''}}
},50)
function stopClip(){clearInterval(clipTimer);if($('count')&&$('count').className==='counter'){$('count').className='';$('count').textContent=''}let c=$('clip');if(c){c.onloadedmetadata=null;c.onerror=null;c.onended=null;c.onplaying=null;c.ontimeupdate=null;c.pause();if($('record'))$('record').classList.remove('spinning')}}
function mediaMenu(){
 let h=row(...[2,3,4].map(r=>b(['Песни','Кадры','Видео'][r-2],()=>{mediaTab=r;selected='';draw()},mediaTab===r?'on':'')));
 h+='<p>Файлы остаются на устройстве до перезагрузки страницы.</p>'+b('Выбрать файлы по коду',()=>importFile(''))+'<span class="hint">Например, m1-1.mp3 или c1.mp4. Можно назначить файл вручную.</span>';
 if(!selected)return h+'<div class="mediaList">'+sets[mediaTab].filter(id=>mediaTab!==3||Q[id].mediaType==='still').map(id=>b(id+(files[id]?' ✓':''),()=>{selected=id;draw()})).join('')+'</div>';
 let f=files[selected];h+=row(b('К списку',()=>{selected='';draw()}),b(selected+' · Выбрать файл',()=>importFile(selected)));
 if(f&&mediaTab!==3)h+=(mediaTab===4?['start','pause','end']:['start']).map((k,i)=>row(['Начало','Пауза','Конец'][i]+' · '+f[k].toFixed(1)+' с',...[-1,-.1,.1,1].map(v=>b((v>0?'+':'')+v,()=>{f[k]=Math.max(0,Math.round((f[k]+v)*10)/10);draw()})))).join('');
 return h
}
function importFile(id){
 let input=document.createElement('input');input.type='file';input.multiple=!id;input.accept='.mp3,.mp4,.jpg,.jpeg,.png,.webp';
 input.onchange=()=>{let count=0;for(let f of input.files){let key=id||f.name.split('.')[0].toLowerCase();
 if(!Object.prototype.hasOwnProperty.call(Q,key)||!Q[key].asset||!/^([mc]|v[25]$)/.test(key))continue;
 if(files[key])URL.revokeObjectURL(files[key].url);
 files[key]={url:URL.createObjectURL(f),start:0,pause:5,end:12};count++}draw();notice('Подключено файлов · '+count)};input.click()
}
function mediaFail(){if(s&&s.page==='q'&&!s.failed){stopClip();
 let f=files[s.id];
 if(f&&f.path){URL.revokeObjectURL(f.url);f.url=f.path;delete f.path;draw();countdown();return}
 s.failed=true;draw();notice('Не удалось воспроизвести файл')}}
function runClip(tail=false){
 let id=s.id,f=files[id],c=$('clip');if(!c||!f)return;
 let start=tail?f.pause:f.start,end=s.r===2?start+15:tail?f.end:f.pause;
 if(c.readyState<1){
 c.onerror=mediaFail;c.onloadedmetadata=()=>{c.onloadedmetadata=null;if(c===$('clip'))runClip(tail)};return
 }
 if(start>=end||start>=c.duration)return mediaFail();
 if(start>0&&!f.url.startsWith('blob:')&&window.fetch){
 let src=f.url;fetch(src).then(r=>r.blob()).then(blob=>{if(c!==$('clip'))return;f.url=URL.createObjectURL(blob);c.src=f.url;runClip(tail)}).catch(mediaFail);return
 }
 stopClip();speech.pause();bg.pause();
 if(s.r===2){
  if(running){running=false;let clock=document.querySelector('.startClock');if(clock){clock.textContent='▶';clock.setAttribute('aria-label','Запустить таймер')}}
  c.onplaying=()=>{if($('record'))$('record').classList.add('spinning')};
  c.ontimeupdate=()=>{if($('seconds'))$('seconds').textContent=Math.max(0,Math.ceil(15-c.currentTime+start))+' с'};
 }
 try{c.currentTime=start}catch(e){return mediaFail()}
 const halt=()=>{if(c!==$('clip'))return;stopClip();if(s.r===4&&!tail){s.clipPart=1;draw()}};
 c.onended=halt;c.onerror=mediaFail;
 clipTimer=setInterval(()=>{if(!f.bundled&&c.currentTime>=end-.025)halt()},25);play(c,()=>{if(c!==$('clip'))return;stopClip();notice(s.r===2?'Нажмите «Слушать» для запуска':'Нажмите ещё раз или выберите текстовый вариант')})
}
function mediaView(q,has){
 if(s.r===2&&!s.reveal)return has?'<div id="count"></div><audio preload="auto" id="clip" src="'+files[q.id].url+'"></audio><div class="player"><div class="record" id="record"></div><div class="column"><strong id="seconds">15 с</strong>'+row(b('▶ Слушать',()=>runClip()),b('Стоп',stopClip))+'</div></div>':'<p>Запись не подключена. Можно вернуться к выбору темы.</p>'+row(b('К темам',next),b('Следующий раунд',()=>openMenu('skip')));
 if(s.r===4&&has){
 if(s.clipPart&&!s.reveal)return '';
 return '<div id="count"></div><video id="clip" playsinline preload="auto" src="'+files[q.id].url+'"></video>'+row(b(s.reveal?'▶ Продолжить':'▶ Смотреть',()=>runClip(s.reveal)),b('Текстовый вариант',()=>{stopClip();s.failed=true;draw()}))}
 if(s.r!==3)return '';
 if(q.mediaType==='still')return has?'<img class="art" src="'+files[q.id].url+'" onerror="mediaFail()">':'';
 if(q.mediaType==='grid')return '<div class="squares">'+('<i></i>'.repeat(9))+'</div>';
 if(q.mediaType==='map')return '<svg class="art" viewBox="0 0 200 220"><path fill="#174934" d="M7 28L21 24 24 16 36 19 45 10 56 15 62 8 73 8 83 2 89 10 108 12 105 21 111 26 97 31 91 41 96 46 90 55 97 66 111 72 119 92 132 106 149 106 145 112 176 128 186 139 182 143 168 133 158 131 147 148 158 154 159 163 150 165 142 181 132 185 134 176 139 168 134 151 122 137 113 136 103 125 91 121 84 113 71 107 54 89 44 71 48 65 39 53 26 49 15 55 11 51 15 46 5 40 10 35Z M30 131L42 125 48 137 46 160 34 164 31 155Z M80 188L94 184 105 188 130 182 124 197 126 208 115 207 99 199 82 195Z"/></svg>';
 return '<div class="still" style="background-position:'+({v1:'left top',v4:'right top',v6:'left bottom',v7:'right bottom'})[q.id]+'"></div>'
}
document.addEventListener('keydown',e=>{
 if(e.repeat&&e.key==='Enter'){e.preventDefault();return}if(e.key==='Escape'){if(menu)back();else if(s)openMenu('pause');return}
 let a=Array.from(app.querySelectorAll('button:enabled')),t=document.activeElement;
 if(e.key==='Enter'&&!a.includes(t)){e.preventDefault();(app.querySelector('.go:enabled')||a[0]).focus();return}
 let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];if(!d)return;e.preventDefault();
 if(!a.includes(t))return (app.querySelector('.choices button,.board button:enabled,.go:enabled')||a[0]).focus();
 function center(el){let r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
 let [x,y]=center(t),best=Infinity,target;
 for(let u of a){let [X,Y]=center(u),dx=X-x,dy=Y-y,f=dx*d[0]+dy*d[1],side=Math.abs(dx*d[1]+dy*d[0]),cost=f+side*3;if(f>3&&cost<best){best=cost;target=u}}
 if(target)target.focus()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s&&!menu&&s.page!=='end')openMenu('pause')})
function countdown(){
 let label=$('count');if(!label)return;
 let n=3;label.textContent=n;label.className='counter';speech.pause();bg.pause();
 clipTimer=setInterval(()=>{if(label!==$('count'))return stopClip();label.textContent=--n||'';if(!n){label.className='';runClip()}},1000)
}
function preload(){
 if(menu||!s)return;let ids=s.r===2?[]:todo().filter(id=>files[id]).slice(0,2);
 let urls=ids.map(id=>files[id].url);if(s.r<6)urls.push('voice/round'+(s.r+1)+'.mp3');
 if(preloads.map(e=>e.getAttribute('src')).join()===urls.join())return;
 preloads=urls.map((url,i)=>{let el=document.createElement(i<ids.length&&s.r===4?'video':i<ids.length&&s.r===3?'img':'audio');el.preload='auto';el.src=url;return el})
}
// One background request at a time. file:// and older TVs can use the MP3 paths directly.
function warmTracks(){
 if(location.protocol==='file:'||!window.fetch||!window.URL||!URL.createObjectURL)return;
 const queue=sets[2].slice();
 function loadOne(){
  if(!queue.length)return;
  let preferred=s&&s.ids[2].find(id=>queue.includes(id)&&!s.used.includes(id));
  let id=queue.splice(preferred?queue.indexOf(preferred):0,1)[0],f=files[id];
  const onward=()=>setTimeout(loadOne,s&&s.r===2?30:370);
  if(!f.bundled||f.url.startsWith('blob:'))return onward();
  fetch(f.url).then(response=>{
   if(!response.ok)throw Error('audio');
   return response.blob()
  }).then(blob=>{
   if(files[id]===f&&blob.size>0&&blob.type.indexOf('audio/')===0){
    f.path=f.url;f.url=URL.createObjectURL(blob)
   }
  }).then(onward,onward)
 }
 setTimeout(loadOne,600)
}
if(typeof window!=='undefined')window.addEventListener('load',warmTracks);
snow();draw()
function victory(){
 let list=s.winners.map(i=>s.p[i].n).join(' · '),score=s.p[s.winners[0]].score;
 return '<section class="victory"><div class="rays"></div><div class="laurel">'+host()+'</div><div class="titleband">✦　'+(s.winners.length>1?'Победители':'Победитель')+'　✦</div><div class="champ '+(list.length>18?'many':'')+'">'+list+'</div><h3>'+score+' баллов</h3><p>'+wish+'</p>'+row(go('Итоги игры',()=>{stop();s.page='results';snow();draw()}),b('Повторить',congrats,'ghost'))+'</section>'
}
