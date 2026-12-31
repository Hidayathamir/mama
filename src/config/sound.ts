// Original music for Mama: a slow pentatonic tune on a soft thumb piano.
export const sampleRate = 22050
export const eighth = .36
export const volume = {music:.16, cue:.4}
// C major pentatonic over two octaves, as MIDI notes.
export const scale = [60,62,64,67,69,72,74,76,79,81]
// Each bar has a bass root and eight eighth notes. A digit is a scale step.
export const tune:readonly (readonly [root:number, notes:string])[] = [
  [48,'2.3.5..3'],[45,'4.3.2...'],[41,'1.2.4..3'],[43,'1.......'],
  [48,'2.3.5..7'],[45,'6.5.4...'],[43,'3.4.3.1.'],[48,'0.......'],
  [41,'7..6.5.4'],[48,'5...3...'],[41,'4..5.6.5'],[43,'3...1...'],
  [45,'5..6.7.6'],[41,'5...4...'],[43,'3.4.6.4.'],[43,'3.......']
]
// Cue notes: [MIDI note, start in seconds].
export const cueNotes = {
  sale:[[88,0],[93,.07]],
  buy:[[67,0],[72,.08]],
  open:[[79,0],[84,.12],[79,.24]],
  close:[[79,0],[72,.14]],
  child:[[72,0],[76,.1],[79,.2],[84,.32]],
  low:[[64,0],[60,.2]],
  morning:[[60,0],[64,.14],[67,.28],[72,.42]],
  night:[[72,0],[67,.18],[64,.36],[60,.54]]
} as const
