'use strict';
const $=id=>document.getElementById(id);
const paths={
 page:"M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6",
 tv:'M8 2l4 4 4-4 M5 6h14q3 0 3 3v9q0 3-3 3H5q-3 0-3-3V9q0-3 3-3Z M6 10h9v7H6Z M18 11v.2M18 15v.2',
 menu:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
 play:'M6 3L21 12 6 21Z',pause:'M6 4h4v16H6ZM15 4h4v16h-4Z',
 reset:'M3 11a9 9 0 1 1 2 7 M3 4v7h7',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 prev:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 check:'M4 12l5 5L20 6',close:'M5 5l14 14M5 19L19 5',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${k==='tv'?'#ff8057':k==='play'||k==='pause'?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
const pages=[
 'What am I?','Match the pictures','Usually or prefer?',
 'What’s the problem?','What do Emma and John watch?','What do Emma and John say?',
 'What does Mia usually watch?','What does Mia suggest?',
 'Ask your partner','Share your answers','Choosing a show together'];
const shows=['cartoon','quiz show','the news','football match','animal documentary'],pics=['cartoon','quiz','news','football','lion'],order=[0,3,1,2,4],labels=['a cartoon','a quiz show','the news','a football match','an animal documentary'];
const rows=[['Emma usually watches','cartoons','animal documentaries','the news'],['Emma prefers','quiz shows','football matches','cartoons'],['John usually watches','the news','quiz shows','cartoons'],['John prefers','cartoons','football matches','quiz shows']];
const keys={3:[1],4:[1,0,2,1],6:[0],7:[1,4]},words=['answers','Dad','team','one','Mum'],gaps=[3,2,1,0];
let index=0,states=[],s,audio;
const button=(act,txt,cls='',extra='')=>`<button class="${cls}" data-act="${act}" ${extra}>${txt}</button>`;
const badge=t=>`<span class="badge">${t}</span>`;
const prompt=x=>`<p class="prompt">${x}</p>`;
const fmt=n=>[Math.floor(n/60),Math.floor(n%60)].map(n=>String(n).padStart(2,'0')).join(':');
const picture=n=>`<img src="assets/${pics[n]}.webp" alt="${['Talking pencil','Contestants with buzzers','Presenter at a desk','Two players on a pitch','Lion in grass'][n]}">`;
$('logo').innerHTML=icon('tv');$('menu').innerHTML=icon('menu')+'<span>Lesson menu</span>';
$('full').innerHTML=icon('full');
$('back').innerHTML=icon('prev')+'<span>Back</span>';
function halt(){if(audio){audio.pause();audio.currentTime=0}}
function go(i){
 if(i<0||i>=pages.length)return;
 halt();index=i;audio=i>=3&&i<=5?$('a1'):i===6||i===7?$('a2'):null;
 $('back').disabled=!i;$('next').innerHTML=i===10?'Finish '+icon('check'):'<span>Next</span>'+icon('next');
 $('steps').innerHTML=pages.map((title,n)=>button('go:'+n,'<span></span>',n===i?'now':n<i?'past':'',`title="${title}" aria-label="${n+1}. ${title}"`)).join('');
 render();window.scrollTo(0,0)
}
$('back').onclick=()=>go(index-1);
$('next').onclick=()=>index===10?menu(true):go(index+1);
function menu(end=false){
 if(audio)audio.pause();
 $('drawer').innerHTML=`<div class="spread"><h2>${end?'Lesson complete!':'Lesson menu'}</h2><div class="row">${button('close',icon('close'),'','aria-label="Close"')}</div></div>
 ${end?'<p>Well done, everyone!</p>':pages.map((name,n)=>button('go:'+n,`<span>${n+1}. ${name}</span>`,index===n?'selected':'')).join('')}
 <hr><div class="row">${button('restart','Restart lesson','plain')}${!end?button('clear','Reset activity','plain'):''}</div>`;
 $('drawer').showModal()
}
$('menu').onclick=()=>menu();
function player(){return `<div class="player"><button id="play" data-act="play" aria-label="Play or pause"></button><span id="stamp"></span><input id="seek" type="range" min="0" step=".1" aria-label="Recording position"><button data-act="replay" aria-label="Replay from start">${icon('reset')}</button><button id="transcriptToggle" data-act="transcript" title="Show transcript" aria-label="Show transcript" aria-expanded="false" aria-controls="transcript">${icon('page')}</button></div>`}
function sync(){
 if(!audio||!$('play'))return;
 $('play').innerHTML=icon(audio.paused?'play':'pause');
 const len=audio.duration|| (index<6?49:22);
 $('stamp').textContent=fmt(audio.currentTime)+' / '+fmt(Math.round(len));
 $('seek').max=len;$('seek').value=audio.currentTime;
}
for(const el of [$('a1'),$('a2')])for(const ev of ['loadedmetadata','timeupdate','play','pause','ended'])el.addEventListener(ev,sync);
function color(active,good){return active?(s.checked?(good?'right':'wrong'):'selected'):''}
function actions(){
 return `<div class="actions">${button('check','Check answers','gold')}${button('show',icon('eye')+(s.show?'Hide':'Show')+' answers','plain')}${button('clear',icon('reset'),'plain','aria-label="Reset answers"')}<span class="feedback" role="status">${s.feedback||''}</span></div>`
}
function option(t,n,r=0){
 let correct=index===7?keys[7].includes(n):keys[index][r]===n;
 let active=index===7?s.a.includes(n):s.a[r]===n;
 return button('pick:'+n+':'+r,(index===7?picture(n):badge(String.fromCharCode(65+n)))+t+(s.checked&&active?icon(correct?'check':'close'):''),(index===7?'tile ':'option ')+color(active,correct),'aria-pressed="'+active+'"')
}
function intro(){
 const hints=['I have buttons.','I change channels.','I turn the TV on and off.'];
 return `<div class="hero"><div><h1>${s.stage===3?'A TV remote!':'What am I?'}</h1>
 ${hints.map((x,n)=>`<div class="clue ${s.stage<n?'hiddenClue':''}">${badge(n+1)}${s.stage>=n?x:'Clue '+(n+1)+icon('lock')}</div>`).join('')}
 ${button('advance',s.stage===3?icon('reset')+'Start again':s.stage===2?icon('eye')+'Reveal answer':'Show next clue '+icon('next'),'gold')}</div>
 <img class="art" alt="" src="assets/${s.stage===3?'remote':'tv'}.svg"></div>`
}
function match(){
 return prompt('Choose a word. Then tap its picture.')+`<div class="row">${shows.map((x,n)=>button('word:'+n,badge('ABCDE'[n])+x,'plain '+(s.word===n?'selected':''))).join('')}</div>
 <div class="grid">${[2,4,3,0,1].map((n,i)=>button('match:'+i,badge(i+1)+picture(n)+'<b>'+(s.a[i]!=null?'ABCDE'[s.a[i]]+' · '+shows[s.a[i]]:'_____')+'</b>','tile '+color(s.a[i]!=null,s.a[i]===n))).join('')}</div>`+actions()
}
const dialogue=slot=>[['John, look! There’s a quiz show on TV tonight. Can we watch it?','Oh, Emma! There’s a football match tonight, too.','At seven?',`Yes. Both shows start at seven. And we only have ${slot(0)} TV!`,'But you usually watch cartoons after school.',`I do. I usually watch cartoons, but I prefer football matches. My ${slot(1)} is playing today! What about you?`],[`I usually watch animal documentaries with ${slot(2)}.`,'Do you want to watch one tonight?',`No. I prefer quiz shows. I love guessing the ${slot(3)}!`,'Wait! Look at Sunday. The quiz show and the football match are on again tomorrow.','Great! One show on Saturday and one on Sunday.','OK, but who picks first?']];
const miaMessage="Hi! It’s Mia. See you at your house on Saturday! What shall we watch? I usually watch cartoons after school, but let’s watch something different. How about a quiz show? We can guess the answers together. Or we can watch an animal documentary. I love wild animals! Which do you prefer?";
function toggleTranscript(){
 const control=$('transcriptToggle'), box=$('transcript');
 const opening=box.hidden;
 if(opening){
  const first=audio===$('a1');
  const body=first?dialogue(i=>words[gaps[i]]).flat().map((line,i)=>`<p><b>${i%2?'John':'Emma'}</b><span>${line}</span></p>`).join(''):`<div class="message">${miaMessage}</div>`;
  box.innerHTML=`<h1>${first?'Emma and John':'Mia’s message'}</h1><div class="panel script">${body}</div>`;
 }
 box.hidden=!opening;
 $('activity').hidden=opening;
 control.setAttribute('aria-expanded',String(opening));
 control.title=opening?'Hide transcript':'Show transcript';
 control.setAttribute('aria-label',control.title);
 control.innerHTML=icon(opening?'close':'page');
}
function gapView(){
 const slot=i=>`<span class="gap">${s.show?words[gaps[i]]:'('+ (i+1)+') _____'}</span>`;
 const turns=dialogue(slot);
 return prompt('Turn to page 2. Listen and fill in the gaps. One word is extra.')+`<div class="bank">${words.map(w=>'<strong class="plain">'+w+'</strong>').join('')}</div>`+
 (s.part?`<div class="script panel">${turns[s.part-1].map((x,n)=>'<p><b>'+(n%2?'John':'Emma')+'</b><span>'+x+'</span></p>').join('')}</div>`:'<div class="panel quote">1. ______ &nbsp; 2. ______ &nbsp; 3. ______ &nbsp; 4. ______</div>')+
 `<div class="actions">${['Word bank','Lines 1–6','Lines 7–12'].map((t,n)=>button('part:'+n,t,s.part===n?'dark':'plain')).join('')}${s.part?button('reveal',s.show?'Hide answers':'Show answers','gold'):''}</div>`
}
function render(){
 s=states[index]??={a:index===1?[2]:[],stage:0,part:0};
 const name=pages[index];
 let html=`<h1>${name}</h1>`;
 switch(index){
 case 0:html=intro();break;
 case 1:html+=match();break;
 case 2:html+=prompt(s.stage===0?'What do I usually watch?':s.stage===1?'What do I like better?':'Meet Emma and her brother John.')+`<div class="panel quote">I usually watch ${button('habit:0','the news',s.stage>=1?'right':'')}, but I prefer ${button('habit:1','cartoons',s.stage>=2?'right':'')} to the news.</div><div class="actions">${s.feedback||'Tap the answer in the sentence.'}${button('clear',icon('reset'),'plain','aria-label="Try again"')}</div>`;break;
 case 3:html+=prompt('Listen to Emma and John. Tick one answer.')+'<div class="stack">'+['They can’t find the remote control.','They want different shows at the same time.','Their TV doesn’t work.'].map((t,n)=>option(t,n)).join('')+'</div>'+actions();break;
 case 4:html+=prompt('Listen again. Circle A, B or C. Then check with a partner.')+'<div class="questions">'+rows.map(([t,...opts],r)=>`<div class="panel"><b>${r+1}. ${t} _____.</b><div class="row">${opts.map((x,n)=>option(x,n,r)).join('')}</div></div>`).join('')+'</div>'+actions();break;
 case 5:html+=gapView();break;
 case 6:html+=prompt('Mia is coming over on Saturday. Listen to her message.')+'<div class="panel"><h2>What does she usually watch after school?</h2><p class="prompt">Circle one answer.</p><div class="row">'+['cartoons','quiz shows','football matches'].map((x,n)=>option(x,n)).join('')+'</div></div>'+actions();break;
 case 7:html+=prompt('Listen again. Tick two shows for Saturday.')+'<div class="grid">'+order.map(n=>option(labels[n],n)).join('')+'</div>'+actions();break;
 case 8:case 9:html+=prompt(index===8?'Take turns. Write your partner’s name and choice.':'Tell the class what your partner prefers.')+'<div class="panel quote">'+(index===8?'Which show do you prefer?<br><strong>I prefer …</strong>':'My partner prefers …')+'</div><div class="bank">'+order.map(n=>button('choice:'+n,labels[n],s.choice===n?'selected':'')).join('')+'</div><div class="row">Did Mia suggest that show for Saturday? '+button('yes','Yes','plain')+button('no','No','plain')+'<strong role="status">'+(s.feedback||'')+'</strong></div>';break;
 case 10:{
  const question=s.stage===0?'Is it fair if one person always chooses what to watch?':'How can we choose a TV show together?';
  const cue=['','Talk about your ideas with a partner.','Share your ideas with the class.'][s.stage];
  const action=['Next question','Share with the class','Start again'][s.stage];
  html=`<div class="hero closure"><div aria-live="polite"><h1>${question}</h1>
   ${cue?prompt(cue):''}
   ${button('advance',action+' '+icon(s.stage===2?'reset':'next'),'gold')}</div>
   <img class="art" src="assets/remote.svg" alt="TV remote control"></div>`;
  break;
 }
 }
 $('screen').dataset.page=index;
 $('screen').className=index===5&&s.part?'reading':'';
 $('screen').innerHTML=audio?player()+'<div id="activity">'+html+'</div><section id="transcript" hidden></section>':html;
 if(audio){sync();$('seek').oninput=e=>audio.currentTime=+e.target.value}
}
function edit(){
 if(s.show)s.a=s.saved.slice();
 s.show=false;s.checked=false;s.feedback=''
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-act]');if(!target)return;
 const [act,x,y]=target.dataset.act.split(':'),n=+x;
 if($('drawer').open)$('drawer').close();
 switch(act){
 case 'go':go(n);return;
 case 'close':return;
 case 'restart':if(confirm('Start the lesson again and clear all answers?')){states=[];go(0)}return;
 case 'clear':delete states[index];break;
 case 'advance':s.stage=(s.stage+1)%(index===0?4:3);s.show=false;break;
 case 'transcript':toggleTranscript();return;
 case 'play':case 'replay':
 if(act==='replay')audio.currentTime=0;
 if(act==='play'&&!audio.paused)audio.pause();else audio.play().catch(()=>{if(audio?.error)alert('Audio unavailable. Check the MP3 files in the assets folder.')});return;
 case 'habit':if(s.stage===n){s.stage++;s.feedback=s.stage===1?'Usually → the news':'Usually → the news · Prefer → cartoons'}else if(s.stage<2)s.feedback='Try again.';break;
 case 'word':edit();s.word=s.word===n?null:n;break;
 case 'match':edit();if(n===0){s.feedback='1 is the example.';break}
 if(s.word==null){s.a[n]=null;s.feedback='Choose a word first.'}else{s.a[n]=s.word;s.word=null}break;
 case 'pick':edit();if(index!==7)s.a[+y]=n;
 else if(s.a.includes(n))s.a=s.a.filter(v=>v!==n);
 else if(s.a.length<2)s.a.push(n);else s.feedback='Untick one show first.';break;
 case 'check':case 'show':{
 const answers=index===1?[2,4,3,0,1]:keys[index];s.word=null;
 if(s.show&&act==='check')break;
 if(act==='show'){if(s.show){edit();break}
 s.saved=s.a.slice();s.a=answers.slice();s.show=true}
 s.checked=true;
 let count=answers.filter((v,j)=>index===7?s.a.includes(v):s.a[j]===v).length;
 s.feedback=s.show?'':count===answers.length?'All correct!':count+' / '+answers.length+' correct';break}
 case 'part':s.part=n;s.show=false;break;
 case 'reveal':s.show=!s.show;break;
 case 'choice':s.choice=n;s.feedback='';break;
 case 'yes':case 'no':s.feedback=s.choice==null?'Pick a show first.':(keys[7].includes(s.choice)===(act==='yes')?'Correct!':'Try again.');break
 }
 render()
});
document.addEventListener('keydown',e=>{
 if($('drawer').open||e.target.tagName==='INPUT'||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight')go(index+1);
 if(e.key==='ArrowLeft')go(index-1);
 if(e.key.toLowerCase()==='m')menu();
 if(e.key===' '&&audio&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}
});
go(0);
