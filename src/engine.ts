export type Position = [number, number];
export type Direction = 'up'|'right'|'down'|'left';
export type Role = 'warden'|'tether'|'seer';
export interface Hero { role: Role; pos: Position }
export interface Level { name:string; theme:string; map:string[]; heroes:Hero[]; crystals:Position[]; exits:Position[]; sentinels?:Position[]; hint:string }
export interface PuzzleState { heroes:Hero[]; crystals:Position[]; active:number; moves:number; fallen:boolean }
interface Occupant { kind:'heroes'|'crystals'; index:number }
export const directions: Record<Direction,Position>={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export function createState(level: Level): PuzzleState{return {heroes:structuredClone(level.heroes),crystals:level.crystals.map((p): Position=>[...p]),active:0,moves:0,fallen:false};}
const at=(p: Position,x: number,y: number)=>p[0]===x&&p[1]===y;
export function occupant(s: PuzzleState,x: number,y: number): Occupant|null{const c=s.crystals.findIndex(p=>at(p,x,y));if(c>=0)return {kind:'crystals',index:c};const h=s.heroes.findIndex(h=>at(h.pos,x,y));return h>=0?{kind:'heroes',index:h}:null;}
export function floor(l: Level,x: number,y: number){return y>=0&&y<l.map.length&&x>=0&&x<l.map[y].length&&l.map[y][x]!=='#'&&l.map[y][x]!==' '&&!(l.sentinels||[]).some(p=>at(p,x,y));}
function put(s: PuzzleState,o: Occupant,p: Position){if(o.kind==='heroes')s.heroes[o.index].pos=p;else s.crystals[o.index]=p;}
export function won(l: Level,s: PuzzleState){return !s.fallen&&s.heroes.every(h=>l.exits.some(p=>at(p,...h.pos)));}
function finishMove(l: Level,s: PuzzleState){s.moves++;s.fallen=(l.sentinels||[]).some(p=>s.heroes.some(h=>Math.abs(h.pos[0]-p[0])+Math.abs(h.pos[1]-p[1])===1));return s;}
export function step(l: Level,state: PuzzleState,dir: Direction){
 if(state.fallen)return state;
 const d=directions[dir];if(!d)return state;
 const s=structuredClone(state),h=s.heroes[s.active],[x,y]=h.pos,[dx,dy]=d,nx=x+dx,ny=y+dy;
 if(h.role==='seer'){
  let tx=nx,ty=ny;
  while(floor(l,tx,ty)){const o=occupant(s,tx,ty);if(o){put(s,o,[x,y]);h.pos=[tx,ty];return finishMove(l,s);}tx+=dx;ty+=dy;}
 }
 if(!floor(l,nx,ny))return state;
 const front=occupant(s,nx,ny);
 if(front){
  if(h.role!=='warden'||!floor(l,nx+dx,ny+dy)||occupant(s,nx+dx,ny+dy))return state;
  put(s,front,[nx+dx,ny+dy]);
 }
 h.pos=[nx,ny];
 if(h.role==='tether'){const behind=occupant(s,x-dx,y-dy);if(behind)put(s,behind,[x,y]);}
 return finishMove(l,s);
}
