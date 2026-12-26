// All lengths in mm, bearing loads in kN, speeds in rpm.
function jaw(open, stroke, part, percent, offset=0, floating=0) {
  const min = open - stroke * 2;
  const half = (open - part) / 2;
  const eps = 1e-9;
  if (![open,stroke,part,percent,offset].every(Number.isFinite) ||
      part<=0 || stroke<0 || min<0 || half<0 || percent<0 || percent>100 ||
      Math.abs(offset)>half+eps) throw RangeError("geometry");
  // At first touch a fixed workpiece blocks both fingers. A free part
  // follows the near jaw until it is centered between the fingers.
  const first = Math.max(0,half-Math.abs(offset));
  const limit = floating ? half : first;
  const travel = Math.min(stroke*percent/100,limit);
  const free = half-travel;
  const center = floating ? Math.sign(offset)*Math.min(Math.abs(offset),free) : offset;
  const clean = g=>g<eps?0:g;
  const left=clean(free+center), right=clean(free-center);
  return {min,travel,width:open-2*travel,gap:Math.min(left,right),left,right,center,first,
    contact:left===0 || right===0, both:left===0 && right===0,
    reachable:stroke+eps>=first, required:half,
    canClose:(floating || Math.abs(offset)<eps) && stroke+eps>=half};
}
function gear(m,z1,z2) {
  return [m*z1,m*z2,m*(z1+z2)/2,z2/z1,m*(z1+2),m*(z1-2.5),Math.PI*m];
}
function life(C,P,n,p) {
  const L = (C/P)**p;
  return [L,L*1e6/(60*n)];
}
function convert(v,a,b){ return v*a/b; }
if(typeof module!=='undefined') module.exports={jaw,gear,life,convert};

// ISO 4017 coarse series: diameter, pitch, width across flats, nominal head height (mm).
const bolts=[[3,.5,5.5,2],[4,.7,7,2.8],[5,.8,8,3.5],[6,1,10,4],[8,1.25,13,5.3],[10,1.5,16,6.4],[12,1.75,18,7.5],[14,2,21,8.8],[16,2,24,10],[18,2.5,27,11.5],[20,2.5,30,12.5],[22,2.5,34,14],[24,3,36,15]];
const grades=['f7','h6','n6','p6'];
// ISO 286 deviations in micrometres. Diameter intervals (lower, upper].
function fit(d,k){
 const i=[6,10,18,30,50].findIndex(n=>d<=n);
 if(!(d>3)||i<0||!grades.includes(k))throw RangeError('fit');
 const H=[12,15,18,21,25][i],it6=[8,9,11,13,16][i];
 const lo={f7:-[10,13,16,20,25][i]-H,h6:-it6,n6:[8,10,12,15,17][i],p6:[12,15,18,22,26][i]}[k];
 const hi=lo+(k==='f7'?H:it6);
 return {H,lo,hi,min:0-hi,max:H-lo,kind:hi<=0?0:lo>=H?2:1};
}
function speeds(z,w,rpm){return -rpm*z/w}
if(typeof module!=='undefined') Object.assign(module.exports,{bolts,grades,fit,speeds});
