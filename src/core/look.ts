export type Part = readonly [color:string,x:number,y:number,z:number,w:number,h:number,d:number,round?:boolean]

const skin = '#dc925d', hair = '#472b36', white = '#f7f3e6', shoe = '#38292b'
// School uniforms, then everyday clothes for university.
const outfits = [
  {until:6, top:white, bottom:'#c23a32', tie:'#c23a32', shorts:true},
  {until:9, top:white, bottom:'#2b4a7d', tie:'#2b4a7d', shorts:false},
  {until:12, top:white, bottom:'#8d929b', tie:'#8d929b', shorts:false},
  {until:16, top:'#168481', bottom:'#35456b', tie:'', shorts:false}
]
export const lastYear = 16
// The separate scenarios have no school calendar. They keep one age.
export const defaultYear = 4

export function childHeight(year:number) {
  return 1.35+.85*(Math.min(lastYear,Math.max(1,year))-1)/(lastYear-1)
}

// Build the child facing the street, with the feet on the ground at zero.
export function childLook(year:number):Part[] {
  const outfit = outfits.find(o=>year<=o.until) ?? outfits.at(-1)!
  const height = childHeight(year)
  const age = (height-1.35)/.85
  const head = .6+.1*age
  const chin = height-head-.05
  const hip = chin*(.42+.06*age)
  const wide = .46+.18*age
  const deep = .34+.1*age
  const face = height-.05-head/2
  const chest = chin+.06-hip
  const parts:Part[] = [
    [outfit.top,0,hip+chest/2,0,wide,chest,deep],
    [skin,0,face,0,head,head,head,true],
    [hair,0,face+head*.3,.06,head*1.08,head*.66,head*1.08,true]
  ]
  if (outfit.tie) parts.push([outfit.tie,0,chin-chest*.3,-deep/2-.01,.09,chest*.5,.04])
  for (const side of [-1,1]) {
    const leg = side*wide*.27
    const cuff = outfit.shorts ? hip*.68 : .12
    parts.push(
      [outfit.bottom,leg,(hip+cuff)/2+.02,0,wide*.48,hip-cuff+.06,deep*.92],
      [shoe,leg,.07,-.04,wide*.4,.14,deep*.85,true],
      // Bag straps
      [hair,side*wide*.3,hip+chest*.62,-deep/2-.005,.07,chest*.76,.03],
      [skin,side*(wide/2+.05),hip+chest*.42,-.02,.13,chest*.95,.17,true],
      [outfit.top,side*(wide/2+.04),hip+chest*.75,0,.17,chest*.45,.24,true],
      [hair,side*head*.19,face-.01,-head*.46,.065,.09,.06,true]
    )
    if (outfit.shorts) parts.push([skin,leg,cuff*.6,0,wide*.27,cuff,deep*.5])
  }
  return parts
}
