
var MOB_NEW = (typeof MOB_NEW !== 'undefined' && MOB_NEW) || {};
var MOB_EDITS = (typeof MOB_EDITS !== 'undefined' && MOB_EDITS) || {};
var MOB_SNAP = {};

/* >>> MOB EDITS >>> */
MOB_NEW["slime"] = {"name":"Slime","lvl":10,"role":"m","scale":1,"beast":{"k":"slime","c1":4903018,"c2":10154152,"eye":1118481,"glow":0}};
MOB_NEW["baby_spider"] = {"name":"Baby Spider","lvl":10,"role":"f","scale":1,"beast":{"k":"spider","c1":2763312,"c2":11538480,"eye":16720418,"glow":1}};
MOB_NEW["wolf"] = {"name":"Wolf","lvl":10,"role":"m","scale":1,"beast":{"k":"wolf","c1":7829375,"c2":13619160,"eye":16763904,"glow":1}};
MOB_NEW["bat"] = {"name":"Bat","lvl":10,"role":"m","scale":1,"beast":{"k":"bat","c1":4860506,"c2":9063080,"eye":16724821,"glow":1}};
MOB_EDITS["slime"] = {"beast":{"eye":1181190},"aggro":20,"cd":1,"range":12,"tk":"magic"};
MOB_EDITS["lostsanta"] = {"tk":"","range":5,"cd":1,"aggro":30,"hp":1000000000,"def":68000,"xp":12373,"atk":50000,"body":"humanoid","scale":3.35,"animSpd":1.3,"look":{"ears":true,"bulk":1.69,"eyeGlow":false}};
MOB_EDITS["demon"] = {"gold":[600,1000],"animSpd":2.2,"scale":2.45,"range":4.46,"aggro":60,"weapon":{"kind":"greatsword","color":16730650,"glow":true},"look":{"eyeGlow":false},"xp":3000,"cd":1};
MOB_EDITS["av_eater"] = {"xp":21000,"gold":[4000,6000],"speed":3,"weapon":{"kind":"cane","color":4915178,"glow":false},"look":{"eyeGlow":false,"cape":null},"leash":110,"aggro":20};
MOB_EDITS["warden"] = {"gold":[17000,6000],"xp":21000,"weapon":{"kind":"cane","color":3817290,"glow":false},"look":{"eyeGlow":false},"leash":110,"aggro":20};
MOB_EDITS["av_reaper"] = {"xp":20200,"gold":[4000,6000],"weapon":{"kind":"cane","color":5909146,"glow":false},"look":{"eyeGlow":false},"leash":100,"aggro":20};
MOB_EDITS["av_walker"] = {"gold":[4000,6000],"xp":20000,"weapon":{"kind":"cane","color":11561727,"glow":false},"look":{"eyeGlow":false,"cape":null},"aggro":20,"leash":100};
MOB_EDITS["sc_monk"] = {"xp":19900,"gold":[4000,5000],"weapon":{"kind":"cane","color":16771402,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":100};
MOB_EDITS["sc_sentinel"] = {"xp":19800,"gold":[4000,5000],"weapon":{"kind":"cane","color":16769354,"glow":false},"look":{"bulk":1.34,"eyeGlow":false},"aggro":20,"leash":100};
MOB_EDITS["sc_assassin"] = {"xp":19700,"gold":[4000,5000],"weapon":{"kind":"cane","color":13624575,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["ow_reaver"] = {"gold":[4000,5000],"xp":19600,"weapon":{"kind":"cane","color":16738858,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["ow_knight"] = {"xp":19500,"gold":[4000,5000],"weapon":{"kind":"cane","color":1710626,"glow":false},"look":{"eyeGlow":false},"leash":110,"aggro":20};
MOB_EDITS["ow_cultist"] = {"xp":19000,"gold":[4000,5000],"weapon":{"kind":"cane","color":16730666,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["rr_witch"] = {"xp":18000,"gold":[3000,4000],"weapon":{"kind":"cane","color":8060762,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["inmate"] = {"xp":17900,"gold":[3000,4000],"weapon":{"kind":"cane","color":12105920,"glow":false},"aggro":20,"leash":110};
MOB_EDITS["rr_guardian"] = {"xp":17300,"gold":[3000,4000],"weapon":{"kind":"cane","color":6982250,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["rr_hunter"] = {"xp":17000,"gold":[3000,4000],"weapon":{"kind":"cane","color":10137738,"glow":false},"aggro":20,"leash":110};
MOB_EDITS["ft_warlock"] = {"xp":16800,"gold":[3000,4000],"weapon":{"kind":"cane","color":7002367,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["ft_golem"] = {"xp":16500,"gold":[3000,4000],"weapon":{"kind":"cane","color":10148080,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["ft_stalker"] = {"xp":16000,"gold":[3000,4000],"weapon":{"kind":"cane","color":12577023,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["cc_seer"] = {"xp":15800,"gold":[3000,4000],"weapon":{"kind":"cane","color":16742954,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["cc_brute"] = {"gold":[3000,4000],"xp":15400,"weapon":{"kind":"cane","color":3811882,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["cc_raider"] = {"xp":15100,"gold":[3000,4000],"weapon":{"kind":"cane","color":14207152,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["goldbox"] = {"xp":15000,"gold":[8000,9000],"tk":"rock","range":12,"aggro":20,"leash":110};
MOB_EDITS["edgecolossus"] = {"xp":15000,"weapon":{"kind":"cane","color":16751146,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["prisonlord"] = {"xp":13500,"weapon":{"kind":"cane","color":11158783,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["riftreaver"] = {"xp":13000,"weapon":{"kind":"cane","color":5629695,"glow":false},"look":{"eyeGlow":false},"leash":110,"aggro":20};
MOB_EDITS["reaper"] = {"xp":12800,"weapon":{"kind":"cane","color":6750190,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["voidstalker"] = {"xp":12600,"weapon":{"kind":"cane","color":11955199,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["executioner"] = {"xp":12300,"weapon":{"kind":"cane","color":16724770,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["jailer"] = {"xp":12000,"gold":[500,1082],"weapon":{"kind":"cane","color":11167487,"glow":false},"tk":"","range":2,"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["ghoul"] = {"xp":11800,"weapon":{"kind":"cane","color":6974074,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["crocwarlord"] = {"xp":11800,"weapon":{"kind":"cane","color":10132074,"glow":false},"look":{"eyeGlow":false,"cape":null},"aggro":20,"leash":110};
MOB_EDITS["tidehunter"] = {"xp":11600,"weapon":{"kind":"cane","color":6738175,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["scalebrute"] = {"xp":11300,"weapon":{"kind":"cane","color":9080726,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["bogshaman"] = {"xp":11900,"weapon":{"kind":"cane","color":6750122,"glow":false},"look":{"eyeGlow":false},"gold":[700,830],"leash":110,"aggro":20};
MOB_EDITS["bandit"] = {"xp":3000,"weapon":{"kind":"cane","color":12632256,"glow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["skeleton"] = {"xp":3000,"weapon":{"kind":"cane","color":10132122,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":118,"cd":1};
MOB_EDITS["shaman"] = {"xp":3000,"weapon":{"kind":"cane","color":11560703,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["orc"] = {"xp":3000,"weapon":{"kind":"cane","color":9080726,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["knight"] = {"xp":3000,"weapon":{"kind":"cane","color":4934502,"glow":false},"gold":[100,110],"aggro":20,"leash":110,"cd":1};
MOB_EDITS["warlord"] = {"xp":4000,"weapon":{"kind":"cane","color":9080726,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["poacher"] = {"xp":4000,"weapon":{"kind":"cane","color":9071162,"glow":false},"aggro":20,"leash":120,"cd":1};
MOB_EDITS["elf"] = {"xp":4200,"weapon":{"kind":"cane","color":10477744,"glow":false},"aggro":28,"leash":110,"cd":1};
MOB_EDITS["druid"] = {"xp":5000,"weapon":{"kind":"cane","color":8048762,"glow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["bark"] = {"xp":5200,"weapon":{"kind":"cane","color":6965802,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["satyr"] = {"xp":5800,"weapon":{"kind":"cane","color":10132122,"glow":false},"aggro":28,"leash":110,"cd":1};
MOB_EDITS["witch"] = {"xp":5600,"weapon":{"kind":"cane","color":11560703,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["sandbandit"] = {"xp":6000,"weapon":{"kind":"cane","color":13619151,"glow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["ent"] = {"xp":6000,"weapon":{"kind":"cane","color":5925418,"glow":false},"look":{"eyeGlow":false},"leash":110,"aggro":20,"cd":1};
MOB_EDITS["nomad"] = {"xp":6000,"weapon":{"kind":"cane","color":13421772,"glow":false},"aggro":20,"leash":118,"cd":1};
MOB_EDITS["scorp"] = {"xp":7000,"weapon":{"kind":"cane","color":10132010,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["mummy"] = {"xp":7000,"weapon":{"kind":"cane","color":9075280,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["wraith"] = {"xp":7800,"weapon":{"kind":"cane","color":16769126,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110,"cd":1};
MOB_EDITS["anubis"] = {"xp":7600,"weapon":{"kind":"cane","color":16766287,"glow":false},"leash":110,"aggro":20};
MOB_EDITS["frostbandit"] = {"xp":7600,"weapon":{"kind":"cane","color":12574975,"glow":false},"aggro":20,"leash":110};
MOB_EDITS["sandgolem"] = {"xp":8000,"weapon":{"kind":"cane","color":10518592,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["icegoblin"] = {"xp":8000,"weapon":{"kind":"cane","color":12574975,"glow":false},"look":{"eyeGlow":false},"aggro":20,"leash":110};
MOB_EDITS["bat"] = {"tk":"poison","range":12,"scale":1.9,"animSpd":2.35,"beast":{"glow":0}};
MOB_EDITS["treant"] = {"animSpd":2.4,"look":{"bulk":1.64,"thin":false,"bone":true,"ears":true,"eye":16711680,"armor":3421261},"weapon":{"kind":"sw_thorn","color":6982186,"glow":true},"beast":{"k":"wolf","c1":5460943,"c2":10395294,"eye":16711680,"glow":0},"scale":2.3,"xp":5015,"leash":110,"cd":1};
MOB_EDITS["pharaoh"] = {"scale":2.6,"animSpd":2.1,"aggro":20,"leash":110,"look":{"eyeGlow":false},"weapon":{"kind":"greatsword","color":16766287,"glow":false},"xp":7885,"cd":1};
MOB_EDITS["icequeen"] = {"scale":1.95,"animSpd":2.05,"cd":0.2,"leash":110,"look":{"eyeGlow":false},"weapon":{"kind":"greatsword","color":11202815,"glow":false},"xp":10824};
MOB_EDITS["overlord"] = {"animSpd":2.1,"look":{"eyeGlow":false},"weapon":{"kind":"greatsword","color":16745954,"glow":false},"xp":16954,"leash":110};
MOB_EDITS["malphas"] = {"animSpd":2.3,"look":{"eyeGlow":false},"weapon":{"kind":"greatsword","color":16753120,"glow":false},"xp":17340,"leash":110};
MOB_EDITS["abyss"] = {"animSpd":2.15,"look":{"eyeGlow":false},"atk":800,"def":90,"leash":110,"cd":1};
MOB_EDITS["santa"] = {"animSpd":2.6,"scale":2.1,"look":{"bulk":1.9,"eyeGlow":false},"weapon":{"kind":"cane","color":13637656,"glow":false},"atk":1000,"def":100,"cd":1,"leash":100};
MOB_EDITS["sobek"] = {"animSpd":2.05,"weapon":{"kind":"greatsword","color":6750122,"glow":false},"look":{"eyeGlow":false}};
MOB_EDITS["azrael"] = {"animSpd":2.1,"weapon":{"kind":"eyeblade","color":13378303,"glow":true},"leash":70,"look":{"eyeGlow":false}};
MOB_EDITS["croczilla"] = {"scale":2.45,"animSpd":2.5,"leash":120,"xp":30374,"speed":3,"cdmg":100,"crit":50};
MOB_EDITS["darksword"] = {"atk":50000,"xp":28374,"crit":30,"cdmg":5,"hp":40000000,"look":{"eyeGlow":false},"weapon":{"kind":"greatsword","color":2691126,"glow":true},"lvl":150,"def":800,"leash":120};
MOB_EDITS["gamemaster"] = {"hp":70000000,"cdmg":3,"crit":30,"def":1000,"speed":5,"xp":930237,"look":{"eyeGlow":false},"weapon":{"kind":"greatsword","color":58879,"glow":true},"atk":55000,"leash":130};
MOB_EDITS["reddragon"] = {"cdmg":450,"crit":30,"xp":80000,"gold":[25000,40000],"scale":0.9,"animSpd":2,"tk":"","range":1,"atk":30000,"def":500,"speed":5.4,"leash":150};
MOB_EDITS["icemage"] = {"weapon":{"kind":"cane","color":6742271,"glow":false},"xp":8000,"leash":110,"aggro":20};
MOB_EDITS["draugr"] = {"weapon":{"kind":"cane","color":10473704,"glow":false},"look":{"bald":true,"hair":null,"eyeGlow":false},"xp":8500,"leash":110,"aggro":20};
MOB_EDITS["berserker"] = {"weapon":{"kind":"cane","color":12569048,"glow":false},"xp":8600,"leash":110,"aggro":20};
MOB_EDITS["yeti"] = {"weapon":{"kind":"cane","color":11579568,"glow":false},"look":{"eyeGlow":false},"xp":8800,"aggro":20,"leash":110};
MOB_EDITS["thug"] = {"weapon":{"kind":"cane","color":8947848,"glow":false},"xp":8800,"aggro":20,"leash":110};
MOB_EDITS["frostgiant"] = {"weapon":{"kind":"cane","color":10473727,"glow":false},"xp":8000,"aggro":20,"leash":110};
MOB_EDITS["punk"] = {"weapon":{"kind":"cane","color":16726736,"glow":false},"xp":8300,"aggro":20,"leash":110};
MOB_EDITS["guard"] = {"weapon":{"kind":"cane","color":11184810,"glow":false},"xp":8600,"aggro":20,"leash":110};
MOB_EDITS["assassin"] = {"weapon":{"kind":"cane","color":16726586,"glow":false},"look":{"eyeGlow":false},"xp":8900,"aggro":20,"leash":110};
MOB_EDITS["zombie"] = {"weapon":{"kind":"cane","color":11579568,"glow":false},"look":{"eyeGlow":false},"xp":9000,"aggro":20,"leash":110};
MOB_EDITS["ninja"] = {"weapon":{"kind":"cane","color":65484,"glow":false},"look":{"eyeGlow":false},"xp":9100,"aggro":20,"leash":110};
MOB_EDITS["imp"] = {"weapon":{"kind":"cane","color":16738858,"glow":false},"look":{"eyeGlow":false},"xp":9200,"aggro":20,"leash":110};
MOB_EDITS["cultist"] = {"weapon":{"kind":"cane","color":11151914,"glow":false},"look":{"eyeGlow":false},"xp":9300,"aggro":20,"leash":110};
MOB_EDITS["mech"] = {"weapon":{"kind":"cane","color":3394815,"glow":false},"look":{"eyeGlow":false},"xp":9600,"aggro":20,"leash":110};
MOB_EDITS["fallen"] = {"weapon":{"kind":"cane","color":9079551,"glow":false},"look":{"eyeGlow":false,"eye":16711680},"xp":9800,"aggro":20,"leash":110};
MOB_EDITS["hellknight"] = {"weapon":{"kind":"cane","color":16730650,"glow":false},"look":{"eyeGlow":false},"xp":9900,"aggro":20,"leash":110};
MOB_EDITS["lavabrute"] = {"weapon":{"kind":"cane","color":16738842,"glow":false},"look":{"eyeGlow":false},"xp":10200,"aggro":20,"leash":110};
MOB_EDITS["demonmage"] = {"weapon":{"kind":"cane","color":16729343,"glow":false},"look":{"eyeGlow":false},"xp":10000,"leash":110,"aggro":20};
MOB_EDITS["pitlord"] = {"weapon":{"kind":"cane","color":16722432,"glow":false},"look":{"eyeGlow":false},"xp":10500,"aggro":20,"leash":110};
MOB_EDITS["hatchling"] = {"weapon":{"kind":"cane","color":10141834,"glow":false},"look":{"eyeGlow":false},"xp":11000,"aggro":20,"leash":110};
MOB_EDITS["lurker"] = {"weapon":{"kind":"cane","color":6969914,"glow":false},"look":{"eyeGlow":false},"xp":11300,"aggro":20,"leash":110};
MOB_EDITS["crocwar"] = {"weapon":{"kind":"cane","color":11581608,"glow":false},"look":{"eyeGlow":false},"xp":11700,"aggro":20,"leash":110};
MOB_EDITS["kierupt"] = {"weapon":{"kind":"cane","color":13421772,"glow":false},"xp":15000,"aggro":20,"leash":110};
MOB_EDITS["thesilent"] = {"weapon":{"kind":"cane","color":13421772,"glow":false},"xp":15000,"aggro":20,"leash":110};
MOB_EDITS["goblin"] = {"look":{"eyeGlow":false},"weapon":{"kind":"cane","color":11579568,"glow":false},"xp":3000,"aggro":20,"leash":110,"cd":1};
MOB_EDITS["wolf"] = {"beast":{"glow":0}};
MOB_EDITS["baby_spider"] = {"beast":{"glow":0}};
MOB_EDITS["fakeold"] = {"xp":15000,"aggro":20,"leash":110};
MOB_EDITS["socmiya"] = {"xp":15000,"aggro":20,"leash":110};
MOB_EDITS["ar_wolf"] = {"xp":23600,"leash":110,"aggro":20,"cd":0.8};
MOB_EDITS["ar_golem"] = {"xp":23600,"leash":110,"aggro":20,"cd":0.8};
MOB_EDITS["ar_spider"] = {"xp":23600,"leash":110,"aggro":20,"cd":0.7};
MOB_EDITS["sl_dragon"] = {"speed":7,"hp":9000000,"xp":55593,"scale":1.45,"animSpd":3,"aggro":20,"leash":150,"cd":0.5};
MOB_EDITS["sl_dark"] = {"speed":7,"hp":9000000,"xp":55593,"scale":1.55,"animSpd":3,"aggro":20,"leash":158,"cd":0.5};
MOB_EDITS["sl_white"] = {"speed":7,"hp":9000000,"xp":55593,"animSpd":3,"scale":1.5,"cd":0.5,"aggro":20,"leash":150};
/* <<< MOB EDITS <<< */


function mobClone(o) { return JSON.parse(JSON.stringify(o)); }
function mobCreate(key, n) {
  delete MOB_SNAP[key];
  var look = Object.assign({ skin: 0x8a8a8a, shirt: 0x6a6a6a, pants: 0x4a4a4a, hair: null, bald: true }, n.look || {});
  var T = E(key, n.name || key, n.lvl || 1, n.role || 'm', n.scale || 1, n.weapon || null, look, n.boss ? { boss: true } : null);
  T.custom = true; if (n.beast) T.beast = mobClone(n.beast); return T;
}
function mobEditApply(key) {
  var T = ENEMY_TYPES[key]; if (!T) return;
  if (!MOB_SNAP[key]) MOB_SNAP[key] = mobClone(T);
  var sn = MOB_SNAP[key], e = MOB_EDITS[key];
  Object.keys(T).forEach(function (k) { if (!(k in sn)) delete T[k]; });
  Object.keys(sn).forEach(function (k) { T[k] = mobClone(sn[k]); });       // start from the original, then lay the edit over it
  if (!e) return;
  ['name', 'lvl', 'hp', 'atk', 'def', 'speed', 'cd', 'range', 'aggro', 'leash', 'xp', 'scale', 'animSpd'].forEach(function (k) { if (e[k] != null) T[k] = e[k]; });
  if (e.crit != null) T.crit = e.crit / 100;
  if (e.cdmg != null) T.cdmg = e.cdmg;
  if (e.gold) T.gold = e.gold.slice();
  if (e.tk != null) { if (e.tk) T.throwKind = e.tk; else delete T.throwKind; }
  if (e.look) T.look = Object.assign({}, T.look, e.look);
  if (e.weapon != null) T.weapon = e.weapon ? { kind: e.weapon.kind, color: e.weapon.color, glow: !!e.weapon.glow } : null;
  if (e.beast) T.beast = Object.assign({}, T.beast || {}, e.beast);
  if (e.body === 'humanoid') delete T.beast;
}
function mobEditApplyAll() {
  Object.keys(MOB_NEW).forEach(function (k) { if (!ENEMY_TYPES[k] || ENEMY_TYPES[k].custom) mobCreate(k, MOB_NEW[k]); });
  Object.keys(MOB_EDITS).forEach(mobEditApply);
}
mobEditApplyAll();
