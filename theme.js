'use strict'
const themeKey='ayvon.theme'
const systemDark=matchMedia('(prefers-color-scheme:dark)')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function preferredTheme(){
  try{
    const choice=localStorage.getItem(themeKey)
    if(choice==='light'||choice==='dark') return choice
  }catch{}
  return systemDark.matches?'dark':'light'
}
function applyTheme(value){
  const dark=value==='dark'
  document.documentElement.dataset.theme=value
  document.querySelector('meta[name=theme-color]').content=dark?'#11271f':'#f8f4e9'
  document.querySelector('.theme')?.setAttribute('aria-pressed',String(dark))
}
applyTheme(preferredTheme())
systemDark.addEventListener('change',()=>applyTheme(preferredTheme()))
function toggleTheme(button){
  const root=document.documentElement
  const next=root.dataset.theme==='dark'?'light':'dark'
  try{localStorage.setItem(themeKey,next)}catch{}
  if(!document.startViewTransition||reduced.matches) return applyTheme(next)
  const rect=button.getBoundingClientRect()
  const x=rect.left+rect.width/2,y=rect.top+rect.height/2
  const r=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))
  root.style.setProperty('--origin',x+'px '+y+'px')
  root.style.setProperty('--radius',r+'px')
  root.classList.add('switching')
  const change=document.startViewTransition(()=>applyTheme(next))
  change.finished.finally(()=>root.classList.remove('switching'))
}
