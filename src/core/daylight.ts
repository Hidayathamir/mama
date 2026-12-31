type Rgb = readonly [number,number,number]
type Light = {minute:number, sun:Rgb, shade:Rgb, lamps:number}

const night = {sun:[.6,.66,.95], shade:[.27,.3,.48], lamps:1} as const
const noon = {sun:[1,1,1], shade:[.43,.34,.3], lamps:0} as const
const times:readonly Light[] = [
  {minute:0,...night}, {minute:290,...night},
  {minute:345,sun:[1,.8,.7],shade:[.42,.34,.42],lamps:.5},
  {minute:420,...noon}, {minute:960,...noon},
  {minute:1050,sun:[1,.84,.62],shade:[.46,.33,.32],lamps:.2},
  {minute:1100,sun:[.86,.68,.8],shade:[.36,.29,.42],lamps:.8},
  {minute:1160,...night}, {minute:1440,...night}
]
const mix = (a:number,b:number,part:number)=>a+(b-a)*part

// Blend between fixed moments. Night stays bright enough to play.
export function daylight(minute:number):Omit<Light,'minute'> {
  const next = Math.max(1,times.findIndex(time=>time.minute>=minute))
  const a = times[next-1], b = times[next]
  const part = Math.min(1,Math.max(0,(minute-a.minute)/(b.minute-a.minute)))
  const blend = (x:Rgb,y:Rgb):Rgb=>[mix(x[0],y[0],part),mix(x[1],y[1],part),mix(x[2],y[2],part)]
  return {sun:blend(a.sun,b.sun),shade:blend(a.shade,b.shade),lamps:mix(a.lamps,b.lamps,part)}
}
