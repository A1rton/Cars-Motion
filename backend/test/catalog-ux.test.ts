import test from 'node:test';
import assert from 'node:assert/strict';
import { offersConfiguration } from '../src/configurator-model.js';
import { modelTitle, searchTerms } from '../src/catalog-labels.js';

test('los títulos públicos omiten marcadores sin ocultar versiones reales', () => {
  assert.equal(modelTitle('GR 86', '  No   TIENE '), 'GR 86');
  assert.equal(modelTitle('GR 86', 'Premium'), 'GR 86 Premium');
  assert.deepEqual(searchTerms('Audi RS 3'), ['audi','rs3']);
  assert.deepEqual(searchTerms('RS-3'), ['rs3']);
  assert.deepEqual(searchTerms('A 200'), ['a200']);
});

test('el acceso público a Configurar necesita al menos una elección disponible', () => {
  const standard = {id:'base',label:'De serie',description:'',standard:true,price:0,sources:['ficha']};
  const extra = {...standard,id:'extra',label:'Adicional',standard:false,price:250};
  const stage = {id:'equipment',title:'Equipo',kind:'equipment',mode:'multiple',options:[extra]};
  function visible(...stages:unknown[]) {
    return offersConfiguration({id:'test',definition:JSON.stringify({
      model:'GR 86',version:'Base',year:2026,market:'Local',currency:'USD',basePrice:60000,estimated:true,
      sources:[{id:'ficha',title:'Prueba',market:'Local',consulted:'2026-01-01'}],visuals:{},stages,
    })});
  }
  assert.equal(visible(),false);
  assert.equal(visible({...stage,mode:'single',options:[standard]}),false);
  assert.equal(visible({...stage,enabled:false}),false);
  assert.equal(visible({...stage,options:[{...extra,available:false}]}),false);
  assert.equal(visible({...stage,options:[{...extra,price:null}]}),false);
  assert.equal(visible(stage),true);
  assert.equal(visible({...stage,mode:'single',options:[standard,{...extra,price:0}]}),true);
  const paint = {...stage,kind:'colors',mode:'single'};
  const white = {...standard,swatch:'#ffffff'};
  const red = {...extra,swatch:'#bb0000'};
  const image = {src:'media/test/red.webp',alt:'Rojo',sourceId:'ficha',rights:'Prueba'};
  assert.equal(visible({...paint,options:[white,red]}),false);
  assert.equal(visible({...paint,options:[white,{...red,image}]}),true);
  assert.equal(offersConfiguration({id:'test',definition:'{'}),false);
});
