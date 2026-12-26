// All lengths in mm, bearing loads in kN, speeds in rpm.
function jaw(open, stroke, part, percent) {
  const min = open - stroke * 2;
  if(min < 0 || part > open) throw RangeError("geometry");
  const wanted = stroke * percent / 100;
  const limit = (open - part) / 2;
  const travel = Math.min(wanted, limit);
  const gap = Math.max(0,limit-travel);
  return {min,travel,width:open-2*travel,gap,contact:gap<1e-9,reachable:min<=part+1e-9};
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
