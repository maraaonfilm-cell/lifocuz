function trialDates(now) {
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(now);
  const [year,month,day] = today.split('-').map(Number);
  const iso = date => date.toISOString().slice(0,10);
  const last = new Date(Date.UTC(year,month+5,1));
  last.setUTCDate(Math.min(day,new Date(Date.UTC(year,month+6,0)).getUTCDate()));
  return {today,first:iso(new Date(Date.UTC(year,month-1,day+1))),last:iso(last)};
}

function startTrial(){
  const byId = id => document.getElementById(id);
  const form = byId('trial-form');
  const {booking,date,slot} = form.elements;
  const fields = byId('trial-fields');
  const wa = byId('trial-wa');
  const dates = trialDates(new Date());
  date.min = dates.first;
  slot.min = dates.today;

  function qualify(){
    const booked = booking.value === 'Booked';
    const outside = date.value && (date.value < dates.first || date.value > dates.last);
    const blocked = Boolean(booked || outside);
    byId('eligibility').textContent = booked ? 'This introductory trial is for couples still choosing their wedding photographer.'
      : outside ? 'The trial is for weddings from tomorrow through the next six months. Please contact us for other dates.'
      : date.value && booking.value ? 'Your date is within the trial window. We’ll check our availability personally.' : '';
    byId('questions').hidden = blocked;
    byId('other').hidden = !blocked;
    if(date.value) slot.max = new Date(Date.parse(date.value)-86400000).toISOString().slice(0,10);
    else slot.removeAttribute('max');
    return !blocked;
  }
  form.addEventListener('input',qualify);
  form.addEventListener('submit',e=>{
    if(!qualify()){e.preventDefault();e.stopImmediatePropagation();}
  });
  wa.addEventListener('click',e=>{
    if(!qualify() || !form.reportValidity()){e.preventDefault();e.stopImmediatePropagation();}
  });
  setupLeadForm({
    formId:'trial-form',statusId:'form-status',whatsappId:'trial-wa',source:'Wedding Photography Trial',
    getSelection(){
      const data = new FormData(form);
      const get = name => String(data.get(name)||'').trim();
      const answers = ['Wedding Photography Trial','Photographer: '+get('booking'),'Trial area: '+get('area'),
        'Wedding budget: '+get('budget'),'Portraits: '+get('subject'),'Preferred trial date: '+(get('slot')||'Flexible'),
        'Time: '+get('time'),'Requests: '+(get('concern')||'None'),'Contact consent: Yes'];
      return {selection:[{name:'Wedding Photography Trial',q:1,sum:2000}],total:2000,message:answers.join('\n')};
    }
  });
  fields.disabled=false;
  qualify();
}
startTrial();
