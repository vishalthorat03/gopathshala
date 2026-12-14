const search=document.querySelector('#search');
if(search){
 const level=document.querySelector('#level'), groups=document.querySelectorAll('.group');
 function filter(){
  const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean); let count=0;
  for(const group of groups){
   let matches=0;
   for(const item of group.querySelectorAll('[data-level]')){
    const text=(item.textContent+' '+group.id).toLowerCase();
    item.hidden=Boolean(level.value&&item.dataset.level!==level.value)||!terms.every(term=>text.includes(term));
    if(!item.hidden) matches++;
   }
   group.hidden=matches===0;count+=matches;
  }
  document.querySelector('#status').textContent=count?count+' questions':'No matching questions. Try another search or level.';
 }
 search.addEventListener('input',filter);level.addEventListener('change',filter);filter();
}
const copy=document.querySelector('#copy');
if(copy){copy.addEventListener('click',async()=>{
 const code=document.querySelector('#code'), status=document.querySelector('#copy-status');
 try{await navigator.clipboard.writeText(code.textContent);status.textContent='Code copied.';}
 catch{const range=document.createRange();range.selectNodeContents(code);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Code selected. Press Ctrl+C or Command+C to copy.';}
});}