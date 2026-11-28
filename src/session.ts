import {createState,step,won,type Direction,type Level,type PuzzleState} from './engine.js';
export interface Session {level:Level;state:PuzzleState;history:PuzzleState[]}
export function createSession(level: Level): Session{return {level,state:createState(level),history:[]};}
export function move(session: Session,dir: Direction): Session{
 if(session.state.fallen||won(session.level,session.state))return session;
 const state=step(session.level,session.state,dir);
 return state===session.state?session:{...session,state,history:[...session.history,session.state]};
}
export function undo(session: Session): Session{
 if(!session.history.length)return session;
 return {...session,state:session.history.at(-1)!,history:session.history.slice(0,-1)};
}
