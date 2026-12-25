/* Shared lead form. Apps Script's existing no-cors transport is deliberately preserved. */
const LEAD_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzPVYV4jAp6tQ6oL7d98nd0UbAfIAzjmWW3FMFMuvT-c8aYkmMuiJjYYwceWnfHaeHEvw/exec';
function setupLeadForm({formId,statusId,whatsappId,source,getSelection=()=>({selection:[],total:0})}){
 const form=document.getElementById(formId),status=document.getElementById(statusId),button=form.querySelector('button[type="submit"]'),wa=document.getElementById(whatsappId);
 let sending=false;
 function details(){
  const data=new FormData(form), selection=getSelection();
  let phone=String(data.get('phone')||'').replace(/[\s()-]/g,'');if(/^\+91\d{10}$/.test(phone))phone=phone.slice(3);else if(/^91\d{10}$/.test(phone))phone=phone.slice(2);
  return {name:String(data.get('name')||'').trim(),phone,date:String(data.get('date')||''),venue:String(data.get('venue')||'').trim(),message:String(data.get('message')||'').trim(),website:String(data.get('website')||''),source,...selection};
 }
 wa.addEventListener('click',()=>{const d=details();const lines=['Hello Lifocuz, I would like to enquire about my wedding.',d.name&&'Name: '+d.name,d.phone&&'Phone: '+d.phone,d.date&&'Date: '+d.date,d.venue&&'Venue: '+d.venue,d.total>0&&'Estimated total: ₹'+d.total.toLocaleString('en-IN'),...d.selection.map(x=>x.name+' × '+x.q),d.message&&'Message: '+d.message].filter(Boolean);wa.href='https://wa.me/917695831470?text='+encodeURIComponent(lines.join('\n'));});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(sending)return;const d=details();
  if(!d.name||!/^\d{10}$/.test(d.phone)){status.textContent='Please enter your name and valid 10-digit mobile number.';return}
  if(!LEAD_ENDPOINT.startsWith('https://script.google.com/macros/s/')){status.textContent='Please send your enquiry via WhatsApp while the website form is being connected.';return}
  sending=true;button.disabled=true;button.textContent='Sending…';status.textContent='Sending your enquiry…';
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch(LEAD_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),signal:controller.signal});
   if(response.type!=='opaque'&&!response.ok)throw new Error('Submission failed');
   if(response.type==='opaque'){status.textContent='Your enquiry request was sent. We cannot confirm receipt automatically; if you need immediate confirmation, please use WhatsApp.';button.textContent='Request sent';if(typeof window!=='undefined'&&window.lifocuzTrack)window.lifocuzTrack('enquiry_request_sent',{source,value:d.total||0});}
   else {const result=await response.json();if(!result.ok)throw new Error('Submission not accepted');status.textContent='Thank you. Lifocuz has received your enquiry.';button.textContent='Enquiry received';if(typeof window!=='undefined'&&window.lifocuzTrack)window.lifocuzTrack('enquiry_confirmed',{source,value:d.total||0});}
  }catch(err){status.textContent='We could not confirm your enquiry. You can try again or send it via WhatsApp.';button.disabled=false;button.textContent='Try again';}
  finally{clearTimeout(timeout);sending=false;}
 });
}
