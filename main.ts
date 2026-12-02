import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TH=c=>{throw{e:c}};
const EP=Date.UTC(1899,11,30),DS=(y,m,d)=>(Date.UTC(y,m-1,d)-EP)/864e5,SD=s=>new Date(EP+s*864e5);
const rc=s=>{let i=0,c=0;while(i<s.length){let h=s.charCodeAt(i);if(h<65||h>90)break;c=c*26+h-64;i++;}return[c,+s.slice(i)];};
const f15=v=>String(+v.toPrecision(15));
const num=v=>{if(typeof v==='number')return v;if(typeof v==='boolean')return v?1:0;if(v===null)return 0;let s=v.trim();if(s.endsWith('%')&&s.length>1){let t=+s.slice(0,-1);if(!isNaN(t))return t/100;}if(!s||isNaN(+s))TH('#VALUE!');return+s;};
const str=v=>typeof v==='string'?v:v===null?'':typeof v==='boolean'?(v?'TRUE':'FALSE'):f15(v);
const bol=v=>{let s=typeof v==='string'?v.trim().toLowerCase():v;return s===true||s==='true'?true:s===false||s==='false'?false:typeof v==='number'?v!==0:v===null?false:TH('#VALUE!');};
const cmpv=(a,b)=>{if(a===null)a=0;if(b===null)b=0;let x=typeof a==='number'?0:typeof a==='string'?1:2,y=typeof b==='number'?0:typeof b==='string'?1:2;if(x!==y)return x<y?-1:1;if(typeof a==='string'){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Za-z]+\$?\d+(?::\$?[A-Za-z]+\$?\d+)?)|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const RG=s=>{let p=s.replaceAll('$','').toUpperCase().split(':'),a=rc(p[0]),b=p[1]?rc(p[1]):a;return[1,a[0],a[1],b[0],b[1]];};
function parse(s){s=s.trim();let T=[],m;RX.lastIndex=0;
while(RX.lastIndex<s.length){m=RX.exec(s);if(!m)TH('#VALUE!');T.push(m[1]?[0,+m[1]]:m[2]?[0,m[2].slice(1,-1).replaceAll('""','"')]:m[3]?RG(m[3]):m[4]?[5,m[4].toUpperCase()]:[6,m[5]]);}
let i=0;const isOp=v=>{let t=T[i];return!!t&&t[0]===6&&t[1]===v;},eat=v=>{if(isOp(v)){i++;return 1;}return 0;};
function prim(){let t=T[i];if(!t)TH('#VALUE!');if(t[0]===0||t[0]===1){i++;return t;}if(t[0]===5){i++;let w=t[1];if(w==='TRUE')return[0,true];if(w==='FALSE')return[0,false];if(isOp('(')){i++;let a=[];if(!isOp(')'))for(;;){a.push(ex(1));if(!eat(','))break;}if(!eat(')'))TH('#VALUE!');return[4,w,a];}TH('#NAME?');}if(isOp('(')){i++;let e=ex(1);if(!eat(')'))TH('#VALUE!');return e;}TH('#VALUE!');}
function un(){let a;if(isOp('-')){i++;a=[3,'-',un()];}else a=prim();while(isOp('%')){i++;a=[3,'%',a];}return a;}
function ex(m){let a=un();for(;;){let t=T[i];if(!t||t[0]!==6||!(t[1]in PR)||PR[t[1]]<m)break;let o=t[1];i++;a=[2,o,a,ex(o==='^'?PR[o]:PR[o]+1)];}return a;}
let ast=ex(1);if(i<T.length)TH('#VALUE!');return ast;}
function workbook(text){const cells=new Map(),order=[];
for(let line of text.split(/\r?\n/)){if(!line)continue;let t=line.indexOf('\t'),ref=line.slice(0,t),s=line.slice(t+1),[c,r]=rc(ref);
if(s[0]==='='){let x={s:0};try{x.a=parse(s.slice(1));}catch(err){x.a=null;x.s=2;x.e=err?.e||'#VALUE!';}cells.set(r*100000+c,x);order.push(ref);}
else{let v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:isNaN(+s)?s:+s;cells.set(r*100000+c,{s:2,v});}}
const get=(c,r)=>{const x=cells.get(r*100000+c);if(!x)return null;if(x.s===1)TH('#CIRC!');if(x.s===2){if(x.e)TH(x.e);return x.v;}x.s=1;try{x.v=ev(x.a);x.e=null;}catch(err){x.v=null;x.e=err?.e||'#VALUE!';}x.s=2;if(x.e)TH(x.e);return x.v;};
const lk=(c,r,hor,n,v,t)=>{let k=-1;for(let i=0;i<n;i++){let x=get(c+(hor?i:0),r+(hor?0:i)),d=cmpv(x,v),ok=t===0?d===0:d<=0;if(ok){if(t===0)return i;k=i;}else if(t!==0)break;}return k;};
function coll(a,c){let o=[];for(let n of a){if(n[0]===1){for(let r=n[2];r<=n[4];r++)for(let q=n[1];q<=n[3];q++){let v;try{v=get(q,r);}catch(e){if(!c)throw e;continue;}if(typeof v==='number')o.push(v);}}else{let v=ev(n);if(c){if(typeof v==='number')o.push(v);else if(typeof v==='boolean')o.push(1);else if(typeof v==='string'&&v.trim()&&!isNaN(+v))o.push(1);}else o.push(num(v));}}return o;}
function B(o,a,b){if(o==='&')return str(a)+str(b);if(PR[o]===1){let c=cmpv(a,b);return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0;}a=num(a);b=num(b);if(o==='^'){if(a===0&&b===0)TH('#NUM!');if(a===0&&b<0)TH('#DIV/0!');let r=Math.pow(a,b);if(!isFinite(r))TH('#NUM!');return r;}let r=o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:b===0?TH('#DIV/0!'):a/b;if(!isFinite(r))TH('#NUM!');return r;}
const LR=(a,r)=>{let s=str(ev(a[0])),n=a.length<2?1:Math.trunc(num(ev(a[1])));if(n<0)TH('#VALUE!');return r?(n===0?'':s.slice(-n)):s.slice(0,n);};
const YM=(a,k)=>SD(Math.trunc(num(ev(a[0]))))['getUTC'+k]();
function F(n,a){switch(n){
case 'SUM':return coll(a).reduce((x,y)=>x+y,0);
case 'AVERAGE':{let x=coll(a);if(!x.length)TH('#DIV/0!');return x.reduce((p,q)=>p+q,0)/x.length;}
case 'MIN':{let x=coll(a);return x.length?Math.min(...x):0;}
case 'MAX':{let x=coll(a);return x.length?Math.max(...x):0;}
case 'COUNT':return coll(a,1).length;
case 'IF':return bol(ev(a[0]))?ev(a[1]):a.length>2?ev(a[2]):false;
case 'VLOOKUP':{let v=ev(a[0]),q=a[1],col=Math.trunc(num(ev(a[2]))),ap=a.length<4?true:!!ev(a[3]),h=q[4]-q[2]+1,w=q[3]-q[1]+1;if(col<1||col>w)TH('#REF!');let k=lk(q[1],q[2],false,h,v,ap?1:0);if(k<0)TH('#N/A');return get(q[1]+col-1,q[2]+k);}
case 'MATCH':{let v=ev(a[0]),q=a[1],t=a.length<3?1:Math.trunc(num(ev(a[2]))),h=q[4]-q[2]+1,w=q[3]-q[1]+1;if(h!==1&&w!==1)TH('#N/A');let hor=h===1,n=hor?w:h,k=lk(q[1],q[2],hor,n,v,t);if(k<0)TH('#N/A');return k+1;}
case 'INDEX':{let q=a[0],r=Math.trunc(num(ev(a[1]))),c,h=q[4]-q[2]+1,w=q[3]-q[1]+1;if(a.length<3){if(h===1){c=r;r=1;}else if(w===1)c=1;else TH('#VALUE!');}else c=Math.trunc(num(ev(a[2])));if(r<1||c<1)TH('#VALUE!');if(r>h||c>w)TH('#REF!');return get(q[1]+c-1,q[2]+r-1);}
case 'CONCAT':{let s='';for(let n of a){if(n[0]===1){for(let r=n[2];r<=n[4];r++)for(let q=n[1];q<=n[3];q++)s+=str(get(q,r));}else s+=str(ev(n));}return s;}
case 'LEFT':return LR(a,0);
case 'RIGHT':return LR(a,1);
case 'LEN':return str(ev(a[0])).length;
case 'DATE':{let y=Math.trunc(num(ev(a[0]))),m=Math.trunc(num(ev(a[1]))),d=Math.trunc(num(ev(a[2]))),t=y*12+m-1,yy=Math.floor(t/12),mm=t-yy*12+1;if(yy<1899)TH('#NUM!');let s=DS(yy,mm,d);if(s<1)TH('#NUM!');return s;}
case 'YEAR':return YM(a,'FullYear');
case 'MONTH':return YM(a,'Month')+1;
case 'DAY':return YM(a,'Date');}
TH('#NAME?');}
function ev(n){let k=n[0];if(k===0)return n[1];if(k===1){if(n[1]===n[3]&&n[2]===n[4])return get(n[1],n[2]);TH('#VALUE!');}if(k===3){let v=ev(n[2]);return n[1]==='-'?-num(v):n[1]==='%'?num(v)/100:num(v);}if(k===2)return B(n[1],ev(n[2]),ev(n[3]));return F(n[1],n[2]);}
const fmt=v=>v===null?'0':typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):String(v);
let out='';for(const ref of order){const[c,r]=rc(ref),x=cells.get(r*100000+c);try{get(c,r);}catch(_){}out+=ref+'\t'+(x.e?x.e:fmt(x.v))+'\n';}
return out;}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
