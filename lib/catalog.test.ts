import {describe,it,expect} from 'vitest';
import {validateCatalog,Entry} from './catalog';
import {createRun,answer} from './game';
const q:Entry={id:'x',status:'active',difficulty:1,mode:'choice',variants:[{prompt:'Elegí',hint:'Pista',answer:'sí',options:['sí','no']}]};
describe('catálogo',()=>{
 it('rechaza ID repetido y opción correcta ausente',()=>{expect(()=>validateCatalog([q,{...q}])).toThrow();expect(()=>validateCatalog([{...q,variants:[{...q.variants[0],options:['tal vez','no']}]}])).toThrow()});
 it('usa una copia de preguntas al iniciar una racha',()=>{const source=structuredClone(q);const run=createRun(()=>0,[source]);source.variants[0].answer='cambió';answer(run,'sí','1',1);expect(run.last?.correct).toBe(true)});
});
