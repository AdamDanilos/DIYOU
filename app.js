const el=id=>document.getElementById(id), idea=el('idea'), note=el('note'), form=el('form')
let index=0,files=[],answers=[],brief='',recognition
function button(parent,label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;el(parent).append(b);return b}
function animateIn(node){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)node.animate([{opacity:.4},{opacity:1}],{duration:420})}
el('menu').onclick=()=>el('menu').setAttribute('aria-expanded',el('nav').classList.toggle('open'))
el('nav').onclick=()=>{el('nav').classList.remove('open');el('menu').setAttribute('aria-expanded','false')}
function startIdea(s){if(answers.length===3)edit();if(answers.length){idea.value=answers.join('\n')+'\n'+idea.value;answers=[];render()}idea.value+=s;idea.focus({preventScroll:true});el('studio').scrollIntoView()}
function photos(){el('photos').replaceChildren();files.forEach((f,i)=>{let b=button('photos',f.name+' ×',()=>{files.splice(i,1);photos()});b.setAttribute('aria-label','Usuń '+f.name);if(f.type.startsWith('image/')){let img=new Image();img.src=URL.createObjectURL(f);img.onload=()=>URL.revokeObjectURL(img.src);b.prepend(img)}})}
el('files').onchange=e=>{files.push(...e.target.files);e.target.value='';photos()}
el('mic').onclick=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;const fallback=()=>note.textContent='Użyj mikrofonu na klawiaturze telefonu.';if(!R)return fallback();if(recognition){recognition.stop();return}try{recognition=new R();recognition.lang='pl-PL';recognition.onresult=e=>idea.value+=' '+e.results[0][0].transcript;recognition.onerror=fallback;recognition.onend=()=>{recognition=null;if(note.textContent==='Słucham…')note.textContent=''};recognition.start();note.textContent='Słucham…'}catch{recognition=null;fallback()}}
const questions=['Co chcesz stworzyć?','Jakie masz miejsce do dyspozycji? Podaj przybliżone wymiary.','Jakie materiały, wykończenie i budżet mam uwzględnić?']
const options=[['Biurko we wnęce','Stolik z podnoszonym blatem','Regał pod schodami','Ławka ze schowkiem'],['Do ustalenia po pomiarze'],['Dąb i czarna stal','Jasna sklejka','Potrzebuję porady']]
function line(s,c=''){let d=document.createElement('div');d.textContent=s;d.className=c;el('chat').append(d)}
function render(){let n=answers.length;el('chat').replaceChildren();el('suggest').replaceChildren();form.hidden=n===3;el('done').hidden=n!==3;note.textContent=''
if(n===3){brief='DIYOU · Zapytanie o wycenę\n\n'+answers.map((a,i)=>['Pomysł','Wymiary','Materiały i budżet'][i]+' — '+a).join('\n\n')+'\n\nZałączniki — '+(files.map(f=>f.name).join(', ')||'brak');line(brief);note.textContent='Szkic jest gotowy. Wybierz odbiorcę przez „Udostępnij”. Pobrany opis zawiera tylko nazwy załączników.';return}
answers.forEach((a,i)=>{line(a,'user');line(questions[i+1])})
idea.placeholder=n?'Wpisz odpowiedź…':'Opisz swój pomysł lub problem do rozwiązania…'
options[n].forEach(s=>button('suggest',s,()=>{idea.value+=(idea.value?' ':'')+s;idea.focus()}));if(n)button('suggest','Wstecz',edit)}
function edit(){idea.value=answers.pop()||'';render();idea.focus()}
function resetAll(){files=[];answers=[];idea.value='';photos();render()}
form.onsubmit=e=>{e.preventDefault();let s=idea.value.trim();if(!s&&(!files.length||answers.length)){note.textContent='Wpisz odpowiedź lub wybierz podpowiedź.';return}answers.push(s||'Projekt według załącznika');idea.value='';render();if(form.hidden)idea.blur();el('studio').scrollIntoView({block:'end'})}
idea.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();form.requestSubmit()}}
function downloadBrief(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([brief],{type:'text/plain;charset=utf-8'}));a.download='DIYOU-zapytanie.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function shareBrief(){try{let data={title:'DIYOU',text:brief};if(files.length)data.files=files;if(navigator.share&&(!navigator.canShare||navigator.canShare(data)))return await navigator.share(data);await navigator.clipboard.writeText(brief);note.textContent='Skopiowano opis. Wklej go w wiadomości i dołącz pliki osobno.'}catch(e){if(e.name!=='AbortError')note.textContent='Pobierz opis i dołącz pliki osobno w wiadomości.'}}
render()
