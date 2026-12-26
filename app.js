const $=q=>document.querySelector(q);
let gearAngle=0;
let en=false,tab=0,timer,category=0;
const t=s=>s.split('|')[+en]||s.split('|')[0];
const icons=['M3 4H21V10H3Z M5 10V20H9V16H7 M19 10V20H15V16H17','M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12','M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 4V5M12 19V20M4 12H5M19 12H20','M3 7H21L16 2M21 17H3L8 22','M12 2V16M6 10L12 16L18 10M3 16V21H21V16','M3 4V10H9M3 10A9 9 0 1 1 5 18','M3 7H21M3 17H21M8 4V10M16 14V20','M6 3L20 12L6 21Z'];
function icon(i){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'}
const names=['平行夹爪|Gripper','直齿轮|Gears','轴承寿命|Bearings','单位换算|Units'];
const titles=['平行夹爪运动仿真|Parallel gripper','直齿圆柱齿轮副|Spur gear pair','轴承基本额定寿命|Basic bearing life','机械单位换算|Unit converter'];
const desc=['调节夹爪行程，观察两侧同步闭合与工件接触。|Explore synchronized travel and workpiece contact.','标准 20° 压力角 · 外啮合 · 全齿高 · 零变位|20° pressure angle · external · full depth · zero shift','恒定转速与载荷 · 90% 可靠度|Constant speed and load · 90% reliability','选择物理量与单位，实时查看换算过程。|Select a quantity and units for a live conversion.'];
names.push('六角螺栓|Bolts','孔轴配合|Fits');
titles.push('六角头全螺纹螺栓|Hex head fasteners','孔轴公差与配合|Limits and fits');
desc.push('ISO 4017 · 公制粗牙 · 13 种规格|ISO 4017 · Metric coarse · 13 sizes','ISO 286 · H7 基孔制 · 3 < D ≤ 50 mm|ISO 286 · H7 hole basis · 3 < D ≤ 50 mm');
icons.push('M3 7L9 4L15 7V14L9 17L3 14Z M15 8H22V13H15M18 8V13','M3 4V20M21 4V20M3 12H21M7 9L4 12L7 15M17 9L20 12L17 15');
const units=[
 ['长度|Length',{mm:1,cm:10,m:1000,in:25.4,ft:304.8}],
 ['力|Force',{N:1,kN:1000,kgf:9.80665,lbf:4.4482216152605}],
 ['扭矩|Torque',{'N·m':1,'N·mm':.001,'kgf·cm':.0980665,'lbf·ft':1.3558179483314}],
 ['压力|Pressure',{MPa:1,Pa:1e-6,kPa:.001,bar:.1,psi:.006894757293168}],
 ['转速|Speed',{rpm:1,'rad/s':30/Math.PI,Hz:60}]
];
function fields(){
 const list=Object.keys(units[category][1]);
 return [
 [['最大开口 W|Max opening W',100,'mm',1,500],['单侧最大行程 S|Stroke per jaw S',40,'mm',0,250],['工件宽度 B|Part width B',40,'mm',1,500],['闭合指令 u|Close command u',35,'% range',0,100],['初始偏心 e（右为正）|Offset e (+ right)',0,'mm',-250,250],['工件约束|Workpiece',0,['固定工件|Fixed','自由滑动|Free sliding']]],
 [['模数 m|Module m',2,'mm',.1,50],['主动轮齿数 z₁|Driver teeth z₁',20,'',18,120],['从动轮齿数 z₂|Driven teeth z₂',32,'',18,120],['主动轮转速 n₁|Driver speed',120,'rpm',1,10000]],
 [['轴承类型|Bearing type',0,['球轴承|Ball','滚子轴承|Roller']],['基本额定动载荷 C|Dynamic rating C',20,'kN',.001,100000],['当量动载荷 P|Equivalent load P',4,'kN',.001,100000],['转速 n|Speed n',1500,'rpm',.01,1e6]],
 [['物理量|Quantity',category,units.map(x=>x[0])],['输入值|Value',1,'',-1e12,1e12],['原单位|From',0,list],['目标单位|To',1,list]],
 [['公称规格|Thread size',5,bolts.map(b=>'M'+b[0])]],
 [['公称直径 D|Basic diameter',20,'mm',3,50],['孔 / 轴|Hole / shaft',1,grades.map(g=>'H7 / '+g)]]
 ][tab]
}
const memory=[];
function values(){return Array.from(document.querySelectorAll('#inputs input,#inputs select'),el=>el.value)}
function mount(){
 $('#save').textContent=t('＋ 保存本次计算|＋ Save calculation');
 $('#notice').textContent='';
 renderLog();
 stop();
 document.documentElement.lang=en?'en':'zh-CN';
 $('#lang').textContent=en?'中文':'EN';
 $('#print').innerHTML=icon(4)+t('导出报告|Print / PDF');
 $('#reset').innerHTML=icon(5)+t('重置|Reset');
 $('nav').innerHTML=names.map((n,i)=>'<button class="'+(tab===i?'on':'')+'" onclick="change('+i+')">'+icon([0,1,2,3,8,9][i])+t(n)+'</button>').join('');
 $('h1').textContent=t(titles[tab]);$('#desc').textContent=t(desc[tab]);
 $('h2').innerHTML=icon(6)+t('输入参数|Parameters');
 $('summary').textContent=t('计算过程与假设|Calculation & assumptions');
 $('footer').textContent=t('教学与初步估算用。示意图不可用于加工，实际设计须按工况与厂家数据校核。|Educational estimates only. Diagrams are schematic. Verify against real conditions and manufacturer data.');
 $('#inputs').innerHTML=fields().map(([name,v,u,min,max],i)=>{
 const x=memory[tab]?.[i]??v,range=u==='% range';
 return '<label>'+t(name)+(range?'<output></output>':'')+'<div>'+(Array.isArray(u)?
 '<select>'+u.map((a,k)=>'<option value="'+k+'" '+(+x===k?'selected':'')+'>'+t(a)+'</option>').join('')+'</select>':
 '<input required type="'+(range?'range':'number')+'" min="'+min+'" max="'+max+'" step="'+(range||tab===1&&i?1:'any')+'" value="'+x+'">'+(range?'':'<span>'+u+'</span>'))+'</div></label>'
 }).join('');
 $('#action').innerHTML=tab>1?'':'<button id="play" onclick="play()"></button>';
 draw()
}
function change(i){memory[tab]=values();tab=i;mount()}
function stop(){clearInterval(timer);timer=null;if($('#play'))$('#play').innerHTML=icon(7)+t('播放仿真|Play motion')}
function play(){
 if(timer)return stop();
 if(tab===1){
   const [m,z,w,n]=values().map(Number);
   const base=gearAngle,start=performance.now(), factor=Math.min(1,200/(z*n));
   const rotors=['#driver','#driven'].map($);
   timer=setInterval(()=>{
     const angle=base+(performance.now()-start)*.006*n*factor;
     gearAngle=angle;
     rotors.forEach((el,j)=>el.setAttribute('transform','rotate('+(j?-angle*z/w:angle)+' '+el.getAttribute('data-x')+' 174)'));
   },25);
   $('#play').textContent=t('Ⅱ 暂停 · 慢速示意|Ⅱ Pause · scaled');
   return;
 }
 let slider=$('input[type=range]'),direction=+slider.value>=100?-1:1;
 timer=setInterval(()=>{slider.value=+slider.value+direction;if(+slider.value%100===0)direction*=-1;draw()},32);
 $('#play').textContent=t('Ⅱ　暂停仿真|Ⅱ　Pause')
}
$('#inputs').oninput=e=>{
 stop();
 if(tab===3&&e.target===$('select')){category=+e.target.value;memory[3]=[category,values()[1],0,1];mount()}else draw()
};
$('#reset').onclick=()=>{memory[tab]=null;if(tab===3)category=0;mount()};
$('#lang').onclick=()=>{en=!en;change(tab)};
function report(){stop();$('details').open=true}
$('#print').onclick=()=>{report();window.print()};
window.onbeforeprint=report;
const f=v=>Math.abs(v)>=1e7||v!==0&&Math.abs(v)<.001?v.toExponential(4):String(+v.toFixed(6));
const teal='#7bf1d9',gold='#ffb664';
const text=(x,y,s,color=teal,size=17)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-family="monospace" font-size="'+size+'" fill="'+color+'">'+s+'</text>';
const rect=(x,y,w,h,c,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const circle=(x,y,r,c,stroke='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const bolt=(x,y)=>circle(x,y,8,'#233749','#e3edf4')+circle(x,y,5,'#435d70')+rect(x-3,y-2,6,4,'#101e27');
function frame(svg,state,metrics,math){
 current=metrics;
 $('#scene').innerHTML='<div class="tag">MK / 0'+(tab+1)+'　'+t(names[tab])+'</div><div class="state">● '+state+'</div><svg viewBox="0 0 720 370" role="img" aria-label="'+t(titles[tab])+'"><defs><linearGradient id="steel" x2="0" y2="1"><stop stop-color="#eff7ff"/><stop offset=".09" stop-color="#bccdd9"/><stop offset=".93" stop-color="#819aae"/><stop offset="1" stop-color="#526e82"/></linearGradient><pattern id="hatch" patternUnits="userSpaceOnUse" width="9" height="9"><path d="M0 9L9 0" stroke="#9e5511" opacity=".4"/></pattern></defs>'+svg+'</svg>';
 $('#metrics').innerHTML=metrics.map(([label,v,u])=>'<article>'+t(label)+'<b>'+f(v)+' <em>'+u+'</em></b></article>').join('');
 $('#math').innerHTML=math
}
const eq=s=>'<code>'+s+'</code>';
function gripper(W,S,B,u,e,free){
 const a=jaw(W,S,B,u,e,free),scale=320/W,r=a.width*scale/2,b=B*scale/2;
 const c=360+a.center*scale;
 const status=!a.reachable?t('行程不足|Short stroke'):a.both?t('双侧已接触|Both contact'):
   a.left===0?t('左爪接触|Left contact'):a.right===0?t('右爪接触|Right contact'):t('未接触|Clear');
 let svg='<path d="M360 36V355" stroke="#668394" stroke-dasharray="6 6"/>'+rect(300,39,120,31,'#688196',6)+rect(313,44,94,16,'#2a4154')+rect(107,65,506,94,'#081724',12)+rect(110,59,500,94,'url(#steel)',10)+rect(124,75,472,48,'#334d62',5)+rect(139,87,442,22,'#142638')+rect(146,93,428,5,'#8299aa')+rect(137,132,446,8,'#607687')+bolt(123,134)+bolt(597,134);
 for(let i=0;i<41;i++)svg+=rect(160+i*10,63,1,i%5?5:9,'#53687c',0);
 svg+=rect(c-b,231,2*b,55,gold,2)+rect(c-b,231,2*b,55,'url(#hatch)');
 for(const k of [-1,1]){
 svg+='<g transform="translate('+(360+k*r)+' 0) scale('+k+' 1)">'+rect(0,81,70,88,'#213749',5)+rect(2,79,66,85,'#398d91',6)+rect(6,82,58,76,'#54bcb6',4)+bolt(20,101)+bolt(50,101)+'<path d="M8 124H62V199L38 226V289H8Z" fill="url(#steel)" stroke="#435967" stroke-width="2"/>'+bolt(35,145)+bolt(35,180)+rect(0,223,12,66,(k<0?a.left:a.right)===0?teal:'#486072',2);
 for(let j=0;j<8;j++)svg+=rect(1,227+j*8,9,2,'#172d3e');
 svg+='<path d="M0 292V333M0 317H67M0 317l9 -4v8Z" fill="'+teal+'" stroke="'+teal+'"/>';
 if(!a.both&&(!a.contact||free)&&a.travel<S)svg+='<path d="M100 189H75l9 -8M75 189l9 8" stroke="'+teal+'" fill="none" stroke-width="3"/>';
 svg+='</g>'
 }
 svg+='<path stroke="'+teal+'" d="M'+(360-r)+' 317h'+2*r+'"/>'+rect(275,303,170,28,'#152d3f')+text(360,323,f(a.width)+' mm')+text(360,213,'B = '+f(B)+' mm',gold,15);
 for (const [x,side,g] of [[84,'左|L',a.left],[636,'右|R',a.right]]) {
   svg+=text(x,264,t(side)+' '+f(g)+' mm',g===0?teal:'#dbe7ee',15);
 }
 if(e!==0){
   const start=360+e*scale;
   svg+='<path d="M'+start+' 220v78" stroke="#ffd599" stroke-dasharray="3 3"/>';
   svg+=circle(c,258,4,'#74441b','#fff');
 }
 const firstCmd=a.first<1e-9?'0%':!a.reachable?t('超出行程|Out of range'):f(Math.min(100,100*a.first/S))+'%';
 const hint=!free && e!==0 ? t('固定偏心件会挡住同步运动。先将工件居中，或切换到自由滑动模型。|A fixed offset blocks synchronized closure. Center the part or try free sliding.'):
   !a.canClose?t('双侧接触所需单侧行程至少为 |Minimum stroke per jaw for both contacts is ')+f(a.required)+' mm.':
   t('当前行程可实现双侧接触。|Both contacts are reachable.');
 frame(svg,status,[['实际开口|Opening',a.width,'mm'],['单侧位移|Jaw travel',a.travel,'mm'],['左侧间隙|Left gap',a.left,'mm'],['右侧间隙|Right gap',a.right,'mm'],['当前偏心|Offset',a.center,'mm'],['最小空载开口|Min opening',a.min,'mm']],
 '<strong class="hint">'+hint+'</strong>'+
 t('首次接触指令|First contact command')+' '+firstCmd+' · '+t('首次接触行程|Travel to contact')+' '+eq('x₁ = (W − B)/2 − |e| = '+f(a.first)+' mm')+
 '<br>'+eq('x = min(S × u / 100, '+(free?'(W − B)/2':'x₁')+') = '+f(a.travel)+' mm')+
 eq('D = W − 2x = '+f(a.width)+' mm')+
 eq('h = (D − B)/2')+eq(free?'c = sign(e) × min(|e|, h)':'c = e')+eq('gL = h + c')+eq('gR = h − c')+
 '<br>'+t('橙色虚线标初始偏心位置，圆点标当前中心（偏心时显示）。自由滑动假设无摩擦、无惯性。每帧从初始位置计算，回程仅作反向演示。接触不代表夹持力足够。|For offset parts the dashed line marks initial center and the dot shows current center. Free sliding neglects friction and inertia. Each frame starts from initial conditions. Reverse playback is illustrative. Contact does not imply sufficient force.'))
}
function gears(m,z,w,n){
 gearAngle=0;
 const [d,e,a,i,da,df,p]=gear(m,z,w),s=Math.min(247/(Math.max(z,w)+2),610/(z+w+2));
 let svg='';
 for(const [count,x,shift,color,id] of [[z,360-w*s/2,0,teal,'driver'],[w,360+z*s/2,Math.PI-Math.PI/w,'#c9dbe8','driven']]){
 const r=count*s/2;
 let points=[];
 for(let j=0;j<count;j++)for(const [offset,h] of [[-.5,-1.25],[-.35,-1.25],[-.15,1],[.15,1],[.35,-1.25]]){
 const ang=(j+offset)*2*Math.PI/count+shift;
 points.push((x+(r+s*h)*Math.cos(ang))+','+(174+(r+s*h)*Math.sin(ang)))
 }
 svg+='<g id="'+id+'" data-x="'+x+'"><polygon points="'+points.join(' ')+'" fill="'+color+'"/>'+circle(x,174,r*.67,'#203e52')+circle(x,174,r*.36,color)+circle(x,174,r*.23,'#142738')+'<g stroke-dasharray="4 3">'+circle(x,174,r,'none','#0a6774')+'</g>'+circle(x,174-r*.51,Math.max(2,r*.075),gold)+'</g>'+text(id==='driver'?170:550,336,'z = '+count+'   '+f(id==='driver'?n:speeds(z,w,n))+' rpm',color,15)
 }
 frame(svg,t('齿形示意|Schematic'),[['分度圆 d₁|Pitch Ø₁',d,'mm'],['分度圆 d₂|Pitch Ø₂',e,'mm'],['中心距 a|Center distance',a,'mm'],['速比 i|Speed ratio',i,''],['主动轮|Driver',n,'rpm'],['从动轮|Driven',speeds(z,w,n),'rpm']],
 eq('n₂ = −n₁ × z₁ / z₂')+t('负号表示反转，动画按比例降速。|Negative indicates reverse rotation. Playback is scaled.')+'<br>'+eq('d = mz')+eq('a = (d₁ + d₂) / 2 = '+f(a)+' mm')+eq('i = z₂ / z₁ = '+f(i))+eq('p = πm = '+f(p)+' mm')+'<br>'+t('主动轮齿顶圆和齿根圆直径|Driver tip and root diameters')+' '+eq('dₐ₁ = m(z₁ + 2) = '+f(da)+' mm')+eq('df₁ = m(z₁ − 2.5) = '+f(df)+' mm')+'<br>'+t('图中齿形为简化轮廓，不是渐开线加工图。|Simplified teeth, unsuitable for manufacturing.'))
}
function bearing(type,C,P,n){
 const p=type?10/3:3,[L,h]=life(C,P,n,p);
 let svg=circle(360,182,116,'#132536','#adc3d1',24)+circle(360,182,55,'none','#adc3d1',22);
 for(let i=0;i<12;i++){
 svg+='<g transform="translate(360 182) rotate('+i*30+')">'+(type?rect(-15,-103,30,36,'url(#steel)'):circle(0,-85,18,'url(#steel)'))+'</g>'
 }
 svg+=text(360,189,'L₁₀',teal,23)+text(360,348,'P / C = '+f(P/C*100)+' %',gold);
 frame(svg,t(P>=C?'载荷偏高|High load':fields()[0][2][type]),[['额定寿命 L₁₀|Basic life',L,t('百万转|Mrev')],['额定寿命 L₁₀h|Life in hours',h,'h'],['寿命指数 p|Exponent',p,'']],
 eq('L₁₀ = ('+C+' / '+P+')^'+(type?'(10/3)':'3')+' = '+f(L))+eq('L₁₀h = L₁₀ × 10⁶ / (60 × '+n+') = '+f(h)+' h')+'<br>'+t('P 为已知当量动载荷。未考虑润滑、污染与冲击。请核对厂家适用负载范围，勿将寿命估算当作更换周期。|Use known equivalent dynamic load. Lubrication, contamination and shock excluded. Verify load limits. Not a replacement interval.'))
}
function conversion(k,v,i,j){
 const table=units[k][1],keys=Object.keys(table),a=keys[i],b=keys[j],factor=table[a]/table[b],ans=convert(v,table[a],table[b]);
 frame(text(360,116,f(v)+' '+a,'#d6e8ef',32)+text(360,180,'↓',gold,40)+text(360,255,f(ans)+' '+b,teal,42),t(units[k][0]),[['换算结果|Result',ans,b],['换算系数|Multiplier',factor,'']],eq(f(v)+' × '+f(factor)+' ≈ '+f(ans)+' '+b)+'<br>'+t('基准单位|Base unit')+' '+keys[0]+' · '+t('换算使用未舍入系数。|Computed with unrounded factors.'))
}
function draw(){
 const inputs=Array.from(document.querySelectorAll('#inputs input,#inputs select'));
 if(!tab){$('output').textContent=inputs[3].value+'%';if(!timer)stop()}
 let message='';
 const bad=inputs.findIndex(x=>!x.validity.valid);
 if(bad>=0){
 const [label,,,lo,hi]=fields()[bad];
 message=t(label)+' · '+t('请输入|Enter')+' '+lo+' – '+hi+(tab===1&&bad?t(' 的整数| (integer)'):'')
 }
 const args=values().map(Number);
 if(!tab&&!message){
 if(Math.abs(args[4])>(args[0]-args[2])/2+1e-9)message=t("工件超出开口，偏心绝对值上限为 |Offset exceeds available clearance. Maximum magnitude ")+f(Math.max(0,(args[0]-args[2])/2))+" mm";
 if(2*args[1]>args[0])message=t('单侧行程不能超过最大开口的一半。|Each stroke must be at most half the opening.')
 else if(args[2]>args[0])message=t('工件比最大开口更宽，无法放入。|Workpiece exceeds maximum opening.')
 }
 if(tab===5&&args[0]<=3)message=t('直径必须大于 3 mm|Diameter must exceed 3 mm');
 $('#save').disabled=$('#print').disabled=!!message;
 if($('#play'))$('#play').disabled=!!message;
 if(message){
 stop();$('#scene').innerHTML='<div class="warn" role="alert">'+message+'</div>';$('#metrics').textContent='—';$('#math').textContent=message;return
 }
 ;[gripper,gears,bearing,conversion,boltView,fitView][tab](...args)
}

function boltView(idx){
 const [d,P,s,k]=bolts[idx],step=116*P/d;
 let svg='<polygon points="92,178 138,98 230,98 276,178 230,258 138,258" fill="url(#steel)" stroke="#eefbff" stroke-width="2"/>'+
 circle(184,178,74,'none','#607c91',2)+text(184,185,'M'+d,'#193345',24)+
 rect(335,98,160,Math.round(116*k/d),'url(#steel)',6);
 const y=98+Math.round(116*k/d);
 svg+=rect(357,y,116,302-y,'url(#steel)',5);
 for(let h=y+4;h<299-step/2;h+=step)svg+='<path stroke="#496379" stroke-width="2" d="M357 '+h+'l116 '+step/2+'"/>';
 svg+='<path stroke="'+teal+'" fill="none" d="M138 98H55V258H138M495 98H524V'+y+'H495M357 309V320H473V309"/>'+
 text(184,294,'s = '+s+' mm')+text(600,104,'k = '+k+' mm')+text(600,225,'P = '+P+' mm',gold)+text(415,345,'Ø '+d+' mm');
 frame(svg,'ISO 4017',[['公称直径 d|Diameter',d,'mm'],['螺距 P|Pitch',P,'mm'],['对边宽 s|Across flats',s,'mm'],['公称头高 k|Head height',k,'mm']],
 eq('M'+d+' × '+P)+t('此处标注直径与螺距，未指定长度。对边宽按公称最大值列出。图示不代表实际长度。|Diameter and pitch only. Across flats is nominal maximum. Length is illustrative.')+'<br><a href="https://lz-engineering.com/engineering-center/iso-4017/" target="_blank" rel="noopener">ISO 4017 · LZ Engineering ↗</a>')
}
function fitView(D,j){
 const grade=grades[j],{H,lo,hi,min,max,kind}=fit(D,grade);
 const top=Math.max(H,hi),bottom=Math.min(0,lo),y=v=>95+175*(top-v)/(top-bottom);
 const sign=n=>n>0?'+'+n:String(n);
 let svg=rect(82,y(0),565,1,'#aec0d0',0)+text(53,y(0)+5,'0','#c2d5dd');
 for(const [a,b,x,label,color] of [[0,H,240,'H7',teal],[lo,hi,480,grade,gold]]){
   svg+=rect(x-85,y(b),170,y(a)-y(b),color,4)+text(x,y(b)-12,sign(b)+' µm',color)+text(x,y(a)+25,sign(a)+' µm',color)+text(x,340,label,color,21);
 }
 const status=t(['间隙配合|Clearance','过渡配合|Transition','过盈配合|Interference'][kind]);
 frame(svg,status,[['孔下限|Hole min',D,'mm'],['孔上限|Hole max',D+H/1000,'mm'],['最小差值|Min gap',min,'µm'],['轴下限|Shaft min',D+lo/1000,'mm'],['轴上限|Shaft max',D+hi/1000,'mm'],['最大差值|Max gap',max,'µm']],
 '<strong class="hint">Ø'+f(D)+' H7/'+grade+' · '+status+'</strong>'+eq('Δmin = 0 − ('+hi+') = '+min+' µm')+eq('Δmax = '+H+' − ('+lo+') = '+max+' µm')+'<br>'+t('差值为孔径减轴径，负值表示过盈。公差带图以公称直径为零线。|Hole minus shaft. Negative values indicate interference. Zero is the basic diameter.')+' <a href="https://www.elesa-ganter.nl/static/uploads-cms2/DIN_ISO_286_ISO_Fundamental_Tolerances_EN.pdf" target="_blank" rel="noopener">ISO 286 · Elesa+Ganter ↗</a>')
}
const key='mechkit.history.v3';
let current=[],records=[];
try{
 const data=JSON.parse(localStorage.getItem(key)||'[]');
 records=data.filter(r=>Number.isInteger(r.tab)&&r.tab>=0&&r.tab<6&&Array.isArray(r.v)&&r.v.every(Number.isFinite)&&Number.isFinite(r.date)&&typeof r.summary==='string'&&Number.isInteger(r.cat)&&r.cat>=0&&r.cat<units.length).slice(0,30)
}catch{}
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function renderLog(){
 $('#past').textContent=t('历史|History')+' ('+records.length+')';
 $('#log').innerHTML='<p>'+t('仅在本机保留最近 30 条。点击记录恢复参数。|Last 30 on this device. Select to restore inputs.')+'</p>'+records.map((r,i)=>
 '<div class="flex"><button class="entry" onclick="restore('+i+')">'+t(names[r.tab])+' · '+new Date(r.date).toLocaleString(en?'en-GB':'zh-CN')+'<br>'+escapeText(r.summary)+'</button><button onclick="removeRecord('+i+')">'+t('删除|Delete')+'</button></div>').join('')
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(records));$('#notice').textContent=t('已更新本机历史|Local history updated')}
 catch{$('#notice').textContent=t('本机存储不可用，仅当前页面保留|Page only. Storage unavailable')}
 renderLog()
}
$('#save').onclick=()=>{
 stop();
 if($('#save').disabled)return;
 const v=values().map(Number);
 const summary=(tab===5?'Ø'+v[0]+' H7/'+grades[v[1]]+' · ':tab===4?'M'+bolts[v[0]][0]+' · ':'')+current.map(([name,n,u])=>t(name)+' '+f(n)+' '+u).join(' · ');
 records.unshift({tab,cat:category,v,date:Date.now(),summary});
 records.length=Math.min(30,records.length);
 persist()
};
function removeRecord(i){records.splice(i,1);persist()}
function restore(i){
 const r=records[i];memory[tab]=values();tab=r.tab;
 if(tab===3)category=r.cat;
 memory[tab]=r.v.slice();$('#log').hidden=true;mount()
}
$('#past').onclick=()=>{stop();$('#log').hidden=!$('#log').hidden};
mount()
