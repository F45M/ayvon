'use strict'
// The build and the browser share the same templates and links.
function createViews({dishes,branches,categories,sections},state){
  const t=(uz,ru)=>state.lang?ru:uz
  const local=pair=>pair[state.lang]
  const money=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' '+t('so‘m','сум')
  const paths={
    globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2C6 7 6 17 12 22 18 17 18 7 12 2Z',
    down:'M5 9l7 7 7-7',check:'M4 12l5 5 11-11',up:'M12 21V3m-7 7 7-7 7 7',
    back:'M21 12H3m7-7-7 7 7 7',next:'M3 12h18m-7-7 7 7-7 7',
    calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m2 0h2m2 0h2M7 17h2m2 0h2',
    menu:'M2 7h20M2 16h20',close:'m5 5 14 14M19 5 5 19',
    plus:'M4 12h16M12 4v16',minus:'M4 12h16',
    dish:'M1 17h22M3 17a9 9 0 1 1 18 0M12 8V5M10 5h4M5 20h14',
    moon:'M20.8 14.4A9.1 9.1 0 0 1 9.6 3.2a9.1 9.1 0 1 0 11.2 11.2Z',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.4 2.4m11.2 11.2L20 20M20 4l-2.4 2.4M6.4 17.6 4 20'
  }
  const icon=key=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`
  const book=()=>t('Joy band qilish','Забронировать')
  const cuisine=()=>t('Toshkentdagi o‘zbek oshxonasi','Узбекская кухня в Ташкенте')
  const bookingLabel=()=>state.booking?t('Band qilingan joy','Моя бронь'):book()
  const logo='<a class="brand" href="index.html"><img alt="" src="assets/mark.svg">AYVON</a>'
  const langTools=()=>`<div class="langs">
    <button class="globe" aria-haspopup="menu" aria-expanded="false" aria-controls="languages"
      aria-label="${t('Tilni tanlash, O‘zbekcha','Выбрать язык, Русский')}">${icon('globe')}${icon('down')}</button>
    <div id="languages" role="menu" aria-label="${t('Til','Язык')}" hidden>
      <button role="menuitemradio" tabindex="-1" data-lang="0" aria-checked="${!state.lang}" lang="uz-Latn">O‘zbekcha${icon('check')}</button>
      <button role="menuitemradio" tabindex="-1" data-lang="1" aria-checked="${!!state.lang}" lang="ru">Русский${icon('check')}</button>
    </div></div>`
  const photo=(name,alt='',large=false)=>`<picture>${large?'':`<source media="(max-width:700px)" srcset="assets/${name}-sm.webp">`}<img src="assets/${name}.webp" alt="${alt}"></picture>`
  const names=()=>({
    index:t('Bosh sahifa','Главная'),menu:t('Menyu','Меню'),branches:t('Filiallar','Филиалы'),
    story:t('Biz haqimizda','О нас'),sitemap:t('Sayt xaritasi','Карта сайта')
  })
  const pages=['index',...sections,...dishes.map(d=>d.slug),'story','branches','sitemap']
  const link=(slug,label,cls='')=>`<a class="${cls}" href="${slug}.html">${label}</a>`
  function nav(slug,includeHome=false){
    const active=sections.includes(slug)||dishes.some(d=>d.slug===slug)?'menu':slug
    const items=['menu','branches','story']
    if(includeHome) items.unshift('index')
    return items.map(key=>
      `<a href="${key}.html" ${active===key?'aria-current="page"':''}>${names()[key]}</a>`).join('')
  }
  const header=slug=>`${logo}<nav>${nav(slug)}</nav><div class="tools">
    ${langTools()}<button data-action="theme" class="theme" aria-label="${t('Tungi rejim','Тёмная тема')}" aria-pressed="false">${icon('moon')}${icon('sun')}</button>
    <aside aria-live="polite" aria-atomic="true"></aside>
    <button data-action="book" class="btn outline">${icon('calendar')}${bookingLabel()}</button>
    <button data-action="nav" class="hamburger" aria-label="${t('Navigatsiya','Навигация')}" aria-haspopup="dialog">${icon('menu')}</button></div>`
  const footer=slug=>`<div class="footer-main">
    <div class="footer-brand">${logo}<p>${cuisine()}</p></div>
    <nav aria-label="${t('Restoran','Ресторан')}"><strong>${t('Restoran','Ресторан')}</strong>${nav(slug)}</nav>
    <div class="hours"><strong>${t('Ish vaqti','Часы работы')}</strong>
      ${branches.map(b=>`<div><span>${b.name}</span><span>${b.hours}</span><small>${local(b.district)}</small></div>`).join('')}
    </div>
    <button class="btn outline" data-action="book">${icon('calendar')}${bookingLabel()}</button>
    <button class="to-top" data-action="top" aria-label="${t('Yuqoriga','Наверх')}">${icon('up')}</button>
  </div>
  <div class="footnote"><span>© 2026 AYVON</span>${link('sitemap',names().sitemap)}</div>`
  function portions(id,quantity,guest=false){
    const label=guest?t('Mehmonlar','Гости'):local(dishes[id].name)
    const step=(n,key,hint,disabled)=>`<button type="button" data-step="${n}" data-id="${id}" aria-label="${hint} · ${label}" ${disabled?'disabled':''}>${icon(key)}</button>`
    return `<div class="counter">${step(-1,'minus',t('Kamaytirish','Уменьшить'),guest&&quantity===1)}<strong>${quantity}</strong>${step(1,'plus',t('Ko‘paytirish','Увеличить'),guest&&quantity===8)}</div>`
  }
  const control=id=>state.cart[id]?portions(id,state.cart[id]):`<button class="add" data-step="1" data-id="${id}" aria-label="${t('Qo‘shish','Добавить')} · ${local(dishes[id].name)}">${icon('plus')}${t('Qo‘shish','Добавить')}</button>`
  const weight=d=>d.size+' '+(d.category===3?t('ml','мл'):t('g','г'))
  const buy=d=>`<div class="line buy"><b>${money(d.price)}</b><div class="buy-${d.id}">${control(d.id)}</div></div>`
  const cards=list=>`<div id="dishes">${list.map((d,i)=>`<article style="--i:${i}">
    <div class="crop" style="view-transition-name:plate-${d.id}">${photo(d.id,'',i===0)}</div>
    <div class="info"><div class="line"><h3><a data-dish="${d.id}" href="${d.slug}.html">${local(d.name)}</a></h3><small>${weight(d)}</small></div>
    <p>${local(d.ingredients)}</p>${buy(d)}</div></article>`).join('')}</div>`
  const gallery=[0,1,2]
  const slide=n=>{
    const d=dishes[gallery[n]]
    return `<a class="slide" href="${d.slug}.html" aria-label="${local(d.name)}">
    <picture>${n===0?'<source media="(max-width:700px)" srcset="assets/osh-sm.webp">':''}
    <img src="assets/${n===0?'osh':d.id}.webp" fetchpriority="high" alt="${local(d.name)}"></picture></a>`
  }
  const caption=n=>{
    const d=dishes[gallery[n]]
    return link(d.slug,local(d.name)+' &nbsp;·&nbsp; '+money(d.price))
  }
  const more=()=>link('menu',t('To‘liq menyu','Всё меню')+icon('next'),'link')
  function home(n){
    return `<section class="hero"><div id="welcome">
      <p class="kicker">${t('O‘zbek milliy taomlari','Узбекская кухня в Ташкенте')}</p>
      <h1><span>${t('Dasturxonga','Добро')}</span><br><span>${t('marhamat!','пожаловать!')}</span></h1>
      <p class="tagline">${t('Osh, tandir noni va bir piyola choy','Плов, лепёшка из тандыра и пиала чая')}</p>
      <div class="actions">${link('menu',t('Menyuni ko‘rish','Смотреть меню')+icon('next'),'btn')}
        <button class="btn outline" data-action="book">${bookingLabel()}</button></div></div>
      <figure aria-label="${t('Taomlar','Блюда')}"><div class="slides">${slide(n)}</div>
        <figcaption><span aria-live="polite">${caption(n)}</span><div class="gallery">
        <button data-slide="-1" aria-label="${t('Oldingi taom','Предыдущее блюдо')}">${icon('back')}</button>
        <span>0${n+1} / 03</span><button data-slide="1" aria-label="${t('Keyingi taom','Следующее блюдо')}">${icon('next')}</button>
        </div></figcaption>
      </figure></section>
      <section class="feature"><div class="line"><h2>${t('Menyudan','Из меню')}</h2>${more()}</div>
      ${cards([dishes[2],dishes[4],dishes[7]])}</section>
      <section class="invitation"><div class="crop">${photo('yard',t('Tok soyasidagi hovli','Двор под виноградной лозой'),true)}</div>
      <div><h2>${t('Tok soyasida','В тени винограда')}</h2><p>${t('Hovlimizda choy damladik. Dasturxonni ayvonda yozamizmi?','Мы уже заварили чай. Накрыть вам стол во дворе или на айване?')}</p>
      ${link('branches',t('Filialni tanlash','Выбрать филиал')+icon('next'),'link')}</div></section>`
  }
  function menu(category){
    const short=[t('Asosiy','Горячее'),local(categories[1]),local(categories[2]),local(categories[3])]
    return `<section id="menu" class="inner">
      <div class="menu-head"><h1>${names().menu}</h1><nav id="categories" aria-label="${t('Bo‘limlar','Разделы')}">
      ${categories.map((pair,i)=>`<a href="${sections[i]}.html" data-category="${i}" ${category===i?'aria-current="page"':''}><span>${local(pair)}</span><span>${short[i]}</span></a>`).join('')}</nav></div>
      ${cards(dishes.filter(d=>d.category===category))}</section>`
  }
  function dish(d){
    const delta=dir=>dishes[(d.id+dir+dishes.length)%dishes.length].slug
    return `<div class="trail line">${link(sections[d.category],icon('back')+local(categories[d.category]),'link')}
      <div class="gallery">
        <a href="${delta(-1)}.html" aria-label="${t('Oldingi taom','Предыдущее блюдо')}">${icon('back')}</a>
        <span>${String(d.id+1).padStart(2,'0')} / ${dishes.length}</span>
        <a href="${delta(1)}.html" aria-label="${t('Keyingi taom','Следующее блюдо')}">${icon('next')}</a>
      </div></div>
      <article class="plate">
        <div class="crop" style="view-transition-name:plate-${d.id}">${photo(d.id,local(d.name),true)}</div>
        <div class="recipe">
          <p class="kicker">${weight(d)}</p><h1>${local(d.name)}</h1>
          <p class="description">${local(d.description)}</p>
          <div class="ingredients"><h2>${t('Tarkibi','Состав')}</h2><p>${local(d.ingredients)}</p></div>
          ${buy(d)}
        </div>
      </article>
      <section class="feature"><div class="line"><h2>${t('Birga tatib ko‘ring','Хорошо вместе')}</h2>${more()}</div>
      ${cards(d.pairings.map(id=>dishes[id]))}</section>`
  }
  function story(){
    return `<section id="story" class="inner">
      ${photo('yard',t('Tok soyasidagi hovli','Двор под виноградной лозой'),true)}
      <div><h1>${t('Bizning hovli','Наш двор')}</h1>
      <p>${t('Hovlimizda dasturxonni tok soyasida yozamiz. Tandirdan endi uzilgan nonni issiqligida olib chiqamiz. Oshni esa bir laganda, yoniga achchiq-chuchuk qo‘yib tortamiz.','Во дворе накрываем столы в тени винограда. Лепёшки приносим горячими, прямо из тандыра. Плов подаём на одном большом лягане, а к нему ставим ачичук.')}</p>
      ${photo('tea',t('Ayvonda choy','Чай на айване'),true)}
      <p>${t('Ovqatdan keyin yana bir choynak choy damlaymiz. Suhbat endi qiziganda shoshishga hojat yo‘q.','После обеда завариваем ещё один чайник. Когда разговор только разгорелся, спешить уже некуда.')}</p>
      ${link('branches',names().branches+icon('next'),'link')}</div></section>`
  }
  function locations(){
    return `<section id="branches" class="inner"><h1>${names().branches}</h1><div class="locations">${branches.map((b,i)=>`
      <article>${photo(b.photo,b.name,true)}<div class="line"><h2>${b.name}</h2><button class="link" data-branch="${i}">${book()}${icon('next')}</button></div>
      <p>${local(b.district)} · ${b.hours}</p></article>`).join('')}</div></section>`
  }
  function sitemap(){
    return `<section class="inner directory"><h1>${names().sitemap}</h1>
      <nav>${Object.keys(names()).filter(s=>s!=='sitemap').map(s=>link(s,names()[s]+icon('next'),'link')).join('')}</nav>
      <div class="directory-grid">${sections.map((s,i)=>`<section><h2>${link(s,local(categories[i]))}</h2>
      ${dishes.filter(d=>d.category===i).map(d=>link(d.slug,local(d.name))).join('')}</section>`).join('')}</div></section>`
  }
  function render(slug,n=0){
    const d=dishes.find(d=>d.slug===slug)
    const cat=sections.indexOf(slug)
    const title=d?local(d.name):cat>0?local(categories[cat]):slug==='index'?cuisine():names()[slug]
    const main=d?dish(d):cat>=0?menu(cat):({index:home,branches:locations,story,sitemap})[slug](n)
    return {title:title+' — AYVON',header:header(slug),footer:footer(slug),main,
      description:d?local(d.description):t('AYVON oilaviy restorani. Toshkentdagi taomlar, narxlar va joy band qilish.','Семейный ресторан AYVON в Ташкенте. Меню, цены и бронирование столов.')}
  }
  return {t,local,money,book,icon,nav,portions,control,pages,render,slide,caption,gallery}
}
if(typeof module!=='undefined') module.exports=createViews

