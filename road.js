// Perspective software renderer. World units in metres, camera looks along +Z.
// Geometry projected slice by slice, painter order from far to near.
function road3D(c,t,mode,bg,rect,text){
 if(globalThis.YEPWebGL?.render(c,t,mode))return
 const tunnel=mode==='tunnel',city=mode==='city',home=mode==='home'
 const sec=t-(tunnel?252:city?231:home?74.45:56.4)
 const distance=(mode==='bus'?sec*(.45+.26*sec):sec)*(tunnel?12:city?5:home?7:9)
 const eye=tunnel||city?1.45:2.15, horizon=(tunnel?454:535)+Math.sin(distance*1.7)*2
 const bend=tunnel?1.42*Math.sin(sec*.7):.48*Math.sin(sec*1.2)
 const shift=tunnel?1.6*Math.sin(Math.PI*sec/9)*Math.cos(Math.floor(sec/9)*Math.PI):.24*Math.sin(sec*1.5)
 const X=(x,z)=>960+1050*(x-shift+bend*(1-Math.cos(z*.065)))/z
 const Y=(y,z)=>horizon+1050*(eye-y)/z
 function face(points,color){
 c.fillStyle=color;c.beginPath()
 points.forEach(([x,y,z],i)=>c[i?'lineTo':'moveTo'](X(x,z),Y(y,z)))
 c.closePath();c.fill()
 }
 function strip(x1,x2,y,z,b,color){face([[x1,y,z],[x1,y,b],[x2,y,b],[x2,y,z]],color)}
 function beam(x,y,yy,z,b,col){face([[x,y,z],[x,y,b],[x,yy,b],[x,yy,z]],col)}
 function block(x,y,z,w,h,d,color,side){
 beam(x<0?x+w:x,y,y+h,z,z+d,side)
 face([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],color)
 }
 function palm(x,z){
 block(x,0,z,.28,5,.28,'#70442a','#a97043')
 for(let i=0;i<11;i++){
 let a=i*6.28/11,dx=Math.cos(a),dz=Math.sin(a),h=5.7+.66*Math.sin(i*2+t*.6)
 face([[x,4.9,z],[x+dx*1.5-.4,h,z+dz],[x+dx*3,h-1.15,z+dz*2],[x+dx*1.7+.4,h-.4,z+dz]],['#194d36','#488834','#6ba632','#236833'][i%4])
 }
 }
 if(tunnel)bg(sec>18?'tunnel-lit':'dark')
 else bg(city?'street':home?'river':'coast',-140-bend*51,-110,2200,1220)
 let gateZ=(home?29:21)-distance
 for(let i=45;i>=0;i--){
 let z=Math.max(.7,i*2+2-distance%2),b=z+2.03,j=i+Math.floor(distance/2)
 if(!tunnel)strip(-40,40,0,z,b,city?'#586673':'#75a853')
 strip(-5,5,0,z,b,tunnel?'#182d42':city?'#405368':'#505c6c')
 for(let s of [-1,1]){
 strip(4.5*s,4.61*s,.01,z,b,'#ffedc6')
 if(j%3===0)strip(2.2*s,2.32*s,.02,z,b,'#edf6ff')
 if(tunnel){
 beam(5*s,0,6,z,b,j%4?'#254156':'#47647a')
 strip(-5,5,6,z,b,j%4?'#14263c':'#34495b')
 beam(4.97*s,.65,.75,z,b,'#f3ac51')
 beam(4.98*s,4.4,4.55,z,b,'#62caed')
 if(j%4===0){strip(2*s,3.6*s,5.94,z,z+.66,'#c3faff');block(s*4.75-.1,0,z,.2,5.9,.32,'#56728c','#324854')}
 }else{
 beam(5*s,0,.25,z,b,j%2?'#ece3cc':'#c24d3e')
 if(j%4===0&&z>3&&(gateZ<0||z>gateZ+4||z<8))palm(s*6,z)
 if(j%6===0&&(gateZ<0||z>gateZ+4||z<8)){
 block(s*5.3,0,z,.11,6,.12,'#284157','#758796')
 block(s*5.3-(s>0?1.4:0),5.95,z,1.5,.12,.2,'#edf3ed','#344758')
 }
 }
 }
 if(!tunnel&&!city&&gateZ>=z&&gateZ<b&&gateZ>.9){
 let g=gateZ,scale=1050/g
 for(let x of [-5.5,4.8])block(x,0,g,.7,6,.7,'#f7e6be','#aa925c')
 block(-6.3,4.6,g,12.6,home?1.7:3.2,.7,'#cba05c','#987845')
 c.save();c.translate(X(0,g),Y(4.66,g));c.scale(scale,scale)
 rect(-6.23,home?-1.56:-3.06,12.46,home?1.56:3.06,'#104a52')
 c.scale(.01,.01)
 if(home)text('ĐẢO KIM CƯƠNG',0,-77,79,'#fff2bc')
 else{ text('Chill together',0,-250,83);text('Shine together',0,-150,83);text('Resort Emerald Hồ Tràm',0,-52,60,'#ffe6a1') }
 c.restore()
 }
 }
 const light=c.createRadialGradient(970,780,12,970,780,850)
 light.addColorStop(0,tunnel?'rgba(157,225,255,'+(.16+.011*sec)+')':'#fffffa13');light.addColorStop(1,'#11304200')
 c.fillStyle=light;c.fillRect(0,0,1920,1080)
}
globalThis.road3D=road3D
