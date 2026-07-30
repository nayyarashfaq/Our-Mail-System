


document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);
  // By default, load the inbox
  load_mailbox('inbox');
});







function compose_email() {
  console.log('clicked compose');


  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
  
 document.querySelector('#btn-compose').onclick = ()=>{
const sender =document.querySelector('#compose-sender').value;
const reciever = document.querySelector('#compose-recipients').value;
const subject = document.querySelector('#compose-subject').value;
const body = document.querySelector('#compose-body').value;
if( subject != "" && body !="")
{
fetch('/emails',{
method:'POST',
body:JSON.stringify({
  'sender':sender,
  'recipients':reciever,
  'subject':subject,
  'body':body
})
}).then(response => response.json()).then(data =>{
    if(data.error)
    {
alert(data.error);
    }else 
    {
load_mailbox('sent');
  }
    
  }).catch(error =>{
    alert(error);  
  });
  return false;
  
}else 
{
  compose_email(); 
  return false;
}
  }
}

function load_mailbox(mailbox) {
  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';

  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;
  
  if(mailbox==='inbox')
  {
    inbox_load('inbox');
  }
  else if (mailbox ==='archive')
  {
inbox_load('archive');
  }else 
  {
    sent_load();
  }

}

function inbox_load(menu)
{
  fetch("/emails/"+menu).then(response => response.json()).then(allEmails =>{

const container = document.querySelector('#emails-view');
allEmails.forEach(element => {

if((!element.archived && menu==='inbox')||(element.archived && menu==='archive'))
{
  const Fst = `<span><span class="style1 style2">${element.sender}</span> <span class="style2">${element.subject}</span></span>`;
  const Snd = `<span class = "style4 style2">${element.timestamp}</span>`;
  const Trd = document.createElement('div');
  Trd.classList.add('style3');
  Trd.innerHTML=Fst + Snd;

  Trd.addEventListener('click',()=>{
    fetch('/emails/'+element.id,{
      method:'PUT',
       headers:{
        "Content-Type":"application/json"
    },
      body:JSON.stringify({
        read :true,
      })
    }).then(response=>{
      if(!response.ok)
      {
        load_mailbox('inbox');
      }
    });  
    OpenField(element,container,menu,element.recipients);
  });
  
  if(element.read)
  {
Trd.classList.add('cursor','bgW');
  }else 
  {
    Trd.classList.add('cursor','bgG');

  }
  container.appendChild(Trd);

}
  
});

  }).catch(error =>{alert(error)});
}


function OpenField(element,containingbody,menu,reciever)
{
  // write you next code here ;
  containingbody.innerHTML='';
  const content =`<h6><strong>From:</strong> ${element.sender}</h6><h6><strong>To:</strong> ${reciever}</h6><h6><strong>Subject:</strong> ${element.subject}</h6><h6><strong>Timestamp:</strong> ${element.timestamp}</h6>`;
  const fstdiv = document.createElement('div');
  fstdiv.innerHTML=content;
let buttons = `<div  class="style6"><button id='reply' class="style5">Reply</button>`;
if(menu==='sent')
{
  buttons+=`</div>`;
}else{
 buttons+= `${menu ==='inbox'?`<button id='archive' class="style5">Archive</button>`:
    `<button id='unarchive' class="style5">Unarchive</button>`
  }</div>`;
}
const snddiv = document.createElement('div');
  snddiv.innerHTML=buttons;
  const trddiv =document.createElement('hr');
  const bodycontent = `<p>${element.body}</p>`;
  const frddiv = document.createElement('div');
  frddiv.innerHTML=bodycontent;
  containingbody.appendChild(fstdiv);
  containingbody.appendChild(snddiv);
  containingbody.appendChild(trddiv);
  containingbody.appendChild(frddiv);
  const archivebtn =document.querySelector('#archive');
  if(archivebtn) 
  {
    archivebtn.onclick=()=>{
    fetch('/emails/'+element.id,{
      method:'PUT',
       headers:{
        "Content-Type":"application/json"
    },
      body:JSON.stringify({
        archived :true,
      })
    }).then(response=>{
      if(response.ok)
      {
        load_mailbox('inbox');
      }
    }).catch(error =>{
 alert("hello world");
    });  
  }
  }
  
  const unarchivebtn =document.querySelector('#unarchive');
  if(unarchivebtn) 
  {
    unarchivebtn.onclick=()=>{
    fetch('/emails/'+element.id,{
      method:'PUT',
       headers:{
        "Content-Type":"application/json"
    },
      body:JSON.stringify({
        archived :false,
      })
    }).then(response=>{
      if(response.ok)
      {
        load_mailbox('inbox');
      }
    }).catch(error =>{
 alert("hello world");
    });  
  }
  }


  const replybtn = document.querySelector('#reply');
  if(replybtn)
  {replybtn.onclick=()=>{
 if(menu==='sent')
    {
compose_email2(element.sender,reciever,element.timestamp,element.subject)
    }else{
compose_email2(reciever,element.sender,element.timestamp,element.subject)

    }
  }
   
  }
}

function sent_load()
{
fetch('/emails/sent').then(response=>response.json()).then(allEmails=>{
  const container = document.querySelector('#emails-view');

  allEmails.forEach(element=>{
console.log(element.recipients);
element.recipients.forEach(singleuser=>{

   const Fst = `<span><span class="style1 style2">${singleuser}</span> <span class="style2">${element.subject}</span></span>`;
  const Snd = `<span class = "style4 style2">${element.timestamp}</span>`;
  const Trd = document.createElement('div');
  Trd.classList.add('style3','cursor');
  Trd.innerHTML=Fst + Snd;
  Trd.addEventListener('click',()=>{
OpenField(element,container,'sent',singleuser);
  });
  container.appendChild(Trd);
   
})
  })
}).catch
}

function compose_email2(sender,receiver,timestamp,subject)
{

if (subject.slice(0,3)==='Re:')subject=subject.slice(3).trim();
  

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = receiver;
  document.querySelector('#compose-subject').value = `Re: ${subject}`;
  document.querySelector('#compose-body').value = `"On ${timestamp} ${sender} wrote:"`;
  
 document.querySelector('#btn-compose').onclick = ()=>{
const sender =document.querySelector('#compose-sender').value;
const reciever = document.querySelector('#compose-recipients').value;
const subject = document.querySelector('#compose-subject').value;
const body = document.querySelector('#compose-body').value;
if( subject != "" && body !="")
{
fetch('/emails',{
method:'POST',
body:JSON.stringify({
  'sender':sender,
  'recipients':reciever,
  'subject':subject,
  'body':body
})
}).then(response => response.json()).then(data =>{
    if(data.error)
    {
alert(data.error);
    }else 
    {
alert(data.message);
load_mailbox('sent');
  }
    
  }).catch(error =>{
    alert(error);  
  });
  return false;
  
}else 
{
  compose_email(); 
  return false;
}
  }
}