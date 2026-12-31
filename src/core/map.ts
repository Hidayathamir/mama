import { frontage, limits, radius, reach, sites, speed, width } from '../config/balance.ts'

export type Point = {x:number, z:number}

export function nearby(p:Point) {
  // Entrance ranges do not overlap.
  return sites.find(site => Math.hypot(site.x-p.x, frontage-p.z) <= reach)
}

export function blocked(x:number,z:number) {
  return z > frontage-radius && sites.some(site => Math.abs(x-site.x)<width/2+radius)
}

export function move(p:Point, input:Point, seconds:number):Point {
  const step = speed*Math.min(.05, seconds)/Math.max(1,Math.hypot(input.x,input.z))
  let x = Math.max(limits.left,Math.min(limits.right,p.x+input.x*step))
  if (blocked(x,p.z)) x = p.x
  // The gaps between buildings hold crates and plants. An older save may still
  // stand there, so its first step returns Mama to the road.
  const z = Math.max(limits.front,Math.min(frontage-radius,p.z+input.z*step))
  return {x,z:blocked(x,z) ? p.z : z}
}
