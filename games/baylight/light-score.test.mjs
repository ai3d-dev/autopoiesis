import test from 'node:test'
import assert from 'node:assert/strict'
import {parseLines,scoreLines,simplify} from './light-score.js'

test('the shared score includes the cue and both hands, never the active stroke',()=>{
 const first={who:'player',points:[[-98,0],[0,76],[98,0]]}
 const answer={who:'partner',points:[[3,24],[-7,12]]}
 const art={cue:'Which arch catches the moon?',lines:[first,answer]}
 const rows=scoreLines({...art,active:{who:'player',points:[[0,1],[3,4]]}})
 assert.deepEqual(rows,['cue Which arch catches the moon?','player -98,0 0,76 98,0','partner 3,24 -7,12'])
 assert.deepEqual(parseLines(rows),art)
 assert.deepEqual(parseLines(rows.slice(1)),{cue:'',lines:art.lines})
 assert.deepEqual(parseLines([rows[0]]),{cue:art.cue,lines:[]})
 assert.deepEqual(parseLines([]),{cue:'',lines:[]})
 assert.deepEqual(parseLines(['  ']),{cue:'',lines:[]})
 assert.deepEqual(scoreLines({}),[])
})

test('stroke count, cue order, point grammar and facade bounds are strict',()=>{
 const full='player '+Array.from({length:24},(_,i)=>i+',0').join(' ')
 const cue='cue '+'🌙'.repeat(74)
 const rows=[cue,full,full,full,full]
 assert.deepEqual(scoreLines(parseLines(rows)),rows)
 for(const bad of [null,'', [null],[cue+'x'],['cue  '],[cue,cue],[full,cue],[full,'',full],
  ['cue a\nb'],['cue a\u202eb'],Array(5).fill(full),[full+' 24,0'],['agent 1,2 2,1'],['player 0,0']]){
  assert.equal(parseLines(bad),null)
 }
 for(const point of ['-99,0','99,76','0,77','0,-1','1.5,2','1,2,3','NaN,2','2,','2, 1','1e1,0']){
  assert.equal(parseLines(['partner 0,0 '+point]),null,point)
 }
})

test('simplification preserves endpoints, corners and backtracking at uneven sampling rates',()=>{
 const elbow=[...Array.from({length:201},(_,i)=>[-40+i*.2,0]),[0,60],[81,60]]
 const original=structuredClone(elbow)
 assert.deepEqual(simplify(elbow,4),[[-40,0],[0,0],[0,60],[81,60]])
 assert.deepEqual(simplify(elbow,2),[[-40,0],[81,60]])
 assert.deepEqual(elbow,original)
 const closed=[[0,0],[40,0],[40,60],[0,60],[0,0]]
 assert.deepEqual(simplify(closed),closed)
 assert.deepEqual(simplify([[0,10],[20,10],[30,10],[10,10]]),[[0,10],[30,10],[10,10]])
})

test('hand samples round, clip and deduplicate into a deterministic score-sized path',()=>{
 assert.deepEqual(simplify([]),[])
 assert.deepEqual(simplify([[-.2,-1],[0,0],[.1,.3],[11.9,18.51],[101,82]]),[[0,0],[12,19],[98,76]])
 const wave=Array.from({length:160},(_,i)=>[i-80,38+30*Math.sin(i)])
 for(const limit of [2,6,20,24,50]){
  const points=simplify(wave,limit)
  assert.equal(points.length,Math.min(24,limit))
  assert.deepEqual(points,simplify(wave,limit))
  const art={cue:'',lines:[{who:'player',points}]}
  assert.deepEqual(parseLines(scoreLines(art)),art)
 }
 assert.equal(simplify(wave).length,20)
})
