import { technicalProfile } from '../configurator-drawing.js'

export default technicalProfile({
  identity: ['ford','Mustang','GT Performance',2025,'Argentina'],
  label: 'Mustang GT Performance S650',
  dimensions: [4794,1916,1393,2720],
  front: 973,
  diameters: [686.6,702.6],
  plan: [477,653,871,1096,86,76],
  light: {'x':113,'y':313,'span':128},
  body: 'M41 290L62 267Q185 243 472 248L640 178Q732 144 864 185L1093 258L1228 247L1235 278L1220 326L1240 374L1225 435L1080 458L192 478L42 457L64 422L44 333Z',
  glass: 'M509 258L647 191Q757 161 859 202L983 264L558 265Z',
  pillars: 'M786 183L805 184L803 268L785 269Z M547 263L626 203L644 195L566 265Z',
  lamp: 'M43 300L196 302L162 322L50 329Z',
  tail: 'M1165 284L1228 272L1219 332L1160 318Z',
  trim: 'M42 355L120 383L102 435L200 454L205 487L35 468Z M371 451L888 435L897 466L369 483Z M1076 438L1259 392L1250 465L1086 466Z',
  doors: 'M515 264L480 294L471 452L804 444L856 318L820 268 M421 256L291 258',
  flank: 'M90 349L461 310L706 327L1056 274L820 342Z M376 430L877 371L798 411Z',
  mirror: [557,274],
  handles: [[763,303]],
  stripes:{'vinilo-blanco':'#f6f6f5','vinilo-negro':'#111316','vinilo-mate':'#1b212550','vinilo-completo':'#121416'},
  rims: {'cromadas-19':[19,0,'neutral']},
  caliper: '#1a1d21',
})
