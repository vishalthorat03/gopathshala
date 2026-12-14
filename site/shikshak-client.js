(() => {
  const search=document.querySelector('#study-search');
  if(search){
    const results=[...document.querySelectorAll('[data-search-result]')];
    const kind=document.querySelector('#study-kind');
    const entries=results.map(node=>[node,node.textContent.toLowerCase(),node.querySelector('p').textContent]);
    const status=document.querySelector('#search-count');
    function filter(){
      const words=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let count=0;
      for(const [node,content,type] of entries){
        node.hidden=Boolean(kind?.value&&type!==kind.value)||!words.every(word=>content.includes(word));
        if(!node.hidden)count++;
      }
      status.textContent=count+' '+(count===1?'result':'results');
    }
    search.addEventListener('input',filter);kind?.addEventListener('change',filter);filter();
  }
  const copy=document.querySelector('[data-copy]');
  if(copy)copy.addEventListener('click',async()=>{
    const status=document.querySelector('#copy-feedback');
    try{await navigator.clipboard.writeText(document.querySelector('#study-code').textContent);status.textContent='Example copied.';}
    catch{status.textContent='Select and copy the example from the code block.';}
  });
  const quiz=document.querySelector('[data-quiz]');
  if(quiz)quiz.addEventListener('submit',event=>{
    event.preventDefault();
    quiz.querySelector('[role=status]').textContent=new FormData(quiz).get('choice')==='right'?'Correct. Explain the reason in your own words.':'Try again. Review the trade-offs above.';
  });
  const form=document.querySelector('#tutor-form');
  if(!form)return;
  const field=document.querySelector('#tutor-question');
  const state=document.querySelector('#tutor-status');
  const chat=document.querySelector('#tutor-chat');
  const ask=document.querySelector('#ask-tutor');
  const stop=document.querySelector('#stop-tutor');
  const topic=new URLSearchParams(location.search).get('topic')?.slice(0,120)||'';
  let history=[],active;
  if(topic)field.placeholder='Ask a question about '+topic.replaceAll('-',' ');
  function block(role,text,sources=[]){
    const card=document.createElement('article');
    const h=document.createElement('h2');
    h.textContent=role;
    card.append(h);
    for(const [index,part] of text.split(/\x60\x60\x60(?:[\w+-]*\n)?/).entries()){
      if(!part.trim())continue;
      const el=document.createElement(index%2?'pre':'p');
      el.textContent=part.trim();
      card.append(el);
    }
    if(sources.length){
      const list=document.createElement('ul');
      for(const source of sources){
        const url=new URL(source.url,location.origin);
        if(!['https:'].includes(url.protocol))continue;
        const li=document.createElement('li'),link=document.createElement('a');
        link.href=url.href;link.textContent=source.title;li.append(link);list.append(li);
      }
      card.append(list);
    }
    chat.append(card);
  }
  function renderBusy(busy){ask.disabled=busy;stop.disabled=!busy;}
  stop.addEventListener('click',()=>active?.abort());
  document.querySelector('#clear-tutor').addEventListener('click',()=>{
    active?.abort();active=null;history=[];field.value='';chat.replaceChildren();state.textContent='Conversation cleared.';renderBusy(false);
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const question=field.value.trim();
    if(!question||active)return;
    const job=new AbortController();
    active=job;
    renderBusy(true);
    state.textContent='Working on your question…';
    const timeout=setTimeout(()=>job.abort(),75000);
    try{
      const response=await fetch('/api/shikshak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,mode:document.querySelector('#tutor-mode').value,topic,history}),signal:job.signal});
      const result=await response.json();
      if(!response.ok)throw Error(result.error||'The tutor is unavailable.');
      if(active!==job)return;
      block('You',question);
      block('GoShikshak',result.answer,result.sources);
      history=[...history,{role:'user',content:question.slice(0,800)},{role:'assistant',content:result.answer.slice(0,800)}].slice(-4);
      if(field.value.trim()===question)field.value='';
      state.textContent='Answer ready.';
    }catch(error){if(active===job)state.textContent=error.name==='AbortError'?'Stopped waiting. Ask again when you are ready.':error.message;}
    finally{clearTimeout(timeout);if(active===job){active=null;renderBusy(false);}}
  });
})();

