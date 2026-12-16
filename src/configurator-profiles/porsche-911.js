import { technicalProfile } from '../configurator-drawing.js'

export default technicalProfile({
  identity:['porsche','911','Carrera',2022,'Alemania'], label:'911 Carrera 992.1',
  dimensions:[4519,1852,1298,2450], front:1000, diameters:[670.6,714.5],
  plan:[398,599,843,1063,115,59], light:{x:170,y:321,span:95},
  body:`M41 396 Q49 379 113 349 Q158 315 214 294 Q268 274 411 273
    Q465 270 512 243 C650 161 710 157 869 183 C953 196 1055 243 1176 273
    L1209 283 L1206 300 Q1244 314 1238 350 L1226 417 Q1237 439 1190 450
    Q1117 465 1004 464 L373 482 Q185 485 51 468 L60 455 L49 412Z`,
  glass:`M441 282 L545 225 Q633 174 748 193 C825 198 925 224 968 249
    Q986 264 939 267 L530 286Z`,
  pillars:'M760 196L773 198L755 275L742 276Z M525 277L606 207L614 208L545 286Z',
  lamp:'M123 351 Q151 309 202 298 Q180 336 123 351Z',
  tail:'M1094 310L1211 299L1229 311L1125 321Z',
  trim:`M41 387L110 389L119 455L209 458L215 494H35Z M379 469L873 459L888 488H379Z
    M1034 444L1197 428L1230 401L1240 462L1046 469Z M1156 355L1240 343L1230 360L1150 369Z`,
  doors:'M538 284Q487 313 510 464L706 457Q761 451 784 360Q795 310 763 274 M997 315L1163 301',
  flank:'M172 371Q401 311 534 321Q799 340 909 296Q671 343 549 345Z',
  mirror:[580,286],handles:[[703,329]],caliper:'#111216',
  glassRoofId:'techo-cristal',
  rims:{
    'carrera-19-20':[[19,20],5,'twin'], 'carrera-s':[[20,21],10,'straight'],
    'rs-spyder':[[20,21],0,'neutral'], 'carrera-exclusive':[[20,21],0,'neutral'],
    'exclusive-aurum':[[20,21],0,'neutral','#bc9b61'], 'turbo-20-21':[[20,21],0,'neutral'],
    'carrera-s-jet':[[20,21],10,'straight','#1c1d21'], 'carrera-classic':[[20,21],5,'twin'],
  },
})
