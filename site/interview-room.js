(() => {
  const setup = document.querySelector('#interview-setup');
  if (!setup) return;
  const items = JSON.parse(document.querySelector('#interview-data').textContent);
  const round = document.querySelector('#interview-round');
  const summary = document.querySelector('#interview-summary');
  const notice = document.querySelector('#interview-notice');
  const review = document.querySelector('#interview-review');
  const answer = document.querySelector('#interview-answer');
  const clock = document.querySelector('#interview-clock');
  const next = document.querySelector('#interview-next');
  const rubric = document.querySelector('#interview-rubric');
  let questions=[], results=[], index=0, deadline=0, timer;
  function jump(target){ target.focus(); }
  function remaining(){
    const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));
    clock.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    if(!seconds){clearInterval(timer);notice.textContent='Time is up. Finish scoring your current answer when ready.';}
  }
  function show(){
    const q=questions[index];
    document.querySelector('#interview-count').textContent='Question '+(index+1)+' of '+questions.length+' · '+q.level+' · '+q.topic;
    document.querySelector('#interview-question').textContent=q.question;
    document.querySelector('#interview-question').focus();
    answer.value='';
    review.hidden=true;
    next.hidden=true;
    document.querySelector('#interview-reveal').hidden=false;
    answer.readOnly=false;
  }
  setup.addEventListener('submit',event=>{
    event.preventDefault();
    const options=new FormData(setup);
    const topic=options.get('topic');
    const level=options.get('level');
    const mode=options.get('round');
    const picked=items.filter(q=>(!topic||q.topic===topic)&&(!level||q.level===level)&&(mode!=='coding'||q.problem));
    if(!picked.length){notice.textContent='No questions match those choices. Try all difficulty levels or a broader topic.';return;}
    questions=picked.slice(0,mode==='complete'?6:4);
    index=0;results=[];notice.textContent='';
    summary.hidden=true;setup.hidden=true;round.hidden=false;
    deadline=Date.now()+Number(options.get('minutes'))*60_000;
    clearInterval(timer);remaining();timer=setInterval(remaining,500);show();
  });
  document.querySelector('#interview-reveal').addEventListener('click',()=>{
    const q=questions[index];
    if(!answer.value.trim()){
      notice.textContent='Write a short answer or say what you would try first before revealing the rubric.';
      answer.focus();return;
    }
    notice.textContent='';
    document.querySelector('#interview-model').textContent=q.answer;
    document.querySelector('#interview-followup').textContent=q.followup;
    rubric.replaceChildren(...q.criteria.map((label,i)=>{
      const wrapper=document.createElement('label'), control=document.createElement('input');
      control.type='checkbox';control.value=String(i);wrapper.append(control,' '+label);return wrapper;
    }));
    const link=document.querySelector('#interview-coding-link');
    link.hidden=!q.problem;
    if(q.problem)link.href='/practice/'+q.problem+'/';
    review.hidden=false;next.hidden=false;answer.readOnly=true;
    document.querySelector('#interview-reveal').hidden=true;
    next.textContent=index===questions.length-1?'See results':'Next question';
    jump(document.querySelector('#interview-review-heading'));
  });
  next.addEventListener('click',()=>{
    const q=questions[index];
    const marked=[...rubric.querySelectorAll('input')].map(input=>input.checked);
    results.push({q,marked});
    index++;
    if(index<questions.length){show();return;}
    clearInterval(timer);
    round.hidden=true;summary.hidden=false;
    const score=results.reduce((sum,r)=>sum+r.marked.filter(Boolean).length,0);
    const max=results.reduce((sum,r)=>sum+r.marked.length,0);
    document.querySelector('#interview-score').textContent='You marked '+score+' of '+max+' rubric points.';
    document.querySelector('#interview-revision').replaceChildren(...results.map(({q,marked})=>{
      const li=document.createElement('li'), a=document.createElement('a'), ref=document.createElement('a');
      a.href='/topics/'+q.lesson+'/';a.textContent=q.topic+' lesson';
      ref.href=q.reference;ref.textContent='official reference';
      const missing=q.criteria.filter((_,i)=>!marked[i]);
      li.append(q.question+' '+(missing.length?'Review: '+missing.join('; ')+'. ':'All rubric points marked. '),a,' · ',ref);
      return li;
    }));
    jump(document.querySelector('#interview-summary-heading'));
  });
  document.querySelector('#interview-restart').addEventListener('click',()=>{
    clearInterval(timer);notice.textContent='';summary.hidden=true;round.hidden=true;setup.hidden=false;
    setup.querySelector('select').focus();
  });
})();
