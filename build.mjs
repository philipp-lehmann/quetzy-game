// Packs src/ and vendor/ into one self-contained index.html.
//   node build.mjs                 writes index.html, and the ideas checklist in README.md
//   node build.mjs --test out.html writes a paused copy for tools/playtest.py, with the game's insides on window
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const here = new URL('./', import.meta.url), text = p => readFileSync(new URL(p, here), 'utf8');
const font = p => 'data:font/woff2;base64,' + readFileSync(new URL(p, here)).toString('base64');
const test = process.argv.indexOf('--test');
let game = readdirSync(new URL('src/', here)).filter(f => f.endsWith('.js')).sort().map(f => text('src/' + f)).join('\n');

// All files share one scope: a second function of the same name would silently replace the first
const names = [...game.matchAll(/^(?:async )?function (\w+)/gm)].map(m => m[1]), twice = names.filter((n, i) => names.indexOf(n) !== i);
if (twice.length) throw new Error('two functions share a name: ' + twice.join(', '));

if (test > 0) {
  const loop = 'requestAnimationFrame(t => { last = t; frame(t); });';
  if (!game.includes(loop)) throw new Error('main loop start not found');
  game = game.replace(loop, () => `Object.assign(window, { save, besideBurrow, neighbour, digBurrow, hideCimi, packLead, stepQuake, burrow, CIMI, FLEES, burrowSpot, burrowFits, cimiNow, cimiFears, cimiStage, stepBurrow, calmBurrow, bornSpot, rexes, toros, alamos, lizards, notes, crowd, hunt, charge, slabs, eggDay,  PLAYS, tryClimate, setEndless, drawPlay, longLife, YOUNG, raise, fledged, broodNow: () => brood, setBrood: f => f(brood), about, raidOn, sendRaid, raidersNow: () => raiders, dropYoung, takeStep, askStep, openSteps, HOLD, ownBank, heldDays, taskNow, taskSpot, TASKS, layEggs, stepEndless, siteMarks, hotNow: () => [ERUPTS, TRIED], seatOld, openTree, goalNow, heave, FALL, SHELTER, shelterAt, shelterNear, shelterNow, hiddenSky, startHeave, calmHeave, mayHeave, ashOver, ashOnYou, shards, startled, TALLY, WAYS, way, wayFind, tallyRows, stepTally, ember, ERUPT, plume, eruptHere, clouds, CLIMATE, quality, toldNow: () => told, popup, say, hint, find, stepMessages, drawMessage, DREAD, fearedN: () => feared.map(r => r.kind), ofPackN: g => ofPack(g).map(r => r.mode), startleN: startle, uproar, UPROAR, harks, stepEyes, EYES, CRASH, knock, crush, slain, DRAWS, takeUp, smelled, lured, layIt, letGo, careAct, careFit, careSpeed, digTime, coverWanted, careLook, bringing: () => bring, stepCare, judge, noNest, OWN, tryHere, verdictNow: () => verdict, raidFrom, scrape, SCORP, dens, addDen, addScorpions, scorpSting, waterBy, scorpLand, denFits, gradAt, sleep, stepGrow, adult, SCENES, startScene, leaveScene, stagedNow: () => staged, greetNow: () => greet, sendMate, startGreet, G, camera, stepEyes, SHINE, homeSafe, CARRY, carry, loaded, give, settleGift: () => gift, layIt, canCarry, startDance, mateToNest, placed, placing, placeLarge, placeLone, placeSmall, clearPlaced, LONE, SMALL, SPEC, HARD, drawLevels, lifeFacts, readLife, voyage, LANDPARTS, H, bio, nrm, POOL, CREEK, flow, shelves, test, grounds, BANK, flyIn, flyOut, tripScreen, makeLand, keepLand, takeLand, LANDSOURCE, heldBy, groundAt, scareOwner, foraged, SITES, fresh, note, NOTES, NOTE_HINT, whereAll, NIGHT, bedtime, dusk, watcher, pachys, nodos, partnerOf, peers, beds, FORAGE, foraged, taken, emptied, mosas, MOSA, trunksNear, rockAt, falls, creekAt, freshAt, stepFalls, seenMap, dust, rapids, ledges, cliff, CLIFF, stepCliff, calmCliff, beginStrike, cliffLow, troos, packs, PACK, packWord, packHunter, stepPacks, sun, slain, FIGHT, lost, crocs, strikePachy, strikeCroc, openPachys, daze, stepSlain, raiders, raptors, blowNow, span, strikeHunter, mealAt, missing, addRaptor, Dino, put, lifeLine, finds, currentAt, BROOKS, CA, SA, flowAt, cells, FISHES, addBowfin, addBig, struckFish, startFight, deepPools, TINY, ofKind, inBrook, setPrey, angDiff, addGecko, addFrog, addNewt, stepGecko, titans, titanGroups, nurseries, TITANS, lizards, MONSTER, lizardRaid, ducks, DUCKS, casts, startle, amongDucks, due, wayAt, overlap, bodyOf, SOLID, G, P, THREE, scene, camera, renderer, tick, draw, keys, hits, thermals, weather, rexes, carcass, newCarcass, eat, REX, startled, hidden, downwind, KILL, REMAINS, toros, alamos, TAIL, tailMark, shove, carpets, growing, growAt, bioAt, groupAt, NO_BUSH, GIANT, enrage, robbed, irk, calmHerd, crocs, raptors, pachys, nodos, NODO, addYoung, rouse, groups, PACHY, test, setHerd, HERDS, addRaptor, coverAt, clearRaptors, peers, critters, raiders, slabs, slabNear, basks, get colony() { return colony; }, stepBirds, flush, BIRDS, eggDay, basks, BASK, PECK, waterSpot, bankSpot, turtleLabel, bareRock, falling, landing, DROP, dropMark, shellLabel, probeMud, small, knows, carcass, PLACES, KIND, addCritter, nameOf, tooBig, skinMat, heightAt, inBrook, pooled: (x, z) => inShallows(x, z) && !inBrook(x, z), brookSpot, BROOKS, stick, spawnCritter, stepCroc, drawMap, airAt, nestAct, sendMate, NESTS, mateTo, layEggs, stepNest, suitor, dung, addDung, dungMesh, relieve, finds: finds, everFound, FINDS, find, shoot, kOf, span, setHour, settings, quality, pollPad, pad, binds, echoes, api: { get bull() { return bull; }, get mode() { return mode; }, set mode(m) { mode = m; }, get me() { return me; }, cam: (y, p) => { camYaw = y; camPitch = p; }, get nest() { return nest; }, get dance() { return dance; }, get calling() { return calling; }, get action() { return action; }, newLife, embody, begin, save, load, openPanel, closePanel, startPhoto, endPhoto, photo, startDance, layEggs, beginStrike, doCall, notes, GOALS, die, hurt, survive, get level() { return P.level; }, setLevel, rollMax, port, pair, get best() { return [best, bestLook]; }, toTitle, nextGen, hatch, openTree, startLife, playLife, travel, get valley() { return VALLEY; }, NESTS, flaw, tryClimate, get climate() { return CLIMATE_ID; } }, flowAt, SWIM, wind });`);
}
// Plain scripts instead of modules: browsers refuse to load modules from file://
const scripts = `<script>${text('vendor/three.min.js')}</script>\n<script>\n(async () => {\n'use strict';\n${game}\n})();\n</script>`;
const page = text('src/index.html')
  .replace('__JOST__', () => font('vendor/jost.woff2'))
  .replace('__SCRIPTS__', () => scripts);
const out = test > 0 ? process.argv[test + 1] : new URL('index.html', here);
writeFileSync(out, page);
console.log(`${test > 0 ? out : 'index.html'}, ${(page.length / 1e6).toFixed(2)} MB`);

// The checklist in README.md follows the queue in ideas/README.md
if (test < 0) {
  const rows = [...text('ideas/README.md').matchAll(/^\| \[(.+?)\]\((.+?)\) \| (.+?) \|/gm)].map(([, name, file, status]) => {
    const [state, ...rest] = status.split(/[:,] /), note = rest.join(', '), done = /^Done/.test(state);
    return `- [${done ? 'x' : ' '}] [${name}](ideas/${file})${done || state === 'Open' && !note ? '' : `: ${(state === 'Open' ? note : status.replace(/^./, c => c.toLowerCase()))}`}`;
  });
  const old = text('README.md'), now = old.replace(/(<!-- ideas:start.*?-->)[\s\S]*?(<!-- ideas:end -->)/, (_, a, b) => `${a}\n${rows.join('\n')}\n${b}`);
  if (!rows.length || !now.includes(rows[0])) throw new Error('ideas list for README.md not found');
  if (now !== old) writeFileSync(new URL('README.md', here), now);
}
