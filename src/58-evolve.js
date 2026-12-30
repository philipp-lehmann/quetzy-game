/* ───────── 17a. Evolution: what a line inherits, drawn as a tree with five branches ───────── */
const TRAIT_MAX = 3, ALL_STEPS = Object.keys(TRAITS).length * TRAIT_MAX, openTraits = () => Object.keys(TRAITS).filter(k => trait(k) < TRAIT_MAX), inherited = () => Object.keys(TRAITS).reduce((n, k) => n + trait(k), 0);
const CYCLE = ['Grow up', 'Find a mate', 'Nest', 'Hatch', 'Choose']; let treeBack = null;
/* where this life stands in the cycle, and what to do about it */
function cycleNow(choose) {
  if (choose) return [4, `Choose what ${longLife() ? 'you take on' : 'your line inherits'}. Any marked step is open to you.` + (lastChoice() ? ' It is the last one for your line.' : '')];
  if (P.mate && lastOne()) return [2, 'You have found your mate.'];
  if (brood) return [3, 'See your young off. Then nest again.'];
  if (nest) return [3, 'Guard your eggs until they hatch. Then you choose the next step.'];
  if (P.mate) return [2, 'Nest with your mate and lay your eggs.'];
  if (adult()) return [1, (P.grow < 1 ? 'You are grown up, and still growing.' : 'You are fully grown.') + ' Find a mate on the Dancing Bar by day.'];
  return [0, `Eat and grow up. You are an adult from a wingspan of 8 m, and yours is ${span().toFixed(1)} m so far.`];
}
/* choose: called with a trait when its next step is picked. Without it the tree is only for looking */
function drawTree(box, choose) {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }, [at, todo] = cycleNow(choose); box.textContent = '';
  const ol = el('ol', 'cycle'); CYCLE.slice(0, lastOne() ? 2 : 5).forEach((c, i) => { const li = el('li', i < at ? 'did' : i === at ? 'now' : '', c); if (i === at) li.setAttribute('aria-current', 'step'); ol.append(li); });
  const tree = el('div', 'tree' + (choose ? ' pick' : '')), arms = el('div', 'arms'), tell = el('p', 'tell'), keys5 = Object.keys(TRAITS); tell.setAttribute('role', 'status');
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  keys5.forEach((k, b) => {
    const T = TRAITS[k], have = floor(trait(k)), half = trait(k) > have, arm = el('div', 'arm'), line = document.createElementNS(NS, 'path'); line.setAttribute('d', `M50 100L${10 + 20 * b} 0`); if (have || half) line.setAttribute('class', 'has'); svg.append(line); arm.setAttribute('role', 'group'); arm.setAttribute('aria-label', T.name);
    T.steps.forEach((name, i) => {
      const state = i < have ? 'has' : i === have ? 'next' : 'later', word = { has: longLife() ? 'Yours' : 'Inherited', next: choose ? 'Choose' : lastOne() ? 'Not reached' : 'Next', later: lastOne() || lastChoice() ? 'Not reached' : 'Later' }[state], halfHere = half && state === 'next', n = el('button', state + (halfHere ? ' half' : '')), text = `${name}. ${T.gain[i]}` + (halfHere ? ' Half of it is yours already, with half the effect.' : '') + (state === 'later' ? ` Needs ${T.steps[i - 1].toLowerCase()} first.` : '');
      n.append(el('i'), el('b', '', name), el('small', '', halfHere && !choose ? 'Half yours' : word)); n.setAttribute('aria-label', `${word}: ${text}`); n.onfocus = n.onpointerenter = () => { tell.textContent = text; }; n.onclick = () => { tell.textContent = text; if (choose && state === 'next') choose(k); }; arm.append(n);
    }); arms.append(arm);
  });
  const root = el('div', 'root'), pic = shoot(flier({ hy: .35 }, myLook())), who = el('div'); pic.setAttribute('aria-hidden', 'true'); who.append(el('b', '', P.name), el('small', '', longLife() ? 'Day ' + P.day : 'Generation ' + P.gen)); root.append(pic, who);
  tree.append(arms, svg, root); tree.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (d && treeMove(e.target, ...d)) e.preventDefault(); };
  const who1 = longLife() ? 'You have' : 'Your line has'; tell.textContent = inherited() ? `${who1} ${String(inherited()).replace(/^0\.5/, '½').replace('.5', '½')} of ${ALL_STEPS} steps.` : longLife() ? 'You have not taken a step yet.' : 'Your line has not inherited anything yet.'; box.append(ol, el('p', 'todo', todo), ...(longLife() || lastOne() ? [] : [el('p', 'todo', CLIMATES[climateFor(P.gen + 1)][climateFor(P.gen + 1) === CLIMATE_ID ? 'again' : 'next'])]), drawLean(choose), tell, tree);
}
/* arrows and stick: along a branch or over to the next one. Branches stand upright, and lie down on narrow screens */
function treeMove(e, dx, dy) {
  const arm = e?.closest?.('.arm'); if (!arm) return false; const flat = matchMedia('(max-width:700px)').matches, along = flat ? dx : -dy, over = flat ? dy : dx, arms = [...arm.parentNode.children], a = arms.indexOf(arm) + over, s = [...arm.children].indexOf(e) + along;
  if (a < 0 || a >= arms.length || s < 0 || s >= TRAIT_MAX) return false; const n = arms[a].children[s]; n.focus(); n.scrollIntoView({ block: 'nearest' }); return true;
}
function openTree() { const back = mode === 'panel' ? openId : null; if (back) closePanel(); treeBack = back; if (mode === 'panel') return; showTree(); openPanel('tree'); }
/* in endless play a step you have not chosen yet can be taken here */
function showTree() { drawTree($('treebox'), openSteps() ? t => { takeStep(t); showTree(); $('treebox').querySelector('.has')?.focus(); } : undefined); $('treesay').textContent = longLife() ? 'Each time your eggs hatch, you may take one more step yourself.' : TREESAY; }
const TREESAY = $('treesay').textContent;
$('b-tree').onclick = openTree;
