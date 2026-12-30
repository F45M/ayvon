'use strict'
const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const storageKey = 'ayvon.booking.v1'
const tz = 'Asia/Tashkent'
const calendar = new Intl.DateTimeFormat('en-US', {timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'})
function dateKey(date){
  const {year,month,day}=Object.fromEntries(calendar.formatToParts(date).map(({type,value})=>[type,value]))
  return [year,month,day].join('-')
}
const today = () => dateKey(new Date())
const dateOptions = () => {
  const base = Date.now()
  return Array.from({length:15},(_,i)=>dateKey(new Date(base + i*86400000)))
}
const times = Array.from({length:11}, (_,i)=>(17+Math.floor(i/2))+(i%2?':30':':00'))
const slotTime = (date,time) => Date.parse(date+'T'+time+':00+05:00')
function available({date,branch,guests},time) {
  if (!date || !times.includes(time) || slotTime(date,time)<=Date.now()) return false
  // Sample occupancy for the two dining rooms.
  const busy = branch===0 ? ['18:00','19:30','21:30'] : ['17:30','19:00','20:00']
  if (time==='20:00' && branch===0) return true
  const additional = times[(Number(date.slice(-2))+branch*3)%times.length]
  return !busy.includes(time) && time!==additional && !(guests>4 && ['18:30','21:00'].includes(time))
}
let saved
try { saved=JSON.parse(localStorage.getItem(storageKey)) } catch {}
const state = {lang:0,cart:{},guests:2,booking:null,draft:null,...saved}
const contact = {name:'',phone:''}
const save = () => { try {localStorage.setItem(storageKey,JSON.stringify(state))} catch {} }
const views=createViews(catalogue,state)
const {t,local,money,book,icon,nav,portions,control}=views
let slug=document.body.dataset.page
// Some browsers ship without Uzbek month and weekday names.
const months='yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr'.split(' ')
const weekdays=['yak','du','se','chor','pay','ju','sha']
function dateText(day,short=false){
  const date=new Date(slotTime(day,'12:00'))
  if(state.lang) return new Intl.DateTimeFormat('ru-RU',{
    timeZone:tz,day:'numeric',month:'long',weekday:short?undefined:'short'
  }).format(date)
  const prefix=short?'':weekdays[date.getUTCDay()]+', '
  return prefix+date.getUTCDate()+'-'+months[date.getUTCMonth()]
}
const sum = cart => Object.entries(cart).reduce((s,[id,n])=>s+dishes[id].price*n,0)
const count = cart => Object.values(cart).reduce((s,n)=>s+n,0)
const table = () => t('Dasturxonim','Мой стол')
let panel='',opener,errors={},conflict='',slideIndex=0
function page(){
  const v=views.render(slug,slideIndex)
  document.documentElement.lang=t('uz-Latn','ru')
  document.title=v.title
  $('meta[name=description]').content=v.description
  $('header .wrap').innerHTML=v.header
  $('main').innerHTML=v.main
  $('footer .wrap').innerHTML=v.footer
  applyTheme(document.documentElement.dataset.theme)
  bar()
  reveal()
}
function bar(){
  const n=count(state.cart)
  $('aside').innerHTML=n?`<button data-action="cart" aria-haspopup="dialog">${icon('dish')}<span class="cart-label">${table()} (${n})</span><span class="cart-total">${money(sum(state.cart))}</span>${icon('next')}</button>`:''
  document.body.classList.toggle('has-cart',!!n)
}
function totals(cart,guests){
  const total=sum(cart)
  return `<div class="totals"><div class="line"><b>${t('Jami','Итого')}</b><b>${money(total)}</b></div>
    <div class="line"><span>${t('Har bir mehmon uchun','На человека')}</span><span>≈ ${money(Math.round(total/guests))}</span></div></div>`
}
function cartView(){
  if(!count(state.cart)) return `<p>${t('Hali taom tanlamadingiz.','Вы ещё не выбрали блюда.')}</p><a href="menu.html" class="btn wide">${t('Menyuni ko‘rish','Смотреть меню')}</a>`
  return Object.entries(state.cart).map(([id,n])=>`<div class="item">
    <div><strong>${local(dishes[id].name)}</strong><button class="remove" data-remove="${id}">${t('Olib tashlash','Удалить')}</button></div>
    ${portions(id,n)}<b>${money(dishes[id].price*n)}</b></div>`).join('')+
    `<div class="line guests">${t('Mehmonlar','Гости')}${portions('guests',state.guests,true)}</div>${totals(state.cart,state.guests)}
    <button data-action="plan" class="btn wide">${state.booking?t('Bandni o‘zgartirish','Изменить бронь'):book()}${icon('next')}</button>`
}

const bookingNote = () => t('Ma’lumotlar faqat shu brauzerda saqlanadi. Ular restoranga yuborilmaydi.','Бронь сохраняется только в браузере. Ресторан её не получает.')
const notices = {
  time:['Bo‘sh vaqtni tanlang.','Выберите свободное время.'],
  name:['Ismingizni kiriting.','Введите имя.'],
  phone:['+998 dan keyin 9 ta raqam kiriting.','Введите +998 и ещё 9 цифр.']
}
function recheck(){
  const d=state.draft
  if(!dateOptions().includes(d.date)) d.date=today()
  if(d.time && !available(d,d.time)){
    conflict=d.time
    d.time=''
  }
  if(conflict && !d.time && available(d,conflict)){
    d.time=conflict
    conflict=''
  }
  if(!count(state.cart)) d.attach=false
  save()
}
function startBooking(branch,fromCart=false,edit=false){
  const existing=state.booking
  if(existing && !edit && !fromCart && branch==null) return openPanel('receipt')
  if(!state.draft || edit || fromCart && existing){
    const {date=today(),branch=0,time='',guests=state.guests,cart={}}=existing??{}
    state.draft={date,branch,time,guests,attach:!!count(cart)}
  }
  const d=state.draft
  if(branch!=null) d.branch=branch
  if(fromCart) d.guests=state.guests
  conflict=''
  errors={}
  recheck()
  openPanel('form')
}
function suggestions(d){
  const nearest=times.filter(time=>available(d,time))
    .sort((a,b)=>Math.abs(times.indexOf(a)-times.indexOf(conflict))-Math.abs(times.indexOf(b)-times.indexOf(conflict))).slice(0,2)
  if(!nearest.length) return `<p role="alert" class="warn">${t('Bo‘sh vaqt qolmadi. Boshqa kunni tanlang.','Свободного времени нет. Выберите другой день.')}</p>`
  if(!conflict) return ''
  return `<div class="warn" role="alert">${conflict} ${t('band. Yaqin vaqtlar','недоступно. Ближайшее время')} ${nearest.map(s=>`<button data-time="${s}">${s}</button>`).join(' ')}</div>`
}
const dateLabel=(day,i)=>(i===0?t('Bugun, ','Сегодня, '):i===1?t('Ertaga, ','Завтра, '):'')+dateText(day,i<2)
let calendarDay=''
function calendarView(){
  const days=dateOptions()
  const month=calendarDay.slice(0,7)
  const [year,m]=month.split('-').map(Number)
  const first=(new Date(Date.UTC(year,m-1,1)).getUTCDay()+6)%7
  const length=new Date(Date.UTC(year,m,0)).getUTCDate()
  const title=t(months[m-1],'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь'.split(' ')[m-1])
  const labels=t('Du Se Chor Pay Ju Sha Yak','Пн Вт Ср Чт Пт Сб Вс').split(' ')
  const dayButtons=Array.from({length},(_,i)=>{
    const day=month+'-'+String(i+1).padStart(2,'0')
    const current=day===days[0]?'aria-current="date"':''
    return `<button type="button" data-date="${day}" aria-label="${dateText(day)}, ${year}" ${current}
      ${i===0?`style="grid-column:${first+1}"`:''} aria-pressed="${day===state.draft.date}"
      tabindex="${day===calendarDay?0:-1}" ${days.includes(day)?'':'disabled'}>${i+1}</button>`
  }).join('')
  return `<div class="month-head">
    <button type="button" data-month="-1" aria-label="${t('Oldingi oy','Предыдущий месяц')}" ${days[0].startsWith(month)?'disabled':''}>${icon('back')}</button>
    <strong aria-live="polite">${title[0].toUpperCase()+title.slice(1)} ${year}</strong>
    <button type="button" data-month="1" aria-label="${t('Keyingi oy','Следующий месяц')}" ${days.at(-1).startsWith(month)?'disabled':''}>${icon('next')}</button>
  </div>
  <div class="month-grid">${labels.map(s=>`<span aria-hidden="true">${s}</span>`).join('')}${dayButtons}</div>
  <div class="quick-days"><button type="button" data-date="${days[0]}">${t('Bugun','Сегодня')}</button>
    <button type="button" data-date="${days[1]}">${t('Ertaga','Завтра')}</button></div>`
}
function showCalendar(day){
  calendarDay=day
  const picker=$('#calendar')
  picker.innerHTML=calendarView()
  picker.hidden=false
  $('#day').setAttribute('aria-expanded','true')
  focusAgain('.month-grid [tabindex="0"]')
  picker.scrollIntoView({block:'nearest',behavior:'instant'})
}
function hideCalendar(){
  calendarDay=''
  $('#calendar').hidden=true
  $('#day').setAttribute('aria-expanded','false')
  $('#day').focus()
}
dialog.addEventListener('cancel',e=>{
  if(!calendarDay) return
  e.preventDefault()
  hideCalendar()
})
dialog.addEventListener('keydown',e=>{
  if(!e.target.matches('.month-grid button')) return
  const days=dateOptions()
  const index=days.indexOf(e.target.dataset.date)
  const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-index,End:days.length-1-index}[e.key]
  if(offset==null) return
  e.preventDefault()
  if(days[index+offset]) showCalendar(days[index+offset])
})
function formView(){
  const d=state.draft
  const fieldError=key=>errors[key]?`<small class="warn" role="alert">${local(notices[key])}</small>`:''
  const dateName=t('Sana','Дата')
  return `<form novalidate autocomplete="off">
    <div class="choices">${branches.map((b,i)=>`<button type="button" data-place="${i}" aria-pressed="${i===d.branch}">
      <img src="assets/${b.photo}-sm.webp" alt=""><span><strong>${b.name}</strong><small>${local(b.district)}<br>${b.hours}</small></span></button>`).join('')}</div>
    <div class="when"><div><label id="day-label" for="day">${dateName}</label>
      <button type="button" id="day" aria-labelledby="day-label day-value" aria-expanded="${!!calendarDay}" aria-controls="calendar">
        <span id="day-value">${dateLabel(d.date,dateOptions().indexOf(d.date))}</span>${icon('calendar')}
      </button></div>
      <div>${t('Mehmonlar','Гости')}${portions('guests',d.guests,true)}</div></div>
    <div id="calendar" role="group" aria-label="${dateName}" ${calendarDay?'':'hidden'}>${calendarDay?calendarView():''}</div>
    <fieldset><legend>${t('Toshkent vaqti','Время по Ташкенту')}</legend>
    <div class="slots">${times.map(s=>`<button type="button" data-time="${s}" aria-pressed="${s===d.time}" ${available(d,s)?'':'disabled'}>${s}</button>`).join('')}</div>
    ${suggestions(d)}${fieldError('time')}</fieldset>
    <div class="line contact-head"><b>${t('Aloqa','Контакты')}</b><button type="button" data-action="sample" class="link">${t('Sinov ma’lumotlari','Заполнить для теста')}</button></div>
    <div class="fields"><label>${t('Ism','Имя')}<input id="name" maxlength="70" required aria-invalid="${!!errors.name}">${fieldError('name')}</label>
    <label>${t('Telefon','Телефон')}<input id="phone" type="tel" placeholder="+998 90 000 00 00" maxlength="24" required aria-invalid="${!!errors.phone}">${fieldError('phone')}</label></div>
    ${count(state.cart)?`<label class="attach"><input type="checkbox" id="attach" ${d.attach?'checked':''}><span>${t('Taomlar ro‘yxatini ilova qilish','Приложить список блюд')} · ${money(sum(state.cart))}<small>${t('Faqat reja uchun. Oshxonaga buyurtma berilmaydi.','Для планирования ужина. Заказ на кухню не передаётся.')}</small></span></label>`:''}
    <p class="note">${bookingNote()}</p><button type="submit" class="btn wide">${t('Tasdiqlash','Подтвердить бронь')}</button>
    ${state.booking?`<button type="button" data-action="receipt" class="link back">${t('Ortga','Вернуться к брони')}</button>`:''}
  </form>`
}
function receipt(){
  const b=state.booking
  return `<div class="receipt"><p class="ref">${t('Band qilish','Бронь')} № ${b.number}</p>
    <h3>${branches[b.branch].name}</h3>
    <p>${dateText(b.date)} · <b>${b.time}</b> (${t('Toshkent','Ташкент')})</p><p>${t('Mehmonlar','Гостей')} · ${b.guests}</p>
    ${count(b.cart)?`<div class="list">${Object.entries(b.cart).map(([id,n])=>`<div class="line"><span>${local(dishes[id].name)} × ${n}</span>${money(dishes[id].price*n)}</div>`).join('')}</div>${totals(b.cart,b.guests)}`:''}
    <p class="note">${bookingNote()}</p>
    <div class="actions"><button class="btn" data-action="edit">${t('O‘zgartirish','Изменить')}</button>
    <button class="link" data-action="cancel">${t('Bekor qilish','Отменить бронь')}</button></div></div>`
}
function openPanel(kind){
  calendarDay=''
  if(!dialog.open) opener=document.activeElement.closest('footer')? 'footer' : document.activeElement
  dialog.dataset.kind=kind
  panel=kind
  renderPanel()
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  $('#panel-title').focus({preventScroll:true})
}
function renderPanel(){
  let title,body
  if(panel==='nav'){
    title='AYVON'
    body=`<nav>${nav(slug,true)}<button data-action="book" class="btn">${state.booking?t('Band qilingan joy','Моя бронь'):book()}</button></nav>`
  }else if(panel==='cart'){
    title=table()
    body=cartView()
  }else if(panel==='form'){
    title=state.booking?t('Bandni o‘zgartirish','Изменить бронь'):book()
    body=formView()
  }else if(panel==='receipt'){
    title=t('Joy band qilindi','Стол забронирован')
    body=receipt()
  }else if(panel==='cancel'){
    title=t('Band bekor qilinsinmi?','Отменить бронь?')
    body=`<div class="actions"><button class="btn" data-action="receipt">${t('Saqlash','Оставить')}</button><button class="link" data-action="clear">${t('Bekor qilish','Да, отменить')}</button></div>`
  }
  $('#panel').innerHTML=`<div class="panel-head"><h2 id="panel-title" tabindex="-1">${title}</h2><button class="close" data-action="close" aria-label="${t('Yopish','Закрыть')}">${icon('close')}</button></div>${body}`
  if(panel==='form'){
    $('#name').value=contact.name
    $('#phone').value=contact.phone
    $('form').querySelectorAll('button[data-step],.warn button').forEach(b=>b.type='button')
  }
}
function focusAgain(selector){
  const el=$(selector)
  ;(el&&!el.disabled?el:$('#panel-title'))?.focus({preventScroll:true})
}
function restoreOpener(){
  if(opener==='footer') focusAgain('footer [data-action="book"]')
  else if(opener?.isConnected) opener.focus({preventScroll:true})
  else if(opener?.dataset.branch!=null) focusAgain(`[data-branch="${opener.dataset.branch}"]`)
  else if(opener?.dataset.action==='cart' && $('aside button')) focusAgain('aside button')
  else if(opener?.classList.contains('outline')&&$('#welcome')&&!opener.querySelector('svg')) focusAgain('#welcome button')
  else focusAgain(matchMedia('(max-width: 700px)').matches?'.hamburger':'header [data-action="book"]')
}
dialog.addEventListener('close',()=>{panel='';calendarDay='';restoreOpener();$('#panel').replaceChildren()})
dialog.addEventListener('input',e=>{
  const key=e.target.id
  if(key==='phone'||key==='name'){
    contact[key]=e.target.value
    delete errors[key]
    e.target.setAttribute('aria-invalid','false')
    e.target.parentNode.querySelector('.warn')?.remove()
  }
})
dialog.addEventListener('change',e=>{
  if(e.target.id==='attach'){
    state.draft.attach=e.target.checked
    save()
  }
})
dialog.addEventListener('submit',e=>{
  e.preventDefault()
  recheck()
  const d=state.draft
  const phone=contact.phone.replace(/[\s()-]/g,'')
  errors={time:!d.time,name:!contact.name.trim(),phone:!/^\+998\d{9}$/.test(phone)}
  if(errors.time||errors.name||errors.phone){
    renderPanel()
    const first=errors.time?($('.slots button:enabled')||$('#day')):errors.name?$('#name'):$('#phone')
    first.focus()
    first.scrollIntoView({block:'center'})
    return
  }
  state.booking={branch:d.branch,date:d.date,time:d.time,guests:d.guests,
    number:state.booking?.number??('AY-'+Math.floor(10000+Math.random()*90000)),
    cart:d.attach?{...state.cart}:{}}
  state.guests=d.guests
  state.draft=null
  save()
  page()
  openPanel('receipt')
})

function adjust(id,step){
  if(id==='guests'){
    const target=panel==='form'?state.draft:state
    target.guests=Math.min(8,Math.max(1,target.guests+step))
    if(panel==='cart' && state.draft) state.draft.guests=state.guests
    if(panel==='form') recheck()
  }else{
    const n=(state.cart[id]||0)+step
    if(n>0) state.cart[id]=n
    else delete state.cart[id]
    document.querySelectorAll('.buy-'+id).forEach(el=>el.innerHTML=control(id))
    bar()
  }
  save()
  if(panel==='cart'||panel==='form') renderPanel()
  const scope=panel?'dialog ':'main '
  const selector=scope+`[data-id="${id}"][data-step="${step}"]`
  if($(selector)&&!$(selector).disabled) focusAgain(selector)
  else focusAgain(scope+'[data-id="'+id+'"]:enabled')
  if(!panel && $('aside button') && matchMedia('(max-width:700px)').matches){
    const row=$('.buy-'+id)
    if(!row) return
    const overlap=row.getBoundingClientRect().bottom-$('aside button').getBoundingClientRect().top
    if(overlap>=-8) window.scrollBy({top:overlap+16,behavior:'instant'})
  }
}
// Keep addressable category pages while switching just the menu on an HTTP host.
function switchCategory(key){
  slug=document.body.dataset.page=key
  const v=views.render(key)
  document.title=v.title
  $('#menu').outerHTML=v.main
  focusAgain('#categories [aria-current]')
}
if(sections.includes(slug)){
  window.addEventListener('popstate',()=>{
    const key=location.pathname.split('/').pop().replace(/\.html$/,'')
    if(sections.includes(key)&&key!==slug) switchCategory(key)
  })
}
function languageMenu(open,focus='[aria-checked="true"]'){
  $('#languages').hidden=!open
  $('.globe').setAttribute('aria-expanded',String(open))
  if(open) focusAgain('#languages '+focus)
}
document.addEventListener('focusin',e=>{
  if(!$('#languages').hidden && !e.target.closest('.langs')) languageMenu(false)
})
document.addEventListener('keydown',e=>{
  if(!e.target.closest('.langs')) return
  const up=e.key==='ArrowUp',down=e.key==='ArrowDown'
  if($('#languages').hidden){
    if(up||down){
      e.preventDefault()
      languageMenu(true,up?'button:last-child':'button:first-child')
    }
    return
  }
  if(e.key==='Escape'||e.key==='Tab'){
    if(e.key==='Escape') e.preventDefault()
    languageMenu(false)
    focusAgain('.globe')
  }else if(up||down||e.key==='Home'||e.key==='End'){
    e.preventDefault()
    const first=e.key==='Home'||(e.key!=='End'&&e.target.matches('button:last-child'))
    focusAgain(first?'#languages button:first-child':'#languages button:last-child')
  }
})
document.addEventListener('click',e=>{
  if(!$('#languages').hidden && !e.target.closest('.langs')) languageMenu(false)
  const category=e.target.closest('[data-category]')
  if(category && location.protocol!=='file:' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && e.button===0){
    e.preventDefault()
    const key=sections[Number(category.dataset.category)]
    if(key!==slug){
      history.pushState(null,'',category.href)
      switchCategory(key)
    }
    return
  }
  if(e.target===dialog || (e.target.closest('dialog a'))){
    dialog.close()
    return
  }
  const button=e.target.closest('button')
  if(!button) return
  const d=button.dataset
  if(calendarDay && (d.time || d.action==='sample')) calendarDay=''
  if(button.matches('.globe')){
    languageMenu($('#languages').hidden)
  }else if(button.id==='day'){
    if(calendarDay) hideCalendar()
    else showCalendar(state.draft.date)
  }else if(d.month){
    const days=dateOptions()
    const candidates=days.filter(day=>!day.startsWith(calendarDay.slice(0,7)))
    if(candidates.length) showCalendar(d.month==='1'?candidates[0]:candidates.at(-1))
  }else if(d.date){
    state.draft.date=d.date
    calendarDay=''
    recheck()
    renderPanel()
    $('#day').focus()
  }else if(d.lang!=null){
    languageMenu(false)
    if(state.lang!==Number(d.lang)){
      state.lang=Number(d.lang)
      save()
      page()
    }
    focusAgain('.globe')
  }else if(d.action==='theme'){
    toggleTheme(button)
  }else if(d.slide){
    changeSlide(Number(d.slide))
  }else if(d.step){
    adjust(d.id,Number(d.step))
  }else if(d.remove!=null){
    adjust(d.remove,-state.cart[d.remove])
  }else if(d.branch!=null){
    startBooking(Number(d.branch))
  }else if(d.place!=null || d.time){
    const draft=state.draft
    if(d.time){
      draft.time=d.time
      errors.time=false
      conflict=''
    }else draft.branch=Number(d.place)
    recheck()
    renderPanel()
    focusAgain(d.time?'.slots [data-time="'+d.time+'"]':'[data-place="'+d.place+'"]')
  }else switch(d.action){
    case 'top':
      focusAgain('header .brand')
      window.scrollTo({top:0})
      break
    case 'close': dialog.close();break
    case 'nav':case 'cart':case 'receipt':case 'cancel':openPanel(d.action);break
    case 'book':startBooking();break
    case 'plan':startBooking(null,true);break
    case 'edit':startBooking(null,false,true);break
    case 'sample':
      contact.name='Aziza'
      contact.phone='+998 00 000 00 00'
      errors.name=errors.phone=false
      renderPanel()
      focusAgain('[data-action="sample"]')
      break
    case 'clear':
      state.booking=state.draft=null
      contact.name=contact.phone=''
      save()
      page()
      dialog.close()
      break
  }
})


let revealObserver
function reveal(){
  revealObserver?.disconnect()
  if(reduced.matches || !('IntersectionObserver' in window)) return
  revealObserver=new IntersectionObserver(items=>{
    for(const {target,isIntersecting} of items) if(isIntersecting){
      target.classList.add('entered')
      revealObserver.unobserve(target)
    }
  },{rootMargin:'0px 0px -3% 0px'})
  for(const section of document.querySelectorAll('.feature,.invitation,.locations article')){
    if(section.getBoundingClientRect().top>innerHeight*.96){
      section.classList.add('pending')
      revealObserver.observe(section)
    }
  }
}
function changeSlide(dir){
  const slides=$('.slides')
  if(!slides) return
  slideIndex=(slideIndex+dir+views.gallery.length)%views.gallery.length
  slides.classList.add('changed')
  const previous=slides.lastElementChild
  slides.replaceChildren(previous)
  slides.insertAdjacentHTML('beforeend',views.slide(slideIndex))
  const next=slides.lastElementChild
  $('figcaption span').innerHTML=views.caption(slideIndex)
  $('.gallery span').textContent='0'+(slideIndex+1)+' / 03'
  if(reduced.matches) return previous.remove()
  previous.getAnimations({subtree:true}).forEach(a=>a.finish())
  previous.inert=true
  const timing={duration:610,easing:'cubic-bezier(.22,.68,.12,1)',fill:'both'}
  previous.animate([{transform:'none'},{transform:`translateX(${-dir*12}%)`}],timing)
  const wipe=dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'
  next.animate([{clipPath:wipe},{clipPath:'inset(0 0 0 0)'}],timing).onfinish=()=>previous.remove()
  next.querySelector('img').animate([{transform:'scale(1.1)'},{transform:'scale(1)'}],timing)
}
let swipe
document.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1 && e.target.closest('.slides,.plate>.crop')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchend',e=>{
  if(!swipe) return
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
  swipe=null
  if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.5) return
  if($('.slides')) changeSlide(dx<0?1:-1)
  else if($('.plate')) location.assign($('.gallery a:'+(dx<0?'last':'first')+'-child').href)
},{passive:true})
// A restored history entry may have an older copy of the table.
function refreshSaved(){
  try{
    const fresh=JSON.parse(localStorage.getItem(storageKey))
    if(fresh && JSON.stringify(fresh)!==JSON.stringify(state)){
      Object.assign(state,fresh)
      page()
      if(panel) renderPanel()
    }
  }catch{}
  applyTheme(preferredTheme())
}
window.addEventListener('pageshow',e=>{if(e.persisted)refreshSaved()})
window.addEventListener('storage',refreshSaved)
if(state.lang||state.booking||count(state.cart)) page()
else {
  applyTheme(preferredTheme())
  reveal()
}
