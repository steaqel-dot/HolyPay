// The Telegram menu button launches this page. Request real fullscreen when supported.
const tg=window.Telegram?.WebApp
const native=Boolean(tg?.initData)
function attempt(fn){try{return fn()}catch{}}
const version=v=>Boolean(attempt(()=>tg.isVersionAtLeast(v)))
function updateInsets(){
 if(!native)return
 const root=document.documentElement.style
 for(const side of ['top','bottom','left','right']){
  const n=(Number(tg.safeAreaInset?.[side])||0)+(Number(tg.contentSafeAreaInset?.[side])||0)
  root.setProperty('--tg-'+side,Math.min(240,Math.max(0,n))+'px')
 }
 root.setProperty('--app-height',tg.viewportHeight>0?tg.viewportHeight+'px':'100dvh')
}
function fullScreen(){
 if(!native)return
 attempt(()=>tg.expand())
 if(version('8.0')&&!tg.isFullscreen)attempt(()=>tg.requestFullscreen())
 updateInsets()
}
if(native){
 if(version('6.9'))attempt(()=>tg.setHeaderColor('#f3f3f5'))
 if(version('6.1'))attempt(()=>tg.setBackgroundColor('#ffffff'))
 if(version('7.7'))attempt(()=>tg.disableVerticalSwipes())
 if(version('7.10'))attempt(()=>tg.setBottomBarColor('#ffffff'))
 for(const event of ['viewportChanged','safeAreaChanged','contentSafeAreaChanged','fullscreenChanged'])
  attempt(()=>tg.onEvent(event,updateInsets))
 if(version('8.0'))attempt(()=>tg.onEvent('fullscreenFailed',()=>{attempt(()=>tg.expand());updateInsets()}))
 window.addEventListener('resize',updateInsets)
 fullScreen()
}
