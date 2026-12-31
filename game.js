'use strict';
const names='Лена Вадим Вова Катя Лёша Нина'.split(' '),R=bank.rounds,Q={},$=id=>document.getElementById(id),app=$('app');
const sets=R.map(r=>(r.questions||[].concat(...r.categories.map(c=>c.questions))).map(q=>{Q[q.id]=q;return q.id}));
[...bank.bonus.riddleReserves,R[6].tiebreak].forEach(q=>Q[q.id]=q);
const key=typeof location!=='undefined'&&location.pathname.endsWith('final.html')?'ny2027-demo':'ny2027-six',read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){notice('Сохранение недоступно. Не закрывайте игру.')}};
let cfg=read(key+'p')||{players:names.slice(0,6),short:false,music:3,voice:9,fx:6,muted:false,win:false},saved=read(key),s=null,menu='',files={},running=false,unlocked=false;

sets[2].forEach(id=>{files[id]={url:'audio/'+id+'.mp3',start:0,bundled:true}});

cfg.players=names;
sets[4].forEach(id=>files[id]={url:'clips/'+id+'a.mp4',tail:'clips/'+id+'b.mp4'});
for(let id of ['v2','v5'])files[id]={url:'visual/'+id+'.jpg'};
const clickSound=new Audio('tick.mp3');
function tools(){return b('☰　Меню',()=>openMenu('pause'),'menuBtn')}
const bg=new Audio('bg.mp3'),speech=new Audio(),fx=new Audio();bg.loop=true;
function play(a,fail){try{let p=a.play();if(p)p.catch(()=>{if(fail)fail()})}catch(e){if(fail)fail()}}
function music(){bg.volume=cfg.music*.037*(speech.paused?1:.2);if(!unlocked||cfg.muted||!cfg.music||menu||s&&(['cue','countin'].includes(s.page)||$('clip')||s.page==='q'&&s.r===2&&!s.reveal))bg.pause();else if(bg.paused)play(bg)}
function notice(t){let n=document.createElement('aside');n.textContent=t;document.body.appendChild(n);setTimeout(()=>n.remove(),3500)}
function full(){try{let d=document,e=d.documentElement,p=d.fullscreenElement||d.webkitFullscreenElement?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(p)p.catch(wide)}catch(e){wide()}}
function wide(){notice('Полный экран недоступен. Игра займёт окно браузера.')}
let actions=[];
function b(label,fn,cls='',disabled=false,title=''){let id=actions.push(fn)-1;return '<button data-i="'+id+'" class="'+cls+'" '+(disabled?'disabled ':'')+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+label+'</button>'}
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',go=(t,f,d)=>b(t,f,'go',d),icon=(title,path,f)=>b('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>',f,'icon',false,title);
function home(){let p=cfg.players,amount=sets[2].filter(id=>files[id]).length;return '<nav>'+tools()+'</nav><h1 aria-label="Семейный эфир: 2027">Семейный эфир<b>2027</b></h1>'+portraits(names.map((n,i)=>i))+'<div class="row mode">'+['Полная <span>· '+(65+amount)+'</span>','Короткая <span>· '+(36+Math.min(8,amount))+'</span>'].map((t,i)=>b(t,()=>{cfg.short=!!i;write(key+'p',cfg);draw()},cfg.short===!!i?'on':'')).join('')+'</div>'+row(saved?go('Продолжить',resume):'',b(saved?'Новая игра':'Начать игру',()=>saved?openMenu('new'):start(),saved?'':'go',!p.length))}
function draw(){stopClip();actions=[];app.className=menu||s?'play'+(!menu&&['end','wish'].includes(s.page)?' finale':''):'home';if(!menu&&s&&s.r===4&&!s.failed&&(s.page==='tail'||s.page==='q'&&!s.clipPart))app.className+=' cinema';app.innerHTML=garland+(menu?dialog():s?screen():home());if(s){saved=s;write(key,s);preload();if(!menu&&['cue','countin'].includes(s.page))cue()}music();if($('clock'))updateClock();if($('clip')){$('clip').onerror=mediaFail;if(!position&&(s.r===4||!s.heard))runClip()}}
app.onclick=e=>{let t=e.target.closest('button');if(!t||t.disabled)return;unlocked=true;let i=+t.dataset.i;actions[i]();music();if(!t.isConnected&&e.detail===0){let a=Array.from(app.querySelectorAll('button:enabled'));let match=a.find(u=>u.textContent===t.textContent&&u.className===t.className);let target=match||app.querySelector('.choices button:enabled,.board button:enabled,footer .pick,.go:enabled,.yes,.pad button')||a[0];if(target)target.focus()}}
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

function resume(){s=saved;menu='';running=!!s.clock&&s.left>0;tickAt=Date.now();draw();announce()}
const round=()=>R[s.r],todo=()=>s.ids[s.r].filter(id=>!s.used.includes(id)),who=()=>s.p[s.turn],qnow=()=>Q[s.alt||s.id],worth=()=>qnow().points*(s.id===s.secret?2:1);
function stop(){position=0;resumeVoice=false;running=false;speech.pause();speech.onended=speech.onerror=null;fx.pause();stopClip()}

let resumeVoice=false,position=0;
function openMenu(m){
 if(!menu){if(s&&s.page==='cue')speech.onended=speech.onerror=null;resumeVoice=!speech.paused;let c=$('clip');position=c&&!c.paused?c.currentTime:0;speech.pause();fx.pause()}
 menu=m;draw()
}
function back(){
 menu='';tickAt=Date.now();draw();
 if(s&&['cue','countin'].includes(s.page)){resumeVoice=false;return}if(position&&$('clip'))runClip(position);
 position=0;if(resumeVoice)play(speech);resumeVoice=false;music()
}
function sayTurn(){if(!s.open&&s.r!==2)speak('turn'+s.turn)}
function announce(){if(s.page==='intro'){s.elapsed=0;speak('intro')}if(s.page==='rules')speak('round'+s.r);if(s.page==='board')sayTurn();if(s.page==='end'){snow(true);congrats()}if(s.page==='wish')speak('wish')}
function rules(i){stop();menu='';if(i===2&&!s.ids[2].some(id=>files[id]))i++;if(i>6)return finish();s.r=i;s.open=false;s.turn=i%6;s.undo=null;s.clock=false;s.page='rules';s.id=null;s.alt=null;s.reveal=false;draw();sound(i===6?5:1);if(i!==2||todo().some(id=>files[id]))speak('round'+i)}
function begin(){stop();if(s.r===2&&!todo().some(id=>files[id]))return rules(3);if(s.r===6){s.page='rank';draw()}else next()}

function next(){
 stop();s.clock=false;let a=todo();if(!a.length){s.page='done';draw();speak('next');return}
 s.open=s.r<6&&a.length<=s.ids[s.r].length%6;
 if(s.open){s.page='ready';draw();if(![2,4].includes(s.r))speak('open');return}
 proceed()
}
function proceed(){
 if(round().categories){s.page='board';draw();sayTurn()}else ask(todo()[0])
}
function startClock(){running=s.clock=true;tickAt=Date.now()}
function ask(id,alt=null){
 stop();Object.assign(s,{id,alt,page:id===s.secret&&!alt?'secret':'q',left:40,total:40,reveal:false,chosen:null,person:s.open?-1:s.turn,clipPart:0,failed:false,heard:false,started:false,clock:false});
 if([2,4].includes(s.r)){s.page='cue';draw();return}if(s.page==='q')startClock();
 draw();sound(s.page==='secret'?4:0);if(s.page==='secret')speak('hard');else if(!round().categories&&s.r<6)sayTurn()
}
function award(factor,choice=null){
 if(s.page!=='q'||s.r===6||factor&&s.person<0)return;
 stop();let amount=worth()*factor,person=s.person;
 s.undo=JSON.stringify({...s,undo:null});s.clock=false;s.chosen=choice;s.gain=amount;
 if(person>=0)s.p[person].score+=amount;
 s.used.push(s.id);if(s.alt)s.res.push(s.alt);
 s.log.push(amount);s.page=choice==null?'earned':'marked';
 if(!s.open)s.turn=(s.turn+1)%6;
 draw();if(amount){celebrate(amount,person);sound(2);speak('good')}
}
function undo(){if(!s.undo)return;stop();s=JSON.parse(s.undo);menu='';snow();running=s.clock&&s.left>0;tickAt=Date.now();draw()}
function ranking(){return s.p.map((p,i)=>i).sort((i,j)=>s.p[j].score-s.p[i].score)}

function portraits(ids){return '<div class="portraits">'+ids.map((i,j)=>'<div style="--j:'+j+'">'+face(i)+names[i]+'</div>').join('')+'</div>'}
function table(){
 let ids=ranking(),place=1;
 if(s.page==='results')ids.sort((a,b)=>Number(s.winners.includes(b))-Number(s.winners.includes(a)));
 return '<div class="stand">'+ids.map((i,j)=>{if(j&&(s.p[i].score!==s.p[ids[j-1]].score||s.page==='results'&&s.winners.includes(ids[j-1])&&!s.winners.includes(i)))place=j+1;
 return '<div style="--j:'+j+'" class="'+(place===1?'first':'')+'"><b>'+place+'</b>'+face(i)+names[i]+'<strong>'+s.p[i].score+'</strong></div>'}).join('')+'</div>'
}
function leaders(){return ranking().filter(i=>s.p[i].score===s.p[ranking()[0]].score)}
function settle(){
 if(s.page!=='grade')return;
 s.undo=JSON.stringify({...s,undo:null});s.p.forEach((p,i)=>p.score=Math.max(0,p.score+(s.correct[i]?1:-1)*s.bets[i]));s.log.push('Ставки учтены');s.tied=leaders();

 s.page='settled';draw();sound(5)
}
function tie(){s.number='';s.guesses=[];s.page='tie';s.id='tie1';s.reveal=false;s.left=s.total=40;startClock();draw()}
function finish(w=leaders()){stop();menu='';s.clock=false;s.page='end';s.winners=w;snow(true);draw();sound(6);congrats()}

function congrats(){let list=s.winners;if(list.length===1)return speak('win'+list[0]);speak('name'+list[0],list.slice(1).map(i=>'name'+i).concat('group'))}
function resolveTie(){let d=s.guesses.map(n=>Math.abs(n-Number(Q.tie1.answer)));finish(s.tied.filter((i,j)=>d[j]===Math.min(...d)))}
function nextBet(){
 while(s.bets.length<s.p.length&&!s.p[s.bets.length].score)s.bets.push(0);
 if(s.bets.length===s.p.length)return ask('f1');
 s.page='bet';s.number='';draw()
}

function bet(){
 let i=s.bets.length,max=s.p[i].score,n=Number(s.number),choices=[0,50,100,200,300,500,1000,1500,2000,Math.floor(max/100)*50,max];
 function put(v){s.number=Math.max(0,Math.min(max,v));draw()}
 return face(i)+'<h2>'+names[i]+', твоя ставка</h2><h3>На счету '+max+'</h3>'+row(...choices.sort((a,b)=>a-b).filter((v,j,a)=>v<=max&&a.indexOf(v)===j).map(v=>b(v,()=>put(v),v===n?'on':'')))+row(b('−50',()=>put(n-50),'ghost',!n),'<h2>'+n+'</h2>',b('+50',()=>put(n+50),'ghost',n===max))+row(go('Подтвердить',()=>{s.bets.push(n);nextBet()}),s.p.slice(0,i).some(x=>x.score)?b('Назад',()=>{while(s.bets.length){s.number=s.bets.pop();if(s.p[s.bets.length].score)break}draw()},'ghost'):'')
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
 return '<h3>'+(s.open?'Играют все':who().n+', выбирай тему и стоимость')+'</h3><div class="board">'+round().categories.map(c=>'<div>'+c.name+'</div>'+c.questions.map(q=>{let ok=s.ids[s.r].includes(q.id)&&(s.r!==2||!!files[q.id]),used=s.used.includes(q.id);return b(!ok?'·':used?'❄':q.points,()=>ask(q.id),'',!ok||used)}).join('')).join('')+'</div>'
}
function scores(){
 let choose=s.open&&s.page==='q'&&!s.reveal&&(s.r!==2||s.heard||s.failed);
 return (choose&&s.person<0?'<h3>Кто первый? Выберите портрет</h3>':'')+'<footer>'+s.p.map((p,i)=>{let cls=(s.page==='board'?s.open?-1:s.turn:s.person)===i?'current':'';
 return choose?b(face(i)+p.n,()=>{s.person=i;draw()},'pick '+cls):'<div class="'+cls+'">'+face(i)+p.n+'</div>'}).join('')+'</footer>'
}
function timer(){
 return '<div class="clock" id="clock">'+b(running?'Ⅱ':'▶',()=>{if(!s.left||s.r===2&&!s.started&&!s.heard&&!s.failed)return;running=s.clock=!running;tickAt=Date.now();updateClock()},'startClock',false,'Пауза или пуск')+'<span id="time">'+(s.left||'Время вышло!')+'</span><div class="track"><i id="bar" style="width:'+100*s.left/s.total+'%"></i></div>'+b('+10 с',()=>{if(!s.left)startClock();s.left+=10;s.total=Math.max(s.total,s.left);updateClock()},'more')+'</div>'
}
function updateClock(){
 if(!$('clock'))return;
 $('clock').className='clock '+(s.left===0?'expired':s.left<=5?'danger':s.left<=10?'warn':'');
 $('clock').querySelector('button').textContent=running?'Ⅱ':'▶';
 $('time').textContent=s.left||'Время вышло!';$('bar').style.width=100*s.left/s.total+'%';write(key,s)
}
function reveal(){stop();s.clock=false;s.reveal=true;draw()}
function answer(q){return '<div class="answer">'+q.answer+'</div><p>'+[q.trackTitle,q.artist,q.sourceTitle,q.answerExplain].filter(Boolean).join(' · ')+'</p>'}
function ticket(content,tag,cls=''){
 return '<div class="ticket '+cls+'"><div class="ribbon">'+tag+'</div>'+content+'</div>'
}

function question(){
 let q=qnow(),end=s.r===6,media=files[q.id]&&!s.failed,marked=s.page==='marked',song=s.r===2&&!q.id.startsWith('m5-'),wait=s.person<0&&!end;
 if(s.r===4&&media&&(!s.clipPart||s.page==='tail'))return film();
 let prompt=(!media&&q.fallbackQuestion)||({c5:'Кого и как сейчас позовёт героиня?',c6:'Что сейчас потребует царь?'})[q.id]||q.question;
 let tag=end?q.category:(s.id===s.secret?'×2 · ':'')+worth()+' баллов';
 let skip=b('Пропустить',()=>award(0),'ghost');
 if(s.reveal){
 let card=ticket(answer(q),'Правильный ответ','solution');
 if(end)return card+go('Проверить ставки',()=>{s.page='grade';draw()});
 return card+(song?row(go('Оба · +'+worth(),()=>award(1)),b('Песня или исполнитель · +'+worth()/2,()=>award(.5)),b('Ничего · 0',()=>award(0),'ghost')):row(b('✓　Верно',()=>award(1),'yes'),b('×　Неверно',()=>award(0),'go')))
 }
 let h=ticket('<div class="question">'+prompt+'</div>',tag,q.options||q.asset?'short':''),art=mediaView(q,media);
 if(s.r===3&&art)return '<div class="clue">'+b(art,()=>openMenu('zoom'),'zoom',false,'Увеличить изображение')+'<div class="column">'+h+timer()+go('Показать ответ',reveal,wait)+skip+'</div></div>';
 h+=art;if(s.r===2&&!s.heard&&!s.failed)return h+'<div id="musicClock" hidden>'+timer()+'</div>'+skip;
 if(q.options){
 h+='<div class="choices">'+q.options.map((v,j)=>{let ok=v===q.answer;
 return b('<em>'+(marked&&ok?'✓':marked&&j===s.chosen?'×':'АБВГ'[j])+'</em>'+v,()=>award(ok?1:0,j),marked?(ok?'right':j===s.chosen?'wrong':'dim'):'',marked||wait)}).join('')+'</div>';
 if(marked)return h+row('<h3>'+names[s.person]+' <span id="gain">+'+s.gain+'</span></h3>',s.r===4?go('Показать ответ',()=>{stop();s.page=media?'tail':'quote';draw()}):go('Дальше',next),b('Отменить',undo,'ghost'));
 return h+timer()+skip
 }
 if(end)h+='<p>Запишите ответы, не показывая друг другу.</p>';
 return h+timer()+row(go('Показать ответ',reveal,wait),end?'':skip)
}
function celebrate(amount,person){
 let num=$('gain');
 if(!num)return;
 let t0=performance.now();
 function frame(t){if(!num.isConnected)return;let x=Math.min(1,(t-t0)/1200),v=Math.round(amount*(1-Math.pow(1-x,3)));num.textContent='+'+v;if(x<1)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 for(let i=0;i<42;i++){
 let a=i*2.4,r=18+Math.random()*42,e=document.createElement('span');e.className='burst';e.textContent=['❄','✦','❅'][i%3];e.style.cssText='--x:'+Math.cos(a)*r+'vmin;--y:'+Math.sin(a)*r+'vmin;animation-delay:'+Math.random()*.22+'s;font-size:'+(2+Math.random()*4)+'vmin';app.appendChild(e);setTimeout(()=>e.remove(),2200)
 }
}
const wish='С Новым годом, дорогие мои! Пусть дома всегда будет тепло, а за этим столом почаще собираются все, кого вы любите!';
const rulesText=R.map(r=>r.speech);
rulesText[1]='А теперь открываем большое игровое поле. Выбирайте тему и стоимость. Чем выше стоимость, тем каверзнее вопрос! За верный ответ получаете баллы. Ошиблись? Просто переходим к следующему вопросу!';
rulesText[4]='Проверим, насколько хорошо вы помните любимые фильмы и мультфильмы. Выберите один из четырёх вариантов. А потом узнаем, что было дальше!';
intro=intro.replace('За правильный ответ вы получаете баллы, а если не знаете ответа — возможность переходит к другому игроку.','На каждый вопрос — одна попытка. За верный ответ получаете баллы. Ошиблись? Ничего страшного, идём дальше!');
rulesText[2]='За песню и исполнителя — все баллы, за одно из двух — половина. В теме «Из какого фильма песня?» назовите фильм.';
rulesText[5]=rulesText[5].replace('десять','сорок');
rulesText[6]=rulesText[6].replace('запишите','выберите');
function screen(){
 let h='',r=s.r,p=s.page;
 switch(p){
 case 'intro':h='<div class="column intro">'+host()+'<h3>Дед Мороз в эфире</h3><p class="speech" id="words">'+caption()+'</p>'+b('Пропустить заставку',()=>rules(0))+'</div>';break;

 case 'rules':h=host()+'<h2>'+round().title+'</h2><div class="panel"><p>'+rulesText[r]+'</p></div>'+go('Начать раунд',begin);break;
 case 'ready':h=host()+'<h2>Играют все!</h2><p>Кто первым поднимет руку, тот и отвечает.</p>'+go('Все готовы',proceed);break;
 case 'cue':h='<div class="turncard">'+(s.open?host():face(s.person))+'<h2>'+(s.open?'Играют все!':names[s.person]+', твой ход!')+'</h2></div>';break;
 case 'countin':h='<div class="countin"><div class="vinyl"><b>3</b><b>2</b><b>1</b></div></div>';break;
 case 'marked':case 'tail':
 case 'q':h=question();break;
 case 'board':h=board();break;
 case 'secret':h=host()+'<h2>Секретный вопрос ×2</h2><h3>'+worth()+' баллов</h3>'+go('Открыть вопрос',()=>{s.page='q';startClock();draw()});break;
 case 'earned':h=ticket(s.gain?'<div id="gain">+'+s.gain+'</div>':'<div class="answer">'+(s.reveal?'Ничего страшного!':'Идём дальше!')+'</div>',s.gain?s.p[s.person].n+' · Верно!':s.reveal?'Без штрафа':'Пропуск','solution')+row(go('Дальше',next),b('Отменить',undo,'ghost'));break;

 case 'quote':h=ticket(answer(qnow()),s.gain?'Верно! +'+s.gain:'Без штрафа','solution')+row(go('Дальше',next),b('Отменить',undo,'ghost'));break;
 case 'done':h='<h2>Раунд завершён!</h2>'+portraits(ranking().sort((a,b)=>a-b))+ticket('<div class="answer">'+s.log.slice(-s.ids[r].length).filter(Boolean).length+' из '+s.ids[r].length+'</div>','Зачтено ответов','short')+go('Следующий раунд',()=>rules(r+1));break;
 case 'rank':h='<h2>Перед суперигрой</h2>'+table()+'<h3>'+Q.f1.category+'</h3>'+(s.p.some(p=>!p.score)?'<p>При нулевом счёте ставка равна нулю.</p>':'')+go(s.p.some(p=>p.score)?'Сделать ставки':'Открыть вопрос',nextBet);break;

 case 'bet':h=bet();break;
 case 'grade':case 'settled':{
 let checking=p==='grade';
 h=checking?ticket('<div class="answer">'+Q.f1.answer+'</div>','Отметьте верные ответы','short'):'<h2>Как сыграли ставки</h2>';
 h+='<div class="bets">'+s.p.map((x,i)=>{
 let ok=s.correct[i],v=s.bets[i],t=face(i)+x.n+'<strong>'+(checking?(ok?'✓ Верно':'—'):(ok?'Верно':'Мимо')+(v?(ok?' +':' −')+v:' · 0'))+'</strong>';
 return checking?b(t,()=>{s.correct[i]=!ok;draw()},ok?'right':''):'<div style="--j:'+i+'" class="'+(ok?'right':'wrong')+'">'+t+'</div>'}).join('')+'</div>';
 h+=checking?go('Раскрыть ставки',settle):row(go('Объявить победу',()=>finish()),s.tied.length>1?b('Сыграть тай-брейк',tie):'',b('Исправить',undo,'ghost'));break}
 case 'tie':h='<h3>Ничья · '+s.tied.map(i=>s.p[i].n).join(', ')+'</h3><p class="question">'+Q.tie1.question+'</p>'+timer()+go('Ввести ответы',()=>{s.clock=running=false;s.page='guess';draw()});break;
 case 'guess':h='<p>'+Q.tie1.question+'</p>'+keypad(true);break;
 case 'checkTie':h=s.reveal?answer(Q.tie1)+s.guesses.map((n,i)=>s.p[s.tied[i]].n+' · '+n).join('　')+go('Показать итоги',resolveTie):go('Показать ответ',reveal);break;

 case 'end':case 'wish':return victory();
 case 'results':h='<h2>Итоги эфира</h2>'+table()+go('Новогоднее пожелание',()=>{stop();s.page='wish';draw();speak('wish')});break;
 }
 if(app.className.includes('cinema'))return '<section class="film">'+h+'</section>';
 let corner=['intro','cue','countin','rules','secret','ready'].includes(p)?'':'<div class="corner '+(['marked','earned','quote'].includes(p)?s.gain?'happy':'kind':p==='q'&&s.reveal?'nod':'')+'">'+host()+'</div>';
 return '<header><div class="branding">'+corner+'<h3>'+(p==='intro'?'Семейный эфир · 2027':(r+1)+' / 7　'+round().title)+'</h3></div>'+tools()+'</header><section class="page-'+p+'">'+h+'</section>'+(r!==6&&['q','marked','earned','board','quote'].includes(p)&&!(r===4&&p==='q'&&!s.clipPart&&!s.failed)?scores():'')
}
function victory(){
 let family=s.page==='wish',multi=s.winners.length>1;
 return '<nav>'+tools()+'</nav><section class="victory"><div class="rays"></div>'+host()+(family?'<h2>С Новым годом!</h2><p>'+wish+'</p>'+row(go('На главную',()=>openMenu('reset')),b('Ещё раз',()=>speak('wish'))):'<h3>✦　'+(multi?'Победители':'Победитель')+'　✦</h3>'+portraits(s.winners)+'<h2>'+(multi?'Вы — главные знатоки года!':'Главный знаток года!')+'</h2><h3>'+s.p[s.winners[0]].score+' баллов</h3>'+row(go('Итоги эфира',()=>{stop();snow();s.page='results';draw()}),b('Ещё раз',congrats)))+'</section>'
}
function dialog(){
 let m=menu,h='',title='',cancel=b('Назад',back);
 if(m==='zoom')return b(mediaView(qnow(),files[s.id]&&!s.failed),back,'magnified',false,'Уменьшить');
 if(m==='pause'){
 title=s?'Пауза':'Меню';cancel=go(s?'Продолжить':'Закрыть',back);
 h='<div class="levels">'+['music','voice','fx'].map((k,i)=>{function change(d){cfg[k]=Math.max(0,Math.min(10,cfg[k]+d));if(!i)cfg.muted=false;write(key+'p',cfg);speech.volume=cfg.voice/10;draw()}
 return row(['Музыка','Дед Мороз','Эффекты'][i],b('−',()=>change(-1)),'<b>'+cfg[k]*10+'%</b>',b('+',()=>change(1)))}).join('')+'</div>'+row(b(cfg.muted?'Включить музыку':'Выключить музыку',()=>{cfg.muted=!cfg.muted;write(key+'p',cfg);draw()}),b('Полный экран',full));
 if(s&&!['end','wish','results'].includes(s.page)){
 h+=row(s.undo?b('Отменить баллы',undo,'ghost'):'',s.r<6&&s.page!=='intro'&&s.page!=='done'?b('Пропустить раунд',()=>openMenu('skip'),'ghost'):'',b('Завершить',()=>openMenu('finish'),'ghost'));
 if(s.page==='q'&&s.r===1&&!s.reveal&&!s.alt&&s.id.startsWith('b4-')&&bank.bonus.riddleReserves.some(q=>!s.res.includes(q.id)))h+=b('Заменить загадку',()=>openMenu('reserve'))
 }
 }
 else if(m==='reserve'){title='Заменить загадку?';h=row(...bank.bonus.riddleReserves.filter(q=>!s.res.includes(q.id)).map(q=>b(q.points+' баллов',()=>{menu='';ask(s.id,q.id)})))}
 else {title={new:'Заменить сохранённую игру?',reset:'Вернуться на главную и сбросить счёт?',skip:'Пропустить остаток раунда?',finish:'Завершить игру с текущим счётом?'}[m];h=go('Да',()=>{menu='';if(m==='new')start();else if(m==='skip')rules(s.r+1);else if(m==='finish')finish();else{saved=s=null;write(key,null);snow();draw()}})}
 return '<section><h2>'+title+'</h2>'+h+cancel+'</section>'
}
let voiceId='',tickAt=0,clipTimer,preloads=[];
function sound(i){if(!unlocked)return;fx.src='fx'+i+'.mp3';fx.volume=cfg.fx*.065;play(fx)}
function speak(id,queue=[]){
 speech.pause();voiceId=id;speech.src='voice/'+id+'.mp3?v=six';speech.volume=cfg.voice/10;
 speech.onended=()=>{if(queue.length)speak(queue[0],queue.slice(1));else music()};

 speech.onerror=speech.onended;if(cfg.voice&&unlocked)play(speech,music);music()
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

 if(!s.left){running=s.clock=false;stopClip();if(s.r===2&&!s.heard){s.heard=true;draw()}sound(3);speak('time')}
 else if(!$('clip')||$('clip').paused){clickSound.volume=cfg.fx*.055;clickSound.currentTime=0;play(clickSound)}
 updateClock()}
},50)
function stopClip(){clearTimeout(clipTimer);let c=$('clip');if(c){c.onloadedmetadata=null;c.onerror=null;c.onended=null;c.onplaying=null;c.ontimeupdate=null;c.pause();if($('record'))$('record').classList.remove('spinning')}}

function mediaFail(){
 if(!s||menu||s.failed)return;
 stopClip();s.failed=true;
 if(s.page==='tail')s.page='quote';
 else if(s.r===4||s.r===2){s.clipPart=1;startClock()}
 draw()
}
function film(){
 let tail=s.page==='tail';
 return '<video id="clip" playsinline preload="auto" src="'+files[s.id][tail?'tail':'url']+'"></video>'+row(tools(),b('▶ Смотреть',()=>runClip(),'replay'),b(tail?'К цитате':'К вопросу',afterFilm,'ghost'))
}
function afterFilm(){
 stopClip();if(s.page==='tail')s.page='quote';else{s.clipPart=1;startClock()}draw()
}
function runClip(pos=0){
 let c=$('clip');if(!c)return;
 stopClip();speech.pause();bg.pause();fx.pause();if(s.r===4)c.onplaying=()=>app.classList.add('showing');
 if(s.r===2){
 c.onplaying=()=>{if($('musicClock'))$('musicClock').hidden=false;if(!s.heard&&!s.started){s.started=true;startClock();updateClock()}if($('record'))$('record').classList.add('spinning')};
 c.ontimeupdate=()=>{if($('seconds'))$('seconds').textContent=Math.max(0,Math.ceil(15-c.currentTime))+' с'};
 }
 c.onended=s.r===4?afterFilm:()=>{stopClip();if(!s.heard){s.heard=true;if(!s.started)startClock();draw()}};
 c.onerror=mediaFail;
 try{c.currentTime=pos}catch(e){}
 play(c,()=>{if(c===$('clip')){app.classList.remove('showing');if(c.error)mediaFail();else notice('Нажмите ▶ для запуска')}})
}
function mediaView(q,has){
 if(s.r===2&&!s.reveal)return has?'<audio preload="auto" id="clip" src="'+files[q.id].url+'"></audio><div class="player"><div class="record" id="record"></div><div class="column"><strong id="seconds">'+(s.heard?'Повтор':'15 с')+'</strong>'+row(b('▶ Слушать',()=>runClip()),b('Стоп',()=>{stopClip();if(!s.heard){s.heard=true;if(!s.started)startClock();draw()}}))+'</div></div>':'<p>Запись недоступна. Пропустите вопрос.</p>';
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
 if(!a.includes(t))return (app.querySelector('.choices button:enabled,.board button:enabled,footer .pick,.go:enabled')||a[0]).focus();
 function center(el){let r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
 let [x,y]=center(t),best=Infinity,target;
 for(let u of a){let [X,Y]=center(u),dx=X-x,dy=Y-y,f=dx*d[0]+dy*d[1],side=Math.abs(dx*d[1]+dy*d[0]),cost=f+side*3;if(f>3&&cost<best){best=cost;target=u}}
 if(target)target.focus()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s&&!menu&&s.page!=='end')openMenu('pause')})

function cue(){
 let card=s.page,roundId=s.id;
 bg.pause();fx.pause();
 function advance(){
  if(menu||!s||s.page!==card||s.id!==roundId)return;
  speech.onended=speech.onerror=null;speech.pause();
  s.page=card==='cue'&&s.r===2?'countin':'q';draw()
 }
 if(card==='countin'){clipTimer=setTimeout(advance,3000);return}
 if(!cfg.voice){clipTimer=setTimeout(advance,1250);return}
 let id=s.open?'open':'turn'+s.person;
 voiceId=id;speech.src='voice/'+id+'.mp3?v=six';speech.volume=cfg.voice/10;
 speech.onended=advance;speech.onerror=()=>{clipTimer=setTimeout(advance,900)};
 play(speech,speech.onerror);
 clipTimer=setTimeout(advance,8000)
}
function preload(){
 if(menu||!s)return;let ids=s.r===2?[]:todo().filter(id=>files[id]).slice(0,2);
 let urls=ids.map(id=>files[id].url);if(s.r===4&&files[s.id]){urls.push(files[s.id].tail);ids.push(s.id)}if(s.r<6)urls.push('voice/round'+(s.r+1)+'.mp3');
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
