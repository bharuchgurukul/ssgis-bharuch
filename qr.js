(function(root){"use strict";
const SP=[null,[16,10,1,16,0,0,[]],[28,16,1,28,0,0,[6,18]],[44,26,1,44,0,0,[6,22]],[64,18,2,32,0,0,[6,26]],[86,24,2,43,0,0,[6,30]],[108,16,4,27,0,0,[6,34]],[124,18,4,31,0,0,[6,22,38]],[154,22,2,38,2,39,[6,24,42]],[182,22,3,36,2,37,[6,26,46]],[216,26,4,43,1,44,[6,28,50]]];
const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
for(let x=1,i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=285}
for(let i=255;i<512;i++)EXP[i]=EXP[i-255];
const mul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
function rsRem(data,len){
  let g=[1];for(let i=0;i<len;i++){const n=Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){n[j]^=g[j];n[j+1]^=mul(g[j],EXP[i])}g=n}
  const r=new Uint8Array(data.length+len);r.set(data);
  for(let i=0;i<data.length;i++){const c=r[i];if(c)for(let j=0;j<g.length;j++)r[i+j]^=mul(g[j],c)}
  return r.slice(data.length);
}
const utf8=s=>Array.from(new TextEncoder().encode(String(s)));
const bch=(d,g,db,tb)=>{let r=d<<tb;for(let i=db+tb-1;i>=tb;i--)if((r>>>i)&1)r^=g<<(i-tb);return(d<<tb)|r};
function codewords(bytes,ver){
  const sp=SP[ver],tot=sp[0],ecL=sp[1],bits=[];
  const push=(v,l)=>{for(let i=l-1;i>=0;i--)bits.push((v>>>i)&1)};
  push(4,4);push(bytes.length,ver<=9?8:16);bytes.forEach(b=>push(b,8));
  for(let i=0;i<4&&bits.length<tot*8;i++)bits.push(0);
  while(bits.length%8)bits.push(0);
  const d=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];d.push(b)}
  for(let p=0;d.length<tot;p++)d.push(p&1?17:236);
  const bl=[],eb=[];let o=0;
  for(let i=0;i<sp[2];i++){const sl=d.slice(o,o+sp[3]);o+=sp[3];bl.push(sl);eb.push(rsRem(sl,ecL))}
  for(let i=0;i<sp[4];i++){const sl=d.slice(o,o+sp[5]);o+=sp[5];bl.push(sl);eb.push(rsRem(sl,ecL))}
  const out=[],mx=Math.max(sp[3],sp[5]);
  for(let i=0;i<mx;i++)bl.forEach(b=>{if(i<b.length)out.push(b[i])});
  for(let i=0;i<ecL;i++)eb.forEach(b=>out.push(b[i]));
  return out;
}
const mask=(k,r,c)=>[r+c&1,r&1,c%3,(r+c)%3,((r>>1)+((c/3)|0))&1,r*c%2+r*c%3,(r*c%2+r*c%3)&1,((r+c)%2+r*c%3)&1][k]===0;
function encode(text){
  const bytes=utf8(text);let ver=1;
  while(ver<=10&&4+(ver<=9?8:16)+bytes.length*8>SP[ver][0]*8)ver++;
  if(ver>10)throw new Error("URL too long");
  const s=ver*4+17,cw=codewords(bytes,ver),al=SP[ver][6];let best=null,bs=1e9;
  for(let k=0;k<8;k++){
    const v=Array.from({length:s},()=>new Uint8Array(s)),f=Array.from({length:s},()=>new Uint8Array(s));
    const sf=(r,c,d)=>{v[r][c]=d?1:0;f[r][c]=1};
    const fd=(R,C)=>{for(let dr=-1;dr<=7;dr++)for(let dc=-1;dc<=7;dc++){const r=R+dr,c=C+dc;if(r>=0&&r<s&&c>=0&&c<s)sf(r,c,dr>=0&&dr<=6&&dc>=0&&dc<=6&&(dr===0||dr===6||dc===0||dc===6||dr>=2&&dr<=4&&dc>=2&&dc<=4))}};
    fd(0,0);fd(0,s-7);fd(s-7,0);
    for(let i=8;i<s-8;i++){sf(6,i,!(i&1));sf(i,6,!(i&1))}
    al.forEach(R=>al.forEach(C=>{if(!f[R][C])for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++)sf(R+dr,C+dc,Math.max(Math.abs(dr),Math.abs(dc))!==1)}));
    const fm=bch(k,0x537,5,10)^0x5412;
    for(let i=0;i<=5;i++)sf(8,i,(fm>>>14-i)&1);sf(8,7,(fm>>>8)&1);sf(8,8,(fm>>>7)&1);sf(7,8,(fm>>>6)&1);
    for(let i=9;i<=14;i++)sf(14-i,8,(fm>>>14-i)&1);
    for(let i=0;i<=6;i++)sf(s-1-i,8,(fm>>>14-i)&1);
    for(let i=7;i<=14;i++)sf(8,s-15+i,(fm>>>14-i)&1);sf(s-8,8,1);
    if(ver>=7){const vi=bch(ver,0x1f25,6,12);for(let i=0;i<18;i++){const b=(vi>>>i)&1,a=(i/3)|0,c=i%3;sf(s-11+c,a,b);sf(a,s-11+c,b)}}
    let bi=0,up=true;
    for(let col=s-1;col>0;col-=2){if(col===6)col--;for(let st=0;st<s;st++){const r=up?s-1-st:st;for(let j=0;j<2;j++){const c=col-j;if(f[r][c])continue;const bit=bi<cw.length*8?(cw[bi>>>3]>>>(7-(bi&7)))&1:0;bi++;v[r][c]=mask(k,r,c)?bit^1:bit}}up=!up}
    let sc=0,dark=0;
    for(let r=0;r<s;r++){let rr=1,cr=1;for(let c=0;c<s;c++){dark+=v[r][c];if(c){if(v[r][c]===v[r][c-1]){if(++rr===5)sc+=3;else if(rr>5)sc++}else rr=1;if(v[c][r]===v[c-1][r]){if(++cr===5)sc+=3;else if(cr>5)sc++}else cr=1}if(r<s-1&&c<s-1){const x=v[r][c];if(x===v[r][c+1]&&x===v[r+1][c]&&x===v[r+1][c+1])sc+=3}}}
    sc+=Math.floor(Math.abs(dark*100/(s*s)-50)/5)*10;
    if(sc<bs){bs=sc;best={size:s,vals:v}}
  }
  return best;
}
function createSVG(text,o){
  o=o||{};const m=encode(text),mg=o.margin??4,tot=m.size+mg*2,ns="http://www.w3.org/2000/svg";
  const sv=document.createElementNS(ns,"svg");sv.setAttribute("xmlns",ns);sv.setAttribute("viewBox","0 0 "+tot+" "+tot);sv.setAttribute("width",o.size||280);sv.setAttribute("height",o.size||280);sv.setAttribute("shape-rendering","crispEdges");
  const rc=document.createElementNS(ns,"rect");rc.setAttribute("width",tot);rc.setAttribute("height",tot);rc.setAttribute("fill",o.bg||"#fff");sv.append(rc);
  let d="";for(let r=0;r<m.size;r++)for(let c=0;c<m.size;c++)if(m.vals[r][c])d+="M"+(c+mg)+","+(r+mg)+"h1v1h-1z";
  const pt=document.createElementNS(ns,"path");pt.setAttribute("d",d);pt.setAttribute("fill",o.fg||"#000");sv.append(pt);return sv;
}
function createCanvas(text,o){
  o=o||{};const m=encode(text),mg=o.margin??4,tot=m.size+mg*2,sc=Math.max(1,Math.floor((o.size||512)/tot)),dim=tot*sc;
  const cv=document.createElement("canvas");cv.width=cv.height=dim;const cx=cv.getContext("2d");
  cx.fillStyle=o.bg||"#fff";cx.fillRect(0,0,dim,dim);cx.fillStyle=o.fg||"#000";
  for(let r=0;r<m.size;r++)for(let c=0;c<m.size;c++)if(m.vals[r][c])cx.fillRect((c+mg)*sc,(r+mg)*sc,sc,sc);
  return cv;
}
root.MiniQR={encode,createSVG,createCanvas};
})(typeof window!=="undefined"?window:globalThis);
