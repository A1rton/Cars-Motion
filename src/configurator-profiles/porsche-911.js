// Carrera 992.1, Kidfly182, CC BY-SA 4.0. Coordinates in the original crop,
// before screen scaling. The photo documents the model, not the German order.
export default {
  identity:['porsche','911','Carrera',2022,'Alemania'],
  label:'Porsche 911 Carrera 992.1',
  src:import.meta.env.BASE_URL + 'media/configurator/992-carrera-profile.webp',
  reference:'Perfil ilustrativo · Llantas RS Spyder en la foto',
  details:['rs-spyder'],
  closeUps:['media/configurator/992-carrera-911.webp'],
  direction:'right', centerY:258, fit:2.76, standardPaint:'#161717',
  geometry:{
    width:1306, height:520,
    hubs:[
      {x:1107.5,y:349.5,radius:99,face:83.5,ratio:.932,tilt:14},
      {x:348,y:353.7,radius:115,face:97.5,ratio:1.01,tilt:0},
    ],
    headlight:{x:1222,y:231,span:103},
  },
  // Nonlinear response of the very dark original. Preserve reflected light.
  tones:[0,.48,.70,.75,.78,.80,.815,.83,.845,.86,.875,.89,.90,.91,.92,.93,.94,.95,.96,.97,.98,.985,.99,1,1,1,1,1,1,1,1,1,1],
  exclusions:[
    // Glass, seals, windshield, mirror, door handle.
    'M210 158 Q333 105 508 73 Q688 39 765 80 L938 178 L848 179 Q597 173 466 161 Q336 157 210 158Z',
    'M351 133 Q480 77 626 66 Q750 58 824 125 L867 180 L578 170 L384 155Z',
    'M797 122 Q865 107 889 181 L881 200 L870 202 L870 214 Q820 207 782 182 L844 181 L801 152Z',
    'M581 231 L651 236 L656 240 L626 242 L596 248 Q584 244 581 231Z',
    // Wheel arches, skirts, air intakes, both lenses and rear reflector.
    'M199 346 C204 276 268 211 337 211 C420 208 484 276 485 366 L480 441 L418 500 H214Z',
    'M990 356 C1006 264 1058 215 1124 218 Q1215 219 1225 340 L1207 425 L1160 470 H985Z',
    'M462 388 L1015 383 L999 434 H466Z',
    'M40 313 Q94 329 141 331 L153 346 L45 329Z M44 331 Q82 350 167 349 L180 387 L56 380Z M56 195 Q121 205 197 206 L149 226 L48 219Z',
    'M1190 206 Q1225 201 1263 253 L1268 262 L1228 252Z M1194 257 L1243 260 L1252 273 L1202 270Z M1287 295 L1313 290 L1292 388 L1261 404 L1198 412 L1203 393 L1266 384 L1279 366Z',
  ],
}
