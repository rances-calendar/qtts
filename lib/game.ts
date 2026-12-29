export type Mode = 'word' | 'phrase' | 'write' | 'choice';
import { contextForQuestion, displayHint, displayPrompt } from './question-context';
export type Question = { id: string; baseId?: string; difficulty: number; mode: Mode; variants: { prompt: string; hint: string; context?: string; answer: string; accepted?: string[]; options?: string[] }[] };
export const config = { blockSize: 20, questionsPerBlock: 20 };
export const bank: Question[] = [
  { id:'q1', difficulty:1, mode:'word', variants:[{prompt:'Completá: p_ra vida',hint:'Expresión de entusiasmo',answer:'pura'},{prompt:'Completá: p_ra vida',hint:'Tiene cuatro letras',answer:'pura'}]},
  { id:'q2', difficulty:1, mode:'phrase', variants:[{prompt:'Completá: ¡Qué ____!',hint:'Se dice de algo muy bueno',answer:'tuanis'},{prompt:'Completá: Todo está ____',hint:'Equivale a genial',answer:'tuanis'}]},
  { id:'q3', difficulty:2, mode:'write', variants:[{prompt:'¿Cómo se le dice ficticiamente a este bocadillo en el juego?',hint:'Empieza con g',answer:'gallito'},{prompt:'Escribí el nombre del bocadillo de ejemplo',hint:'Termina en ito',answer:'gallito'}]},
  { id:'q4', difficulty:2, mode:'choice', variants:[{prompt:'En este juego, ¿cuál palabra significa amigo?',hint:'Elegí la opción corta',answer:'mae',options:['mae','sol','casa','río']},{prompt:'Elegí la palabra de ejemplo para amigo',hint:'Tiene tres letras',answer:'mae',options:['pan','mae','luz','mar']}]} 
];
export type Step = { id:string; variant:number };
export function seenSteps(steps: Step[], position: number): string[] {
  return steps.slice(0, Math.max(0, Math.min(steps.length, Number.isInteger(position) ? position : 0))).map(step => step.id);
}
export type Run = { id:string; questions:Question[]; steps:Step[]; index:number; score:number; correct:number; hint:boolean; finished:boolean; last?: { correct:boolean; answer:string; points:number; level:number } ; requests:Map<string,unknown> };
export function shuffle<T>(items:T[], random=Math.random):T[] { const a=[...items]; for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
export function makeSteps(random=Math.random, questions=bank, recentSeen: string[][] = []):Step[] {
  const used = new Set<string>();
  const bases = new Map(questions.map(question => [question.id, question.baseId || question.id]));
  const penalty = new Map<string, number>();
  recentSeen.forEach((ids, index) => {
    const weight = (recentSeen.length - index) ** 2;
    for (const id of new Set(ids)) {
      const base = bases.get(id);
      if (base) penalty.set(base, (penalty.get(base) || 0) + weight);
    }
  });
  return [...new Set(questions.map(q=>q.difficulty))].sort().flatMap(difficulty => {
    const groups = new Map<string, Question[]>();
    for (const question of questions.filter(q => q.difficulty === difficulty)) {
      const base = question.baseId || question.id;
      groups.set(base, [...(groups.get(base) || []), question]);
    }
    return shuffle([...groups.entries()].filter(([base]) => !used.has(base)), random)
      .sort(([a], [b]) => (penalty.get(a) || 0) - (penalty.get(b) || 0))
      .slice(0, config.questionsPerBlock)
      .map(([base, options]) => {
        used.add(base);
        const question = options[Math.floor(random() * options.length)];
        return { id: question.id, variant: Math.floor(random() * question.variants.length) };
      });
  });
}
export function normalize(s:string) { return s.trim().toLocaleLowerCase('es').normalize('NFD').replace(/([aeiou])\p{M}+/gu,'$1').normalize('NFC').replace(/\s+/g,' '); }
export function createRun(random=Math.random, questions=bank, recentSeen: string[][] = []):Run { const snapshot=structuredClone(questions);return {id:crypto.randomUUID(),questions:snapshot,steps:makeSteps(random,snapshot,recentSeen),index:0,score:0,correct:0,hint:false,finished:false,requests:new Map()}; }
export function view(run:Run) { const step=run.steps[run.index]; const q=step&&run.questions.find(x=>x.id===step.id); const v=q?.variants[step?.variant]; const prompt=q?.mode==='phrase'&&v? v.prompt.replace(/_+/, '_'.repeat(Array.from(v.answer).length)):v?.prompt; return {id:run.id,level:run.index+1,total:run.steps.length,score:run.score,correct:run.correct,finished:run.finished,last:run.last,question:run.finished||!q||!v?null:{mode:q.mode,prompt:displayPrompt(prompt!),context:contextForQuestion(q,v),options:v.options,hint:run.hint?displayHint(q,v):null,canHint:!run.hint}}; }
export function giveHint(run:Run) { if(!run.finished && !run.hint) run.hint=true; return view(run); }
export function answer(run:Run, response:string, requestId:string, level:number) { if(run.requests.has(requestId)) return run.requests.get(requestId); if(run.finished||level!==run.index+1) return view(run); const step=run.steps[run.index], q=run.questions.find(x=>x.id===step.id)!, v=q.variants[step.variant]; const correct=[v.answer,...(v.accepted||[])].some(a=>normalize(a)===normalize(response)); const points=correct?(run.hint?1:3):0; run.score+=points; if(correct) run.correct++; run.last={correct,answer:v.answer,points,level:run.index+1}; if(!correct||run.index===run.steps.length-1) run.finished=true; else {run.index++;run.hint=false;} const result=view(run); run.requests.set(requestId,result); return result; }
