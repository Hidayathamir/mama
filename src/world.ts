import { Scene } from '@babylonjs/core/scene'
import type { Engine } from '@babylonjs/core/Engines/engine'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer'
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder'
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { texts } from './config/texts.ts'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { frontage, sites, width } from './config/balance.ts'
import { childLook } from './core/look.ts'
import { daylight } from './core/daylight.ts'
import type { Point } from './core/map.ts'
import type { Item } from './core/events.ts'
import { bulb, furniture, glass, scenery } from './scenery.ts'

type View = {items:readonly Item[], nenek:boolean, open:boolean, year:number, minute:number, visitors:number, sold:number, food:number}
// The camera shows this many units above and below the middle.
const view = 5.7
const camera = {y:14.8, z:-14}
const clothes = [['#7a4b8c','#35456b'],['#3f8f6b','#8a5a3c'],['#d98a3d','#472b36']]

// Pixels on the page for a point just above the entrance of a building.
export function screen(x:number, p:Point) {
  const unit = innerHeight/2/view
  return {x:innerWidth/2+(x-p.x)*unit, y:innerHeight/2-(1-camera.y+frontage-p.z-camera.z)/Math.SQRT2*unit}
}

export function village(engine:Engine, state:()=>View) {
  const scene = new Scene(engine)
  const eye = new FreeCamera('follow',new Vector3(0,14,-14),scene)
  eye.setTarget(Vector3.Zero())
  eye.mode = FreeCamera.ORTHOGRAPHIC_CAMERA
  const light = new HemisphericLight('sun',new Vector3(-.45,1,-.55),scene)
  light.groundColor = new Color3(.43,.34,.3)
  const materials = new Map<string,StandardMaterial>()
  const wood = '#874b36', tile = '#d65432', cream = '#fff0bc', leaf = '#40975a'
  const gold = '#ffbd38', teal = '#168481', dark = '#472b36'
  function shape(color:string,x:number,y:number,z:number,w:number,h:number,d:number,round=false) {
    // Paint the vertices and share one material, so whole groups draw at once.
    // Only lamps and windows need their own material, because they glow.
    const key = color===bulb || color===glass ? color : 'paint'
    let mat = materials.get(key)
    if (!mat) {
      mat = new StandardMaterial(key,scene)
      mat.specularColor = Color3.Black()
      if (key!=='paint') mat.diffuseColor = Color3.FromHexString(color)
      materials.set(key,mat)
    }
    const mesh = round ? CreateSphere('fruit',{segments:Math.max(w,h,d)<.5 ? 2 : 4},scene) : CreateBox('block',{},scene)
    mesh.material = mat
    const {r,g,b} = Color3.FromHexString(color)
    // Vertex paint would also tint the glow.
    if (key==='paint') mesh.setVerticesData(VertexBuffer.ColorKind,
      Array.from({length:mesh.getTotalVertices()},()=>[r,g,b,1]).flat())
    mesh.position.set(x,y,z)
    mesh.scaling.set(w,h,d)
    return mesh
  }
  shape('#a1cf68',0,-.12,0,100,.2,100)
  shape('#f2ca84',0,0,-.5,26,.04,3)
  for (let i=-12;i<=12;i++) {
    shape(wood,i,.34,-5.6,.15,.78,.15)
    shape(cream,i,.38,-5.6,1,.15,.09)
    shape('#e8b970',i,.025,-1.8+Math.sin(i)*.1,.5,.02,.15)
  }
  for (const x of [-14,-4,4,14]) {
    for (const z of [6,9,12]) {
      shape(wood,x,1,z,.52,2,.52)
      shape(leaf,x,2.4,z,3.8,3,3.8,true)
      shape('#77b844',x-.5,3.4,z,2.7,2.2,2.7,true)
    }
    for (let i=0;i<6;i++) {
      const z = -6.8-i*.6
      shape(leaf,x+i*.5,.35,z,1.6,1.4,1.5,true)
      shape(i%2?cream:gold,x+i*.5,1,z,.36,.35,.36,true)
    }
  }
  for (const sign of [-1,1]) {
    shape(leaf,sign*13,.32,0,1.3,.8,11)
    shape(leaf,sign*4,.32,5,3,.8,1)
  }
  let writeStall = (_label:string)=>{}
  for (const {id,x} of sites) {
    const home = id==='home', market = id==='market'
    const paint = home ? tile : market ? teal : gold
    shape(wood,x,.1,3.4,width,.22,4)
    shape(home?cream:wood,x,1.32,home?3.5:4.7,width,2.4,home?4:1)
    for (const side of [-1,1]) {
      shape(wood,x+side*2.32,1.35,frontage+.2,.22,2.7,.24)
      shape(paint,x,3.05,3.45+side*1.22,5.7,.22,2.8).rotation.x=side*.43
      if (home) {
        shape(glass,x+side*1.48,1.46,1.46,1.14,1.18,.13)
        shape(wood,x+side*1.48,1.46,1.37,.08,1.2,.08)
        shape(wood,x+side*1.48,1.46,1.37,1.22,.08,.08)
      }
    }
    if (home) {
      shape(wood,x,1.16,1.4,1.34,2.1,.14)
      shape(gold,x+.42,1.1,1.28,.16,.16,.16,true)
      for(let i=-7;i<=7;i++) shape(tile,x+i*.37,3.12,2.24,.1,.29,2.85).rotation.x=-.43
    } else {
      shape(paint,x,.61,2,width,1,1.1)
      shape(cream,x,1.1,2,width,.12,1.15)
      for(let i=-4;i<=4;i++) {
        shape(i%2?cream:paint,x+i*.6,2.37,1,.6,.38,.34)
        shape(market?[tile,leaf,gold][(i+4)%3]:cream,x+i*.5,1.27,1.28,.46,.32,.46,true)
      }
      if (!market) shape(teal,x+1.45,1.57,2.1,1,.88,.72)
    }
    for(const side of [-1,1]) {
      shape(wood,x+side*2.15,.25,1.5,.46,.5,.46)
      shape(leaf,x+side*2.15,.65,1.5,.78,.6,.78,true)
    }
    const sign = CreatePlane(id,{width:3.2,height:.84},scene)
    sign.position.set(x,3.3,1.76)
    sign.rotation.x=Math.PI/4
    const texture = new DynamicTexture(id,{width:512,height:136},scene)
    const write = (label:string)=>texture.drawText(label,null,99,`bold ${label.length>7 ? 72 : 90}px sans-serif`,cream,dark)
    write(texts[id][0])
    if (id==='stall') writeStall = write
    const ink = new StandardMaterial(id,scene)
    ink.disableLighting=true
    ink.emissiveTexture=texture
    sign.material=ink
  }
  scenery(shape)
  // Batch the fixed village by material. The side fields stay separate, so the
  // camera can skip them while they are off screen.
  const painted = new Set<unknown>(materials.values())
  const fixed = (scene.meshes as Mesh[]).filter(mesh=>painted.has(mesh.material))
  for (const side of [-1,0,1])
    for (const mesh of merge(fixed.filter(mesh=>Math.trunc(Math.max(-1,Math.min(1,mesh.position.x/14)))===side)))
      mesh.freezeWorldMatrix()
  // The child waits at the home step, outside the walking area.
  let child:Mesh[] = []
  let drawnYear = 0
  function drawChild(year:number) {
    for (const mesh of child) mesh.dispose()
    const parts = childLook(year).map(([color,x,y,z,w,h,d,round])=>shape(color,x-1.22,y+.03,z+1.24,w,h,d,round))
    child = merge(parts)
    drawnYear = year
  }
  // Use one mesh per material, so figures stay cheap to draw.
  function merge(parts:Mesh[]) {
    return [...new Set(parts.map(part=>part.material))].map(material=>
      Mesh.MergeMeshes(parts.filter(part=>part.material===material),true,true)!)
  }
  function figure(name:string,parts:Mesh[]) {
    const node = new TransformNode(name,scene)
    for (const part of merge(parts)) part.parent = node
    return node
  }
  const drawn = new Set<Item>()
  const bought = furniture(shape)
  const skin = '#dc925d'
  // Customers face the counter, with their backs to the player.
  const customers = clothes.map(([top,bottom],i)=>{
    const node = figure('Pembeli',[
      shape(bottom,0,.42,0,.56,.62,.42), shape(top,0,.98,0,.64,.62,.46),
      shape(skin,0,1.5,.03,.66,.68,.66,true), shape(dark,0,1.62,-.05,.74,.62,.74,true),
      ...[-1,1].flatMap(side=>[shape(skin,side*.39,.95,.1,.16,.52,.22,true),
        shape(dark,side*.15,.09,.02,.22,.18,.36,true)])
    ])
    node.position.set(8+[-1.95,1.95,-2.75][i],0,[.72,.72,.2][i])
    node.setEnabled(false)
    return node
  })
  const hens = [[3.1,-3.4,.5],[4.1,-4,-.9],[-6.4,-3.7,2.2]].map(([x,z,turn],i)=>{
    const color = i%2 ? cream : '#a55a3c'
    const node = figure('Ayam',[
      shape(color,0,.3,0,.36,.34,.5,true), shape(color,0,.5,-.22,.2,.28,.2,true),
      shape(color,0,.42,.26,.1,.26,.2), shape(tile,0,.65,-.22,.06,.1,.14),
      shape(gold,0,.5,-.34,.07,.06,.1), shape(gold,-.08,.08,0,.04,.16,.04), shape(gold,.08,.08,0,.04,.16,.04)
    ])
    node.position.set(x,0,z)
    node.rotation.y = turn
    return node
  })
  const mama = new TransformNode('Mama',scene)
  const shadow = shape('#bc935d',0,.05,0,1.14,.04,.68,true)
  const body = [
    shape(teal,0,.49,0,.73,.67,.55),
    shape('#ed5450',0,1,0,.8,.65,.54),
    shape(skin,0,1.57,0,.83,.88,.81,true),
    shape(dark,0,1.81,.08,.94,.65,.94,true),
    shape(dark,0,2,.43,.55,.56,.56,true),
    shape(gold,0,1.98,.32,.57,.12,.58,true),
    // Apron
    shape(cream,0,.62,-.285,.5,.56,.05)
  ]
  const feet:Mesh[] = []
  const arms:Mesh[] = []
  for (const s of [-1,1]) {
    body.push(shape(dark,s*.16,1.54,-.375,.072,.1,.065,true))
    arms.push(shape(skin,s*.46,.92,0,.21,.58,.26,true))
    feet.push(shape(dark,s*.19,.16,-.05,.28,.23,.44,true))
  }
  for (const part of [...merge(body),...arms,...feet]) part.parent=mama
  if (import.meta.env.MODE === 'e2e') {
    Object.defineProperty(window, 'readVillage', {value: () => ({
      frame: scene.getFrameId(), childYear: drawnYear,
      count: scene.transformNodes.filter(node => node.name === 'Mama').length,
      x: mama.position.x, z: mama.position.z,
      camera: eye.position.asArray(), rotation: eye.rotation.asArray()
    })})
  }
  let stride=0
  let lit = -1
  // Some players ask their device for less movement.
  const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  function drawLight(minute:number) {
    const {sun,shade,lamps} = daylight(minute)
    light.diffuse.set(...sun)
    light.groundColor.set(...shade)
    materials.get(bulb)!.emissiveColor.set(lamps,.85*lamps,.55*lamps)
    materials.get(glass)!.emissiveColor.set(.95*lamps,.62*lamps,.2*lamps)
    lit = minute
  }
  let shown = ''
  let seen = -1, clockTime = 0
  let {sold:soldBefore,food:foodBefore} = state()
  let happy = 0, joyful = 0, busy = 0
  return (p:Point, previous:Point) => {
    const {items,nenek,open,year,minute,visitors,sold,food} = state()
    const now = performance.now()
    const label = `${nenek ? texts.nenek[0] : texts.stall[0]} ${open ? texts.signOpen : texts.signClosed}`
    if (label!==shown) writeStall(shown = label)
    if (year!==drawnYear) drawChild(year)
    for (const item of items) if (!drawn.has(item)) {
      figure(item,bought[item]())
      drawn.add(item)
    }
    // After a long task the sky moves on smoothly instead of jumping.
    const step = Math.min(.1,(now-clockTime)/1000)
    clockTime = now
    seen = still || seen<0 || minute<seen || minute-seen<1.5 ? minute : seen+(minute-seen)*Math.min(1,step*4)
    if (seen!==lit) drawLight(seen)
    if (sold>soldBefore) { happy = now+1500; joyful = Math.min(customers.length,sold-soldBefore) }
    if (food>foodBefore) busy = now+1100
    soldBefore = sold
    foodBefore = food
    const beat = still ? 0 : performance.now()/1000
    customers.forEach((customer,i)=>{
      // Someone who just bought food stays a moment and hops.
      const glad = now<happy && i<joyful
      customer.setEnabled(i<visitors || glad)
      customer.position.y = glad ? Math.abs(Math.sin(beat*9+i))*.32 : Math.max(0,Math.sin(beat*2.2+i*2))*.05
    })
    // Hens lower their heads now and then.
    hens.forEach((hen,i)=>{ hen.rotation.x = -Math.max(0,Math.sin(beat*3+i*2)*Math.sin(beat*.7+i))*.5 })
    const dx=p.x-previous.x, dz=p.z-previous.z
    const distance=Math.hypot(dx,dz)
    if(distance) mama.rotation.y=Math.atan2(-dx,-dz)
    stride+=distance*5
    feet[0].position.z=distance ? Math.sin(stride)*.2 : 0
    feet[1].position.z=-feet[0].position.z
    arms[0].position.z=-feet[0].position.z*.8
    arms[1].position.z=-arms[0].position.z
    // Mama stirs the pan while the morning passes.
    const stir = now<busy && !distance && !still
    arms.forEach((arm,i)=>{
      arm.position.y = stir ? 1.12 : .92
      if (stir) arm.position.z = -.38+Math.sin(beat*14+i*Math.PI)*.12
    })
    mama.position.set(p.x,distance ? Math.abs(Math.sin(stride))*.05 : 0,p.z)
    shadow.position.set(p.x,.05,p.z)
    eye.position.set(p.x,camera.y,p.z+camera.z)
    eye.orthoTop=view
    eye.orthoBottom=-view
    eye.orthoRight=view*engine.getAspectRatio(eye)
    eye.orthoLeft=-eye.orthoRight
    scene.render()
  }
}
