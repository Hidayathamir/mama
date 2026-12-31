import type { Mesh } from '@babylonjs/core/Meshes/mesh'
import { sites } from './config/balance.ts'
import type { Item } from './core/events.ts'

export type Shape = (color:string,x:number,y:number,z:number,w:number,h:number,d:number,round?:boolean)=>Mesh
export const glass = '#1b7f86', bulb = '#ffe9b0'
const wood = '#874b36', tile = '#d65432', cream = '#fff0bc', leaf = '#40975a'
const gold = '#ffbd38', teal = '#168481', dark = '#472b36', lawn = '#8dbd5b', young = '#77b844'

// Fixed decoration only. Nothing here blocks Mama or changes the simulation.
export function scenery(shape:Shape) {
  // Rice fields beyond the hedges
  for (const side of [-1,1]) {
    shape('#86bd8f',side*20.4,.01,-.5,13,.05,17)
    for (let row=0;row<17;row++) for (let i=0;i<4;i++)
      shape((row+i)%3?young:'#6cb04a',side*(15.95+i*3.03),.12,-8.4+row,2.7,.2,.62)
    for (const x of [14.2,20.4]) shape('#b98a55',side*x,.1,-.5,.34,.24,17)
    shape('#b98a55',side*20.4,.1,.6,12.6,.24,.34)
  }
  // Short grass and flowers. A fixed pattern keeps every visit the same.
  for (let i=0;i<64;i++) {
    const x = -12+((i*7.31)%24)
    const front = i%3!==0
    const z = front ? -2.5-((i*3.7)%2.6) : 5.9+((i*2.3)%3)
    shape(i%2?lawn:young,x,.06,z,.34,.16,.16)
    if (front && i%4===0) {
      shape(leaf,x+.3,.12,z,.05,.22,.05)
      shape([cream,gold,tile][i%3],x+.3,.27,z,.2,.16,.2,true)
    }
  }
  const palm = (x:number,z:number,lean:number)=>{
    for (let i=0;i<6;i++) shape(i%2?'#9a6a45':'#8a5a3c',x+lean*i*i*.035,.35+i*.6,z,.36,.64,.36)
    const top = x+lean*.95
    for (let i=0;i<7;i++) {
      const turn = i*Math.PI*2/7
      const frond = shape(i%2?leaf:young,top+Math.sin(turn)*.85,3.75,z+Math.cos(turn)*.85,.46,.1,1.9)
      frond.rotation.set(.38,turn,0)
    }
    for (const side of [-1,1]) shape('#9a6a45',top+side*.2,3.5,z-.24,.34,.36,.34,true)
  }
  palm(-11.7,3.2,-1)
  palm(11.8,3.8,1)
  // Banana plants between the buildings
  for (const [x,z] of [[-4.5,3.4],[4.6,3.7]]) {
    shape('#a9c46c',x,.75,z,.3,1.5,.3)
    for (let i=0;i<5;i++) {
      const turn = i*Math.PI*2/5+.4
      shape(i%2?young:'#5fa84c',x+Math.sin(turn)*.55,1.65,z+Math.cos(turn)*.55,.5,.08,1.3).rotation.set(.45,turn,0)
    }
    shape(gold,x-.2,1.25,z-.25,.24,.42,.24,true)
  }
  for (const {id,x} of sites) {
    // A worn path from the road to each step
    shape('#e8b970',x,.01,1.2,1.7,.04,.7)
    shape(lawn,x+.55,-.01,3.2,5.3,.04,4.4)
    if (id==='home') continue
    // Cloth stripes on the two stall roofs
    for (let i=-2;i<=2;i++) shape(cream,x+i*1.14,3.07,2.23,.5,.22,2.82).rotation.x = -.43
  }
  // Roof tile rows on Mama's house
  for (let i=-2;i<=2;i++) shape('#b8452a',0,3.17+i*.23,2.23+i*.5,5.72,.05,.08).rotation.x = -.43
  shape('#b8452a',0,3.68,3.45,5.8,.2,.4)
  // Laundry line beside the house
  for (const x of [3.05,5.35]) shape(wood,x,.85,1.75,.1,1.7,.1)
  shape(cream,4.2,1.62,1.75,2.3,.04,.04)
  shape(cream,3.55,1.32,1.72,.5,.56,.06)
  shape(tile,4.15,1.4,1.72,.42,.4,.06)
  shape(teal,4.8,1.25,1.72,.56,.72,.06)
  // Water jar and firewood
  shape('#a55a3c',-3.15,.42,1.75,.75,.84,.75,true)
  shape(dark,-3.15,.8,1.75,.42,.08,.42,true)
  for (let i=0;i<3;i++) shape(i%2?wood:'#9a6a45',-3.95,.14+i*.16,1.8,.8,.15,.42)
  // Market crates and sacks
  const produce = [tile,leaf,gold]
  ;[[-11.35,1.7],[-4.75,1.75]].forEach(([x,z],n)=>{
    shape(wood,x,.24,z,.95,.48,.7)
    shape('#9a6a45',x,.46,z,1,.08,.76)
    for (let i=0;i<6;i++) shape(produce[(n+(i>2?1:0))%3],x-.3+(i%3)*.3,.58,z-.15+Math.floor(i/3)*.3,.32,.28,.32,true)
  })
  shape('#d9b98a',-11.4,.36,2.7,.72,.8,.6,true)
  shape('#d9b98a',-10.95,.3,2.35,.6,.66,.5,true)
  // Street lamps
  for (const x of [-8,0,8]) {
    shape(dark,x+4,1.15,-2.35,.12,2.3,.12)
    shape(dark,x+4,2.5,-2.35,.26,.12,.26)
    shape(bulb,x+4,2.26,-2.35,.46,.42,.46,true)
  }
  // Red and white flags on the fence
  for (const x of [-11,-5.5,5.5,11]) {
    shape(wood,x,.9,-5.6,.09,1.9,.09)
    shape('#c23a32',x+.4,1.66,-5.6,.74,.24,.05)
    shape('#f7f3e6',x+.4,1.42,-5.6,.74,.24,.05)
  }
}

// Things the family bought. Each one is drawn once, beside the road.
export const furniture = (shape:Shape):Record<Item,()=>ReturnType<Shape>[]>=>({
  // Table, stools, cracker jar and a parasol at the stall
  tables:()=>[
    shape(wood,11.35,.42,1.75,.14,.84,.14), shape(tile,11.35,.86,1.75,1.2,.09,.95),
    shape(cream,11.35,.915,1.75,.5,.03,.97), shape(gold,11.6,1.06,1.85,.26,.3,.26),
    shape(tile,11.6,1.24,1.85,.28,.07,.28),
    ...[10.6,12.12].map(x=>shape(teal,x,.22,1.7,.34,.44,.34)),
    shape(wood,11.35,1.5,2,.08,2.3,.08), shape(tile,11.35,2.62,2,1.9,.16,1.5), shape(cream,11.35,2.74,2,1.1,.14,.9)
  ],
  // A small desk with books and a lamp, beside the door
  desk:()=>[
    shape(wood,1.24,.56,1.24,.86,.07,.44),
    ...[-1,1].map(side=>shape(wood,1.24+side*.36,.27,1.24,.07,.54,.36)),
    shape('#c23a32',1.02,.63,1.22,.3,.07,.24), shape(teal,1.04,.7,1.22,.28,.07,.22),
    shape(gold,1.5,.74,1.26,.07,.3,.07), shape(gold,1.46,.92,1.22,.24,.13,.22,true)
  ],
  // In front of the laundry line
  bicycle:()=>[
    ...[3.7,4.86].flatMap(x=>[shape(dark,x,.38,1.3,.72,.72,.08,true), shape(cream,x,.38,1.25,.5,.5,.08,true)]),
    shape('#c23a32',4.28,.66,1.3,.9,.09,.09), shape('#c23a32',4.2,.4,1.3,.66,.08,.08),
    shape('#c23a32',4.72,.72,1.3,.08,.7,.08), shape(dark,4.72,1.08,1.3,.12,.08,.5),
    shape('#c23a32',3.98,.7,1.3,.08,.5,.08), shape(dark,3.98,.97,1.3,.34,.1,.22),
    shape('#d9b98a',3.56,.92,1.3,.44,.34,.4)
  ],
  // A red banner and a full glass case
  chicken:()=>[
    shape(wood,5.2,1.1,1.3,.09,2.2,.09), shape('#c23a32',5.2,1.6,1.22,.74,1.05,.05),
    shape(gold,5.2,1.7,1.18,.4,.36,.05,true), shape(cream,5.2,1.32,1.18,.1,.26,.05),
    ...[0,1,2].map(i=>shape('#c9772b',6.2+i*.34,1.66,1.75,.3,.26,.34,true)), shape(cream,6.54,1.5,1.75,1.1,.06,.5)
  ],
  // Open on the window sill
  laptop:()=>[
    shape(wood,1.48,.86,1.27,.9,.06,.36), shape(dark,1.48,.91,1.24,.5,.04,.28),
    shape(dark,1.48,1.09,1.38,.5,.34,.04), shape('#9fd8e8',1.48,1.09,1.35,.42,.26,.03), shape(cream,1.86,.95,1.24,.14,.14,.14)
  ],
  // Flower boxes, a new awning and lights along the roof
  house:()=>[
    ...[-1.48,1.48].flatMap(x=>[shape(cream,x,.72,1.25,1.2,.2,.24),
      ...[-.4,0,.4].map((d,i)=>shape([tile,gold,'#d9709a'][i],x+d,.9,1.22,.26,.24,.24,true))]),
    shape(teal,0,2.42,1.2,1.7,.1,.38), shape(cream,0,2.34,1.05,1.7,.1,.06),
    ...[-2.4,-1.6,-.8,.8,1.6,2.4].map(x=>shape(gold,x,2.5,1.06,.16,.18,.16,true))
  ],
  // A savings chest beside the house
  capital:()=>[
    shape(wood,2.78,.3,1.3,.5,.5,.4), shape('#9a6a45',2.78,.6,1.3,.54,.14,.44), shape(gold,2.78,.46,1.09,.14,.18,.04),
    shape(gold,2.66,.71,1.28,.18,.08,.18,true), shape(gold,2.86,.71,1.32,.18,.08,.18,true)
  ]
})
