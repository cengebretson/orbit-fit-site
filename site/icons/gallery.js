const url=new URL('../catalog/v1/catalog.json',document.baseURI);
const search=document.querySelector('input'),group=document.querySelector('select');
const status=document.querySelector('[role=status]'),list=document.querySelector('ul');
try {
  const response=await fetch(url);
  if(!response.ok) throw Error(response.status);
  const {icons}=await response.json();
  function draw(){
    const query=search.value.trim().toLowerCase(),number=query.match(/^#?(\d+)$/);
    const matches=icons.filter(icon=>(!group.value || group.value===icon.group) &&
      (number?Number(number[1])===icon.number:icon.name.toLowerCase().includes(query)));
    list.replaceChildren(...matches.map(icon=>{
      const li=document.createElement('li'),link=document.createElement('a');
      const img=new Image(),badge=document.createElement('small');
      link.href=new URL(icon.image,url);img.src=new URL(icon.thumbnail,url);
      img.loading='lazy';img.alt='';img.style.translate=icon.offset.x+'% '+icon.offset.y+'%';
      badge.textContent='#'+icon.number;
      link.append(badge,img,document.createTextNode(icon.name));li.append(link);return li;
    }));
    status.textContent=matches.length?matches.length+' of '+icons.length+' icons':'No matching icons';
  }
  search.addEventListener('input',draw);group.addEventListener('change',draw);draw();
} catch {
  status.textContent='The icon library could not load. Reload to try again.';
}
