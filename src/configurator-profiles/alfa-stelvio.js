import { technicalProfile } from '../configurator-drawing.js'

export default technicalProfile({
  identity: ['alfa-romeo','Stelvio','Veloce',2021,'Grecia'],
  label: 'Stelvio Veloce Q4',
  dimensions: [4687,1903,1671,2818],
  front: 861,
  diameters: [730,730],
  plan: [425,635,984,1147,106,70],
  light: {'x':128,'y':270,'span':135},
  body: 'M41 308Q57 247 124 237Q266 211 416 200Q525 95 695 87Q918 78 1109 126L1094 140L1197 235Q1231 265 1222 305L1240 374L1226 425L1120 449L284 465Q129 474 50 436L55 393Z',
  glass: 'M454 220Q551 117 688 111Q907 102 1038 171L1071 198Q956 222 454 220Z',
  pillars: 'M749 110L780 111L782 216L744 217Z M937 136L953 140L989 207L967 210Z',
  lamp: 'M57 268Q125 235 205 263L134 283L53 288Z',
  tail: 'M1096 247Q1160 221 1219 247L1224 286L1154 276Z',
  trim: 'M42 333L133 355L103 412L199 451L192 476L34 438Z M347 447L936 415L928 461L345 474Z M1061 421L1255 375L1249 456L1064 465Z',
  doors: 'M451 218Q400 291 412 446L868 425Q907 332 972 291L971 214 M767 218L734 429',
  flank: 'M112 297L479 254Q735 275 1106 228L871 271Z M395 420Q787 343 897 355L676 413Z',
  mirror: [487,232],
  handles: [[671,261],[892,251]],
  glassRoofId:'techo-electrico',
  rims: {'rueda-3ef':[20,5,'twin','#55585e'],'rueda-3eh':[20,5,'straight'],'rueda-3ej':[20,5,'straight','#3f444b'],'rueda-3er':[21,0,'neutral'],'rueda-3et':[21,0,'neutral','#3e424c']},
  brakes: {'pinza-negra':'#161719','pinza-roja':'#ba1728','pinza-amarilla':'#f9bf18'},
})
