/* Draws the app icons (web app, Android launcher, game cards and shortcuts).
   Run: node tools/icons.js   (needs Playwright) */
const {chromium}=require(process.env.PW||'playwright');
const path=require('path'),fs=require('fs');
const root=path.join(__dirname,'..'),res=path.join(root,'android/app/src/main/res');
const font="@font-face{font-family:'Outfit';font-weight:700;src:url(data:font/woff2;base64,"+fs.readFileSync(path.join(root,'fonts/outfit-700.woff2')).toString('base64')+") format('woff2')}";
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({deviceScaleFactor:1});
  await pg.setContent('<html><head><style>'+font+'</style></head><body style="margin:0;background:transparent"><span style="font:700 20px Outfit">.</span></body></html>');
  await pg.evaluate(()=>document.fonts.load('700 40px Outfit'));
  await pg.evaluate(()=>{
    const BALLC=['#2f6fd6','#d8423a','#8a8f98','#2e9b4f','#e8a21c'];
    window.draw=(name,size,{bg=true,pad=.12,round=0})=>{
      document.body.innerHTML='';const c=document.createElement('canvas');c.width=c.height=size;document.body.appendChild(c);
      const x=c.getContext('2d'),S=size;
      const rr=(X,Y,W,H,R)=>{x.beginPath();x.roundRect(X,Y,W,H,R)};
      if(round){x.beginPath();x.arc(S/2,S/2,S/2,0,7);x.clip()}
      const BG={app:['#b0345a','#4a1024'],daily:['#e8436b','#8c2340'],classic:['#3f7d5a','#1b4230'],ninety:['#2a6f9e','#123a5c'],quick:['#f0802c','#a8401c'],party:['#7059ab','#33235f'],jackpot:['#3a2a10','#14100a']}[name];
      if(bg){const g=x.createRadialGradient(S/2,S*.3,S*.05,S/2,S*.45,S*.75);g.addColorStop(0,BG[0]);g.addColorStop(1,BG[1]);x.fillStyle=g;x.fillRect(0,0,S,S)}
      const o=S*pad,w=S-2*o;
      function ball(cx,cy,r,col,L,n){
        x.save();x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=r*.25;x.shadowOffsetY=r*.1;x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore();
        const g=x.createRadialGradient(cx,cy,r*.5,cx,cy,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
        x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,r*.64,0,7);x.fill();
        x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(cx-r*.45,cy-r*.52,r*.2,r*.12,-.6,0,7);x.fill();
        x.textAlign='center';x.textBaseline='middle';
        if(L){x.fillStyle=col;x.font=`700 ${r*.34}px Outfit`;x.fillText(L,cx,cy-r*.3);x.fillStyle='#1d1a1c';x.font=`700 ${r*.56}px Outfit`;x.fillText(n,cx,cy+r*.14)}
        else{x.fillStyle='#1d1a1c';x.font=`700 ${r*.62}px Outfit`;x.fillText(n,cx,cy+r*.04)}
      }
      function daisy(cx,cy,r,col){x.save();x.globalAlpha=.85;x.fillStyle=col;for(let i=0;i<8;i++){const a=i*Math.PI/4;x.beginPath();x.ellipse(cx+Math.cos(a)*r*.55,cy+Math.sin(a)*r*.55,r*.42,r*.27,a,0,7);x.fill()}x.fillStyle='#ffd25e';x.beginPath();x.arc(cx,cy,r*.3,0,7);x.fill();x.restore()}
      function card(X,Y,cols,rows,cell,on,col,blank){
        const gap=cell*.08,pd=cell*.18,W=cols*cell+(cols-1)*gap+2*pd,H=rows*cell+(rows-1)*gap+2*pd;
        x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=cell*.4;x.shadowOffsetY=cell*.12;x.fillStyle='#fffaf0';rr(X,Y,W,H,cell*.3);x.fill();x.restore();
        for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const i=r*cols+k,cx=X+pd+k*(cell+gap),cy=Y+pd+r*(cell+gap);
          x.fillStyle=blank&&blank.includes(i)?'#e6d8c0':on.includes(i)?'#fde7b0':'#f4ecdc';rr(cx,cy,cell,cell,cell*.2);x.fill();
          if(on.includes(i))daisy(cx+cell/2,cy+cell/2,cell*.5,col)}
        return[W,H];
      }
      if(name==='app'){ball(S/2,S/2,w/2,'#e8436b','B','7')}
      else if(name==='classic'){const cell=w/5.9;card(o+(w-(5*cell+4*cell*.08+cell*.36))/2,o+(w-(5*cell+4*cell*.08+cell*.36))/2,5,5,cell,[1,3,5,7,9,10,14,16,18,22],'#e8436b')}
      else if(name==='ninety'){const cell=w/9.9,H=3*cell+2*cell*.08+cell*.36,gap=cell*.5,top=S/2-(2*H+gap)/2;card(o-S*.02,top,9,3,cell,[0,2,4,6,8],'#2f7fe0',[1,3,5,7,10,12,14,16,19,21,23,25]);card(o-S*.02,top+H+gap,9,3,cell,[10,11,13,15],'#2f7fe0',[1,3,5,7,9,12,14,16,18,20,22,24])}
      else if(name==='quick'){const cell=w/3.7;card(o+(w-(3*cell+.16*cell+.36*cell))/2,o+(w-(3*cell+.16*cell+.36*cell))/2,3,3,cell,[0,1,2,3,4,5,6,8],'#f0802c');
        x.fillStyle='#ffd25e';x.strokeStyle='#a8401c';x.lineWidth=S*.015;x.beginPath();const bx=S*.62,by=S*.55,u=w*.07;x.moveTo(bx+u*1.4,by);x.lineTo(bx-u*.4,by+u*3.2);x.lineTo(bx+u*.9,by+u*3.2);x.lineTo(bx-u*.2,by+u*6);x.lineTo(bx+u*3,by+u*2.2);x.lineTo(bx+u*1.5,by+u*2.2);x.lineTo(bx+u*2.6,by);x.closePath();x.fill();x.stroke()}
      else if(name==='party'){ball(S*.42,S*.56,w*.36,'#8b4fd6','G','52');
        const star=(cx,cy,r,col)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?r*.42:r;x.lineTo(cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2)}x.closePath();x.fill()};
        star(S*.76,S*.26,w*.17,'#ffd25e');star(S*.84,S*.6,w*.09,'#ff9ec4');star(S*.2,S*.2,w*.08,'#ffd25e')}
      else if(name==='jackpot'){const cell=w/6.4;const W=5*cell+4*cell*.08+cell*.36;card(S/2-W/2,o,5,5,cell,[...Array(25).keys()],'#e8a21c');
        for(let i=0;i<3;i++){const cx=S*.3+i*S*.2,cy=S*.86-(i%2)*S*.03;x.fillStyle='#a5700a';x.beginPath();x.ellipse(cx,cy+S*.015,S*.1,S*.06,0,0,7);x.fill();x.fillStyle='#ffd25e';x.beginPath();x.ellipse(cx,cy,S*.1,S*.06,0,0,7);x.fill();x.strokeStyle='#e8a21c';x.lineWidth=S*.012;x.beginPath();x.ellipse(cx,cy,S*.07,S*.04,0,0,7);x.stroke()}}
      else if(name==='daily'){const r=w*.14;x.fillStyle='rgba(0,0,0,.25)';rr(o,o+w*.06,w,w*.94,r);x.fill();x.fillStyle='#fffaf0';rr(o,o+w*.04,w,w*.92,r);x.fill();
        x.fillStyle='#d8323a';rr(o,o+w*.04,w,w*.26,[r,r,0,0]);x.fill();x.fillStyle='#fffaf0';[.3,.7].forEach(k=>{rr(o+w*k-w*.05,o-w*.02,w*.1,w*.16,w*.05);x.fill()});
        ball(S/2,o+w*.62,w*.27,'#2e9b4f','G','48')}
      return c.toDataURL('image/png');
    };
  });
  async function shot(name,size,file,opt={}){
    const url=await pg.evaluate(([n,s,o])=>draw(n,s,o),[name,size,opt]);
    fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,Buffer.from(url.split(',')[1],'base64'));
  }
  await shot('app',512,path.join(root,'icon-512.png'),{pad:.12});
  await shot('app',192,path.join(root,'icon-192.png'),{pad:.12});
  await shot('app',180,path.join(root,'apple-touch-icon.png'),{pad:.12});
  await shot('app',512,path.join(root,'icon-maskable-512.png'),{pad:.22});
  await shot('app',432,path.join(res,'drawable-nodpi/ic_fg.png'),{bg:false,pad:.24});
  for(const[d,s]of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192}))await shot('app',s,path.join(res,`mipmap-${d}/ic_launcher.png`),{pad:.14,round:1});
  for(const g of['daily','classic','ninety','quick','party','jackpot']){
    await shot(g,128,path.join(root,`icons/${g}.png`),{pad:.12});
    await shot(g,96,path.join(res,`drawable-nodpi/sc_${g}.png`),{pad:.14,round:1});
  }
  await b.close();console.log('icons drawn');
})();
