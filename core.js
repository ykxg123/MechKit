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
