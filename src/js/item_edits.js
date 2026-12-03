
var ITEM_EDITS = (typeof ITEM_EDITS !== 'undefined' && ITEM_EDITS) || {};
var ITEM_SNAP = {};

/* >>> ITEM EDITS >>> */
ITEM_EDITS["weapon1"] = {"color":16711935,"glow":false,"rare":false,"fx":"fire","size":1.8,"kind":"sword","parts":[{"s":"box","x":-0.01,"y":0.47,"z":0,"w":0.02,"h":0.74,"d":0.09,"rx":0,"ry":0,"rz":0,"c":9044106,"g":1,"m":0,"a":0.4}]};
ITEM_EDITS["wings2"] = {"size":1.7};
ITEM_EDITS["wings3"] = {"size":1.6};
ITEM_EDITS["wings4"] = {"size":1.55};
ITEM_EDITS["wings5"] = {"size":1.6};
ITEM_EDITS["boss_wings"] = {"size":1.65,"parts":[{"s":"gem","x":-0.89,"y":0.38,"z":-0.26,"w":0.11,"h":0.29,"d":0.12,"rx":-2.18,"ry":-0.26,"rz":-0.86,"c":16711680,"g":1,"m":1,"sa":"x","orb":-0.1,"sp":0.6,"a":0.8}]};
ITEM_EDITS["santa_wings"] = {"size":1.55,"parts":[{"s":"gem","x":0.57,"y":0.05,"z":-0.1,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":1}]};
ITEM_EDITS["cel_wings"] = {"size":1.55,"parts":[{"s":"gem","x":0.3,"y":0.5,"z":-0.1,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":1}]};
ITEM_EDITS["dragon_wings"] = {"size":1.2,"color":16711680,"fx":"neon","rare":false,"glow":true,"aur":"#ffd54f","aurN":3,"st":{"exp":0,"spd":3,"def":0},"model":"dragon","parts":[{"s":"gem","x":0.03,"y":0.69,"z":0.02,"w":0.27,"h":0.25,"d":0.18,"rx":0.82,"ry":1.9,"rz":0,"c":7874857,"g":1,"m":0,"sp":5.8,"orb":0.6,"a":0.7}]};
ITEM_EDITS["dragon_sword"] = {"parts":[{"s":"box","x":0,"y":0.11,"z":0.01,"w":0.08,"h":0.1,"d":0.4,"rx":0,"ry":1.54,"rz":2.9,"c":16711680,"g":1,"m":0,"a":0.25},{"s":"gem","x":0,"y":0.13,"z":0,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":0},{"s":"gem","x":0,"y":0.46,"z":0,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":0},{"s":"gem","x":0,"y":0.9,"z":0,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":0},{"s":"box","x":0.01,"y":0.6,"z":0,"w":0.19,"h":0.87,"d":0.12,"rx":-0.02,"ry":-0.68,"rz":0,"c":16726554,"g":1,"m":0,"a":0.25},{"s":"gem","x":0.14,"y":0.28,"z":0.06,"w":0.07,"h":0.06,"d":0.05,"rx":0,"ry":2.28,"rz":0,"c":16734762,"g":1,"m":1,"sp":-5.1,"orb":-3.2,"sa":"z"},{"s":"gem","x":0.13,"y":0.11,"z":0,"w":0.17,"h":0.15,"d":0.14,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":1,"a":0.6}],"size":1.65,"st":{"spd":3}};
ITEM_EDITS["weapon0"] = {"size":1.7};
ITEM_EDITS["weapon2"] = {"size":1.75,"parts":[{"s":"gem","x":0.12,"y":0.11,"z":0,"w":0.09,"h":0.09,"d":0.1,"rx":0,"ry":0,"rz":0,"c":5391385,"g":1,"m":1}]};
ITEM_EDITS["weapon5"] = {"size":1.5,"parts":[{"s":"box","x":-0.09,"y":0.78,"z":0.01,"w":0.08,"h":0.17,"d":0.01,"rx":0,"ry":0.04,"rz":0.76,"c":14079488,"g":1,"m":0,"a":0.55},{"s":"box","x":-0.1,"y":0.33,"z":0.01,"w":0.08,"h":0.17,"d":0.01,"rx":0,"ry":0.04,"rz":0.76,"c":14079488,"g":1,"m":0,"a":0.55},{"s":"box","x":0,"y":0.67,"z":0,"w":0.23,"h":1.11,"d":0.02,"rx":0,"ry":0,"rz":0,"c":16776960,"g":1,"m":0,"a":0.55}]};
ITEM_EDITS["dragon_blade"] = {"size":1.6,"parts":[{"s":"cone","x":0,"y":0.33,"z":0,"w":0.08,"h":0.46,"d":0.07,"rx":0,"ry":0,"rz":0,"c":16711680,"g":1,"m":0,"a":0.6},{"s":"cone","x":-0.1,"y":0.26,"z":0,"w":0.08,"h":0.29,"d":0.04,"rx":0,"ry":0,"rz":0,"c":16711680,"g":0,"m":1,"a":0.4}]};
ITEM_EDITS["santa_weapon"] = {"size":1.6};
ITEM_EDITS["cel_weapon"] = {"size":1.6,"aur":"#ff0000","aurN":1,"parts":[{"s":"ball","x":0,"y":0.12,"z":0,"w":0.07,"h":0.11,"d":0.07,"rx":-0.6,"ry":-0.94,"rz":-1.2,"c":0,"g":1,"m":0},{"s":"ball","x":0,"y":0.43,"z":0,"w":0.07,"h":0.11,"d":0.07,"rx":-0.6,"ry":-0.94,"rz":-1.2,"c":0,"g":1,"m":0},{"s":"ball","x":-0.01,"y":0.84,"z":0,"w":0.07,"h":0.11,"d":0.07,"rx":-0.6,"ry":-0.94,"rz":-1.2,"c":0,"g":1,"m":0},{"s":"box","x":-0.14,"y":0.15,"z":0,"w":0.12,"h":0.02,"d":0.03,"rx":0.16,"ry":-0.02,"rz":-0.78,"c":4911359,"g":1,"m":1},{"s":"box","x":0,"y":0.68,"z":0,"w":0.23,"h":1.13,"d":0.05,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":0,"a":0.6}]};
ITEM_EDITS["godzilla_sword"] = {"size":1.35,"st":{"atk":1500,"crit":1,"cdmg":2,"spd":1},"parts":[{"s":"cone","x":-0.02,"y":1.85,"z":0,"w":0.11,"h":0.1,"d":0.64,"rx":0,"ry":0,"rz":0,"c":2186731,"g":1,"m":0},{"s":"cone","x":0,"y":1.52,"z":0,"w":0.11,"h":0.1,"d":0.44,"rx":-0.08,"ry":-0.02,"rz":0.26,"c":2186731,"g":1,"m":0},{"s":"cone","x":-0.01,"y":1.21,"z":0,"w":0.11,"h":0.1,"d":0.39,"rx":0,"ry":0,"rz":0,"c":2186731,"g":1,"m":0},{"s":"cone","x":-0.02,"y":0.89,"z":0,"w":0.11,"h":0.1,"d":0.29,"rx":0,"ry":0,"rz":0,"c":2186731,"g":1,"m":0}],"aur":"#ffd54f","aurN":2};
ITEM_EDITS["bow1"] = {"size":1.25,"parts":[{"s":"box","x":0,"y":0.13,"z":0,"w":0.06,"h":0.82,"d":0.02,"rx":-3.14,"ry":0,"rz":0,"c":65535,"g":1,"m":0},{"s":"ball","x":0,"y":0.25,"z":0,"w":0.1,"h":0.1,"d":0.1,"rx":0,"ry":0,"rz":0,"c":65535,"g":1,"m":0},{"s":"cone","x":0.06,"y":0.32,"z":0.02,"w":0.01,"h":0.3,"d":0.09,"rx":0.02,"ry":0.16,"rz":0,"c":65535,"g":1,"m":1,"a":0.3}]};
ITEM_EDITS["godzilla_bow"] = {"size":1.25,"aur":"#00ffff","aurN":2,"lvl":1,"st":{"atk":1500,"crit":1,"cdmg":2}};
ITEM_EDITS["helmet1"] = {"size":0.95};
ITEM_EDITS["santaset_helmet"] = {"size":1.15};
ITEM_EDITS["god_helmet"] = {"size":1.05,"lvl":1,"st":{"atk":100}};
ITEM_EDITS["cel_helmet"] = {"size":1.1,"parts":[{"s":"cone","x":0.16,"y":0.43,"z":0.25,"w":0.08,"h":0.3,"d":0.08,"rx":0.62,"ry":0,"rz":0,"c":16711680,"g":0,"m":1,"a":0.7},{"s":"ball","x":0.2,"y":0.13,"z":0.01,"w":0.14,"h":0.14,"d":0.14,"rx":0,"ry":0,"rz":0,"c":16711680,"g":1,"m":1}]};
ITEM_EDITS["dragon_helmet"] = {"fx":"neon","rare":false,"glow":false,"parts":[{"s":"cone","x":0.22,"y":0.26,"z":0.02,"w":0.08,"h":0.59,"d":0.14,"rx":-0.38,"ry":-0.02,"rz":-1.52,"c":15786680,"g":0,"m":1,"a":0.85},{"s":"cone","x":0.16,"y":0.29,"z":-0.32,"w":0.13,"h":0.48,"d":0.19,"rx":-1.08,"ry":0,"rz":0,"c":15090944,"g":1,"m":1},{"s":"box","x":-0.12,"y":0.05,"z":0.2,"w":0.04,"h":0.1,"d":0.04,"rx":0,"ry":0,"rz":0,"c":16711680,"g":1,"m":1}],"st":{"spd":3,"absorb":4}};
ITEM_EDITS["dragon_armor"] = {"size":1.25,"model":"ct2","parts":[{"s":"cone","x":0.38,"y":0.42,"z":-0.02,"w":0.23,"h":0.3,"d":0.22,"rx":-0.12,"ry":0.08,"rz":-1.58,"c":16776960,"g":0,"m":1,"a":0.85},{"s":"ball","x":0.8,"y":0.25,"z":-0.02,"w":0.14,"h":0.16,"d":0.12,"rx":3.14,"ry":-3.14,"rz":-3.14,"c":12211798,"g":1,"m":1,"sp":8,"orb":6,"sa":"z","a":0.3},{"s":"ball","x":0.85,"y":-0.2,"z":-1.12,"w":0.14,"h":0.16,"d":0.12,"rx":3.14,"ry":-3.14,"rz":-3.14,"c":16776960,"g":1,"m":1,"sp":8,"orb":6,"sa":"z","a":0.25},{"s":"cone","x":0.3,"y":0.45,"z":0.14,"w":0.1,"h":0.1,"d":0.1,"rx":1.74,"ry":-0.12,"rz":0,"c":16776960,"g":1,"m":1},{"s":"cone","x":0.27,"y":0.44,"z":-0.15,"w":0.1,"h":0.1,"d":0.1,"rx":1.54,"ry":-0.02,"rz":3.14,"c":16776960,"g":1,"m":1},{"s":"cone","x":0.11,"y":0.16,"z":-0.24,"w":0.1,"h":0.31,"d":0.1,"rx":0,"ry":1.62,"rz":-1.52,"c":16776960,"g":1,"m":1},{"s":"cone","x":0.15,"y":0.17,"z":0.14,"w":0.1,"h":0.35,"d":0.1,"rx":1.42,"ry":1.58,"rz":0.06,"c":16776960,"g":1,"m":1}],"st":{"spd":2}};
ITEM_EDITS["dragon_pants"] = {"parts":[{"s":"cone","x":-0.01,"y":-0.32,"z":0.14,"w":0.08,"h":0.16,"d":0.08,"rx":1.44,"ry":0,"rz":0.14,"c":15786680,"g":0,"m":1,"a":0.95},{"s":"cone","x":-0.01,"y":-0.59,"z":0.13,"w":0.08,"h":0.16,"d":0.08,"rx":1.44,"ry":0,"rz":0.14,"c":15786680,"g":0,"m":1,"a":0.95},{"s":"box","x":0.08,"y":-0.29,"z":0.01,"w":0.08,"h":0.31,"d":0.08,"rx":0.02,"ry":0,"rz":-0.02,"c":16777215,"g":1,"m":1,"a":0.35},{"s":"box","x":0.02,"y":-0.58,"z":0.01,"w":0.23,"h":0.09,"d":0.31,"rx":0.08,"ry":0.04,"rz":-0.04,"c":16777215,"g":1,"m":1,"a":0.85}],"st":{"spd":2}};
ITEM_EDITS["cel_gloves"] = {"parts":[{"s":"cone","x":0,"y":-0.23,"z":0.12,"w":0.17,"h":0.16,"d":0.15,"rx":-2.68,"ry":1.68,"rz":-1.842,"c":65535,"g":0,"m":1}]};
ITEM_EDITS["cos_johny_mask"] = {"parts":[{"s":"ball","x":0.18,"y":0.17,"z":-0.01,"w":0.22,"h":0.19,"d":0.17,"rx":0,"ry":0,"rz":0,"c":35071,"g":1,"m":1,"a":0.5},{"s":"gem","x":-0.01,"y":0.05,"z":0.2,"w":0.24,"h":0.24,"d":0.12,"rx":0,"ry":0,"rz":0,"c":65535,"g":1,"m":0,"a":0.7},{"s":"box","x":0,"y":0.31,"z":-0.13,"w":0.06,"h":0.41,"d":0.34,"rx":0,"ry":0,"rz":0,"c":65535,"g":1,"m":1,"a":0.45},{"s":"box","x":0,"y":0.45,"z":0.1,"w":0.04,"h":0.35,"d":0.12,"rx":0,"ry":0,"rz":0,"c":255,"g":1,"m":1,"a":0.35}]};
ITEM_EDITS["cos_sw_storm"] = {"rare":true,"fx":"ice","aur":"#00ffff","aurN":1,"size":1.4};
ITEM_EDITS["cos_king_crown"] = {"size":0.9,"glow":true,"rare":true,"fx":"gold","aur":"#ffd54f","aurN":1,"st":{"exp":80}};
ITEM_EDITS["cos_ssj3"] = {"color":16776960,"size":0.6,"parts":[{"s":"ring","x":0,"y":0.35,"z":0.08,"w":0.67,"h":0.74,"d":0.75,"rx":1.57,"ry":0,"rz":0,"c":16766287,"g":1,"m":1},{"s":"box","x":0,"y":0.49,"z":-0.01,"w":0.65,"h":0.28,"d":0.67,"rx":-3.08,"ry":0,"rz":0,"c":16776960,"g":1,"m":1},{"s":"gem","x":0.23,"y":0.75,"z":0.09,"w":0.11,"h":0.7,"d":0.25,"rx":-0.36,"ry":-0.68,"rz":0.28,"c":16776960,"g":1,"m":1},{"s":"cone","x":0.24,"y":0.65,"z":-0.18,"w":0.2,"h":0.7,"d":0.31,"rx":-0.7,"ry":0,"rz":0,"c":16776960,"g":0,"m":1},{"s":"box","x":0.16,"y":0.25,"z":-0.14,"w":0.3,"h":0.36,"d":0.44,"rx":0,"ry":0,"rz":0,"c":16776960,"g":1,"m":1}]};
ITEM_EDITS["cos_ssj_wings"] = {"parts":[{"s":"cone","x":0.22,"y":0.32,"z":-0.45,"w":0.187,"h":0.85,"d":0.121,"rx":-0.52,"ry":-2.02,"rz":0.62,"c":16776960,"g":0,"m":1,"a":0.9},{"s":"cone","x":0.21,"y":-0.3,"z":-0.37,"w":0.13,"h":0.73,"d":0.13,"rx":-2.2,"ry":-0.3,"rz":-0.24,"c":16776960,"g":0,"m":1,"sp":-0.1}],"rare":true,"fx":"neon","glow":true,"aur":"#ffd54f","aurN":2};
ITEM_EDITS["cos_wing_halo"] = {"size":1.25,"glow":true,"rare":true,"fx":"galaxy","aur":"#ffd54f","aurN":1,"parts":[{"s":"knot","x":0.26,"y":0.5,"z":-0.1,"w":0.3,"h":0.2,"d":0.24,"rx":-0.78,"ry":0,"rz":0,"c":65535,"g":1,"m":1}]};
ITEM_EDITS["cos_wing_ember"] = {"size":1.3,"model":"cw4","glow":false,"rare":true,"fx":"neon","aur":"#ff0000","aurN":1,"parts":[{"s":"gem","x":0,"y":-0.13,"z":0.01,"w":0.35,"h":0.33,"d":0.35,"rx":0.08,"ry":0,"rz":-0.56,"c":14876672,"g":1,"m":0,"a":0.7}]};
ITEM_EDITS["cos_wing_jet"] = {"size":1.25,"parts":[{"s":"gem","x":0.27,"y":0.47,"z":-0.1,"w":0.16,"h":0.36,"d":0.24,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":1,"sp":1.5},{"s":"box","x":0.3,"y":0.2,"z":-0.1,"w":0.71,"h":0.1,"d":0.1,"rx":0,"ry":0,"rz":0,"c":65535,"g":1,"m":1,"a":0.25}]};
ITEM_EDITS["cos_sw_plasma"] = {"size":1.3};
ITEM_EDITS["cos_hair_ice"] = {"size":0.9,"parts":[{"s":"box","w":0.4,"h":0.14,"d":0.4,"x":0,"y":0.37,"z":0,"rx":0,"ry":0,"rz":0,"c":5947624,"g":1,"m":0},{"s":"box","w":0.4,"h":0.3,"d":0.12,"x":0,"y":0.22,"z":-0.17,"rx":0,"ry":0,"rz":0,"c":5947624,"g":1,"m":0},{"s":"box","w":0.06,"h":0.22,"d":0.2,"x":-0.2,"y":0.24,"z":-0.02,"rx":0,"ry":0,"rz":0,"c":5947624,"g":1,"m":0},{"s":"box","w":0.06,"h":0.22,"d":0.2,"x":0.2,"y":0.24,"z":-0.02,"rx":0,"ry":0,"rz":0,"c":5947624,"g":1,"m":0},{"s":"box","w":0.004,"h":0.004,"d":0.004,"x":-0.386,"y":1.058,"z":-0.35,"rx":0,"ry":0,"rz":0,"c":16777215,"g":1,"m":0},{"s":"box","w":0.036,"h":0.036,"d":0.036,"x":0.35,"y":0.498,"z":0.344,"rx":0,"ry":0,"rz":0,"c":16777215,"g":1,"m":1},{"s":"box","w":0.028,"h":0.028,"d":0.028,"x":-0.293,"y":0.638,"z":0.003,"rx":0,"ry":0,"rz":0,"c":16777215,"g":1,"m":0},{"s":"box","w":0.02,"h":0.02,"d":0.02,"x":0.219,"y":0.778,"z":-0.347,"rx":0,"ry":0,"rz":0,"c":16777215,"g":1,"m":0},{"s":"box","x":0.02,"y":0.42,"z":-0.01,"w":0.51,"h":0.11,"d":0.63,"rx":0,"ry":-0.06,"rz":0,"c":65535,"g":1,"m":0,"a":0.85},{"s":"gem","x":-0.14,"y":0.73,"z":0.1,"w":0.15,"h":0.37,"d":0.13,"rx":0,"ry":0,"rz":0,"c":65535,"g":1,"m":1,"sp":3},{"s":"gem","x":0.15,"y":0.72,"z":-0.11,"w":0.15,"h":0.37,"d":0.13,"rx":0,"ry":0,"rz":0,"c":65535,"g":1,"m":1,"sp":1.6}],"glow":true,"rare":true,"fx":"ice","hide":1};
ITEM_EDITS["dragon_gloves"] = {"st":{"spd":2},"parts":[{"s":"gem","x":0,"y":-0.23,"z":0.1,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":16776960,"g":1,"m":1},{"s":"gem","x":0.11,"y":-0.22,"z":-0.01,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":16776960,"g":1,"m":1},{"s":"box","x":0,"y":-0.23,"z":0,"w":0.29,"h":0.01,"d":0.27,"rx":0,"ry":0,"rz":0,"c":16776960,"g":1,"m":1},{"s":"box","x":0.01,"y":-0.29,"z":-0.12,"w":0.12,"h":0.22,"d":0.04,"rx":-3.14,"ry":0,"rz":0,"c":16776960,"g":1,"m":1}],"aur":"#ffd54f","aurN":1,"size":0.95};
ITEM_EDITS["godset_wings"] = {"size":1.5,"parts":[{"s":"box","x":-0.04,"y":0.02,"z":-0.11,"w":0.11,"h":0.07,"d":0.07,"rx":0,"ry":0,"rz":0,"c":3401960,"g":1,"m":0},{"s":"gem","x":0.81,"y":0.73,"z":-0.48,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":1}]};
ITEM_EDITS["weapon4"] = {"size":1.5,"parts":[{"s":"ball","x":0,"y":-0.14,"z":0,"w":0.08,"h":0.09,"d":0.09,"rx":1.57,"ry":0,"rz":0,"c":16725558,"g":1,"m":0},{"s":"gem","x":0,"y":-0.2,"z":0,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":16711680,"g":1,"m":0},{"s":"box","w":0.03,"h":0.45,"d":0.07,"x":0.01,"y":0.09,"z":0,"rx":0,"ry":0,"rz":0,"c":4868682,"g":1,"m":0,"a":0.6},{"s":"box","w":0.3,"h":0.035,"d":0.06,"x":0,"y":0.11,"z":0,"rx":0,"ry":0,"rz":0,"c":14698042,"g":1,"m":0},{"s":"box","w":0.13,"h":1.15,"d":0.018,"x":0,"y":0.695,"z":0,"rx":0,"ry":0,"rz":0,"c":14698042,"g":1,"m":0},{"s":"box","w":0.078,"h":0.08,"d":0.018,"x":0,"y":1.31,"z":0,"rx":0,"ry":0,"rz":0,"c":14698042,"g":1,"m":0}],"hide":1};
ITEM_EDITS["weapon3"] = {"size":1.8,"parts":[{"s":"ring","x":0,"y":0.11,"z":0,"w":0.17,"h":0.18,"d":0.18,"rx":1.57,"ry":0,"rz":0,"c":16448,"g":1,"m":0}]};
ITEM_EDITS["boss_weapon"] = {"size":1.2,"parts":[{"s":"ring","x":0,"y":0.16,"z":0,"w":0.38,"h":0.26,"d":0.37,"rx":-3.14,"ry":0,"rz":0.04,"c":5197823,"g":1,"m":0,"a":0.4},{"s":"box","x":0,"y":0.45,"z":0,"w":0.05,"h":0.76,"d":0.12,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":0,"a":0.65}]};
ITEM_EDITS["boss_helmet"] = {"size":1.1};
ITEM_EDITS["helmet5"] = {"parts":[{"s":"box","x":0,"y":0.13,"z":0.18,"w":0.41,"h":0.22,"d":0.06,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":1,"a":0.5}]};
ITEM_EDITS["helmet4"] = {"parts":[{"s":"box","w":0.39,"h":0.19,"d":0.39,"x":0,"y":0.29,"z":0,"rx":0,"ry":0,"rz":0,"c":14698042,"g":0,"m":0},{"s":"box","w":0.45,"h":0.15,"d":0.17,"x":0,"y":0.15,"z":0.15,"rx":0,"ry":0,"rz":0,"c":1118481,"g":0,"m":0,"a":0.35},{"s":"box","w":0.05,"h":0.15,"d":0.22,"x":0,"y":0.29,"z":0.15,"rx":0,"ry":0,"rz":0,"c":13378082,"g":1,"m":0,"a":0.45},{"s":"box","w":0.4,"h":0.2,"d":0.34,"x":0,"y":0.13,"z":-0.02,"rx":0,"ry":0,"rz":0,"c":14698042,"g":0,"m":0,"a":0.65},{"s":"box","x":0.16,"y":0.39,"z":-0.12,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":16711680,"g":1,"m":1,"a":0.2}],"hide":1};
ITEM_EDITS["santaset_gloves"] = {"parts":[{"s":"box","x":0,"y":-0.21,"z":0.01,"w":0.05,"h":0.22,"d":0.25,"rx":0,"ry":0,"rz":0,"c":12105912,"g":1,"m":1}]};
ITEM_EDITS["boss_gloves"] = {"parts":[{"s":"box","x":0.1,"y":-0.18,"z":0.09,"w":0.08,"h":0.07,"d":0.09,"rx":0,"ry":0,"rz":0,"c":65535,"g":1,"m":1}]};
ITEM_EDITS["wings1"] = {"size":1.3};
ITEM_EDITS["white_angel_sword"] = {"size":1.45,"fx":"#ffffff","color":16777215,"glow":false,"parts":[{"s":"box","x":0,"y":0.68,"z":0,"w":0.26,"h":1.08,"d":0.05,"rx":0,"ry":0,"rz":0,"c":16777215,"g":1,"m":0,"a":0.65},{"s":"box","x":0.17,"y":0.51,"z":0,"w":0.05,"h":0.61,"d":0.03,"rx":0,"ry":0,"rz":0,"c":11908419,"g":0,"m":1},{"s":"box","x":0,"y":0.6,"z":0,"w":0.03,"h":0.93,"d":0.08,"rx":0,"ry":0,"rz":0,"c":10592573,"g":0,"m":0},{"s":"box","x":0.12,"y":0.2,"z":0,"w":0.06,"h":0.19,"d":0.02,"rx":0.04,"ry":0.06,"rz":-0.84,"c":16776960,"g":0,"m":1}],"st":{"absorb":5,"spd":3}};
ITEM_EDITS["white_angel_helmet"] = {"size":0.9,"parts":[{"s":"box","x":0,"y":0.16,"z":-0.07,"w":0.44,"h":0.35,"d":0.31,"rx":-3.14,"ry":0,"rz":0,"c":16777215,"g":1,"m":0,"a":0.8},{"s":"box","x":0,"y":-0.03,"z":0.18,"w":0.28,"h":0.24,"d":0.12,"rx":0,"ry":0,"rz":0,"c":16777215,"g":1,"m":0,"a":0.85},{"s":"box","x":0,"y":0.13,"z":0.14,"w":0.44,"h":0.27,"d":0.06,"rx":0,"ry":0,"rz":0,"c":15132227,"g":0,"m":0}],"st":{"absorb":6,"spd":3}};
ITEM_EDITS["white_angel_armor"] = {"parts":[{"s":"box","x":0,"y":0.02,"z":0.01,"w":0.58,"h":0.05,"d":0.33,"rx":0,"ry":0,"rz":0.24,"c":16766287,"g":0,"m":1,"a":0.8},{"s":"ring","x":0,"y":0.03,"z":0.15,"w":0.15,"h":0.13,"d":0.32,"rx":0,"ry":0,"rz":0,"c":12105792,"g":1,"m":1},{"s":"box","x":0,"y":0.28,"z":0.11,"w":0.05,"h":0.57,"d":0.12,"rx":0,"ry":0,"rz":0,"c":13750601,"g":0,"m":1},{"s":"box","x":0,"y":0.35,"z":0.13,"w":0.43,"h":0.04,"d":0.06,"rx":-0.04,"ry":3.14,"rz":0.02,"c":13750601,"g":0,"m":0},{"s":"gem","x":0,"y":0.35,"z":0.16,"w":0.12,"h":0.16,"d":0.12,"rx":0,"ry":0,"rz":0,"c":4911359,"g":1,"m":1},{"s":"box","x":0.46,"y":0.49,"z":-0.01,"w":0.28,"h":0.08,"d":0.26,"rx":0,"ry":0,"rz":0,"c":12895279,"g":0,"m":1},{"s":"cone","x":0.38,"y":0.67,"z":0.01,"w":0.09,"h":0.35,"d":0.1,"rx":-0.4,"ry":0.06,"rz":0.02,"c":16766287,"g":0,"m":1},{"s":"cone","x":0.38,"y":0.67,"z":-0.12,"w":0.09,"h":0.35,"d":0.1,"rx":-0.4,"ry":0.06,"rz":0.02,"c":14274883,"g":0,"m":1},{"s":"ring","x":0.13,"y":0.24,"z":-0.34,"w":0.19,"h":0.18,"d":0.22,"rx":0,"ry":0,"rz":0,"c":14737457,"g":0,"m":1},{"s":"box","x":0,"y":0.24,"z":-0.36,"w":0.27,"h":0.04,"d":0.04,"rx":0,"ry":0,"rz":0,"c":13092652,"g":0,"m":0}],"st":{"absorb":6,"spd":3}};
ITEM_EDITS["white_angel_pants"] = {"parts":[{"s":"box","x":0,"y":-0.6,"z":0.11,"w":0.05,"h":0.23,"d":0.03,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":1},{"s":"ring","x":0,"y":-0.25,"z":0,"w":0.16,"h":0.19,"d":1.23,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":1},{"s":"box","x":0.1,"y":-0.25,"z":0,"w":0.06,"h":0.05,"d":0.26,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":1},{"s":"box","x":0.13,"y":-0.25,"z":0,"w":0.01,"h":0.36,"d":0.04,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":1},{"s":"box","x":0,"y":-0.6,"z":-0.07,"w":0.24,"h":0.1,"d":0.1,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":1}],"st":{"spd":3,"absorb":6}};
ITEM_EDITS["white_angel_gloves"] = {"parts":[{"s":"ring","x":0,"y":-0.21,"z":0,"w":0.12,"h":0.12,"d":1.27,"rx":0,"ry":-0.08,"rz":0,"c":16766287,"g":0,"m":1},{"s":"box","x":0.08,"y":-0.18,"z":0,"w":0.08,"h":0.03,"d":0.27,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":1},{"s":"box","x":0.08,"y":-0.25,"z":0,"w":0.08,"h":0.03,"d":0.27,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":1}],"st":{"absorb":8,"spd":3,"crit":1,"cdmg":1,"mpr":50}};
ITEM_EDITS["white_angel_wings"] = {"parts":[{"s":"box","x":0,"y":0.24,"z":-0.29,"w":0.05,"h":0.64,"d":0.04,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":0},{"s":"box","x":0,"y":0.33,"z":-0.29,"w":0.45,"h":0.05,"d":0.04,"rx":0,"ry":0,"rz":0,"c":16766287,"g":0,"m":0},{"s":"ring","x":0,"y":0.33,"z":-0.3,"w":0.34,"h":0.33,"d":0.04,"rx":0,"ry":0,"rz":0,"c":16777215,"g":1,"m":0,"a":0.7}],"st":{"absorb":14,"spd":3,"cdmg":1,"crit":1}};
ITEM_EDITS["cos_ct4_gloves"] = {"parts":[{"s":"box","x":0,"y":-0.3,"z":0.08,"w":0.25,"h":0.07,"d":0.1,"rx":0,"ry":0,"rz":0,"c":11862197,"g":1,"m":1}]};
ITEM_EDITS["cos_ct2_gloves"] = {"parts":[{"s":"box","x":0.09,"y":-0.22,"z":-0.01,"w":0.06,"h":0.21,"d":0.1,"rx":0,"ry":0,"rz":0,"c":14403724,"g":0,"m":1}]};
/* <<< ITEM EDITS <<< */

function itemDef(id) { return ITEMS[id] || (typeof COSTUME_DEFS !== 'undefined' && COSTUME_DEFS[id]) || null; }
function itemSnap(id) { var it = itemDef(id); if (it && !ITEM_SNAP[id]) ITEM_SNAP[id] = Object.assign({}, it, it.stats ? { stats: Object.assign({}, it.stats) } : {}); return ITEM_SNAP[id]; }
function itemAutoDesc(it) {
  var p = []; BASE_KEYS.forEach(function (k) { var v = it[k[0]]; if (v) p.push('+' + (+v).toLocaleString('en-US') + k[2] + ' ' + k[1]); }); return p.join('  ');
}
function itemEditApply(id) {
  var e = ITEM_EDITS[id], it = itemDef(id); if (!it) return; var sn = itemSnap(id);
  Object.keys(it).forEach(function (k) { if (!(k in sn)) delete it[k]; });
  Object.keys(sn).forEach(function (k) { if (k === 'stats' && sn.stats) it.stats = Object.assign({}, sn.stats); else it[k] = sn[k]; });   // start from the original, then lay the edit over it
  if (!e) return;
  if (e.name) it.name = e.name;
  if (e.price != null) it.price = e.price;
  if (e.lvl != null) it.lvl = e.lvl;
  var stText = false;
  if (e.st) Object.keys(e.st).forEach(function (k) { if (it.stats && it.type !== 'gear') it.stats[k] = e.st[k]; else { it[k] = e.st[k]; stText = true; } });
  if (e.color != null) it.color = e.color;
  if (e.pad != null) it.padColor = e.pad;
  if (e.glow != null) it.glow = !!e.glow;
  if (e.rare != null) it.rare = !!e.rare;
  if (e.fx) { it.fx = e.fx; if (it.rare == null) it.rare = true; if (typeof FX_NAMES !== 'undefined' && !FX_NAMES[e.fx]) FX_NAMES[e.fx] = e.fx.charAt(0) === '#' ? 'Custom Glow' : e.fx; }
  if (e.kind) it.kind = e.kind;
  if (e.model != null) it.model = e.model || undefined;
  if (e.size) it.edSize = e.size;
  if (e.parts && e.parts.length) it.edParts = e.parts;
  if (e.hide) it.edHide = 1;
  if (e.aur) { it.edAur = e.aur; it.edAurN = e.aurN || 1; }
  if (it.type === 'gear' && stText) { it.baseDesc = itemAutoDesc(it); it.desc = it.baseDesc + (it.rare && it.fx && FX_NAMES[it.fx] ? '  ★ ' + FX_NAMES[it.fx] : ''); }
}
function itemEditApplyAll() { Object.keys(ITEM_EDITS).forEach(itemEditApply); }
itemEditApplyAll();

/* ---- visuals: extra parts + size, called at the end of applyEquipVisuals ---- */
var ITEM_PART_GEO = null;
function itemPartGeo(s) {
  if (!ITEM_PART_GEO) ITEM_PART_GEO = { box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.SphereGeometry(0.5, 10, 8), cone: new THREE.ConeGeometry(0.5, 1, 6), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 8), ring: new THREE.TorusGeometry(0.5, 0.12, 6, 16), gem: new THREE.OctahedronGeometry(0.5), pyramid: new THREE.ConeGeometry(0.5, 1, 4), hex: new THREE.CylinderGeometry(0.5, 0.5, 1, 6), tetra: new THREE.TetrahedronGeometry(0.6), knot: new THREE.TorusKnotGeometry(0.35, 0.1, 40, 6) };
  return ITEM_PART_GEO[s] || ITEM_PART_GEO.box;
}
var ITEM_PART_SHAPES = [['box', 'Block'], ['ball', 'Ball'], ['cone', 'Spike / Cone'], ['cyl', 'Cylinder'], ['ring', 'Ring'], ['gem', 'Gem'], ['pyramid', 'Pyramid'], ['hex', 'Hex prism'], ['tetra', 'Tetrahedron'], ['knot', 'Twisted knot']];
var ITEM_SEL = null;      // Item Editor: {slot, idx} -> draws a green frame around the selected shape
function itemPartMesh(p, flip) {
  var col = p.c != null ? p.c : 0xffffff;
  var mat = new THREE.MeshStandardMaterial(p.g ? { color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.4 } : { color: col, roughness: 0.5, metalness: 0.35 });
  if (p.a != null && p.a < 1) { mat.transparent = true; mat.opacity = Math.max(0.05, p.a); mat.depthWrite = false; }
  var m = new THREE.Mesh(itemPartGeo(p.s), mat), f = flip ? -1 : 1;
  m.position.set((p.x || 0) * f, p.y || 0, p.z || 0); m.scale.set(p.w || 0.1, p.h || 0.1, p.d || 0.1); m.rotation.set(p.rx || 0, (p.ry || 0) * f, (p.rz || 0) * f); m.castShadow = true;
  return m;
}
function itemClearGroups(c) {
  (c.itemGroups || []).forEach(function (g) { if (g.parent) g.parent.remove(g); g.children.forEach(function (m) { if (m.material) m.material.dispose(); }); });
  c.itemGroups = [];
}
function itemScaleAbout(o, s, cy) {     // scale an object about the head centre
  if (!o.userData.bp) { o.userData.bp = o.position.clone(); o.userData.bs = o.scale.clone(); }
  var bp = o.userData.bp, bs = o.userData.bs;
  o.scale.set(bs.x * s, bs.y * s, bs.z * s); o.position.set(bp.x * s, cy + (bp.y - cy) * s, bp.z * s);
}
function itemHideBase(c, sl) {            // 'Hide built-in design': the editor can rebuild an item from its own shapes only
  var r = c.rig, off = function (arr) { (arr || []).forEach(function (m) { m.visible = false; }); };
  if (sl === 'weapon') r.wpn.children.slice().forEach(function (m) { m.visible = false; });
  else if (sl === 'helmet') { off(r.helmMeshes); off([r.dragonG, r.angelG, r.godG, r.santaG, r.crownG, r.ssjG, r.maskG].concat(r.hmodels || []).filter(Boolean)); }
  else if (sl === 'armor') { r.armor.visible = false; off(r.padMeshes); off(r.gzArmorMeshes); off(r.radArmorMeshes); off(r.snArmorMeshes); (r.ctArmor || []).forEach(off); }
  else if (sl === 'gloves') { off(r.gloveMeshes); off(r.gzGloveMeshes); off(r.radGloveMeshes); off(r.snGloveMeshes); (r.ctGlove || []).forEach(off); }
  else if (sl === 'wings') off([r.wingsG, r.wingsG2, r.wingsG3, r.wingsG4, r.wingsG5, r.ssjWings].concat(r.cwings || []).filter(Boolean));
}
function itemAddPart(g, p, flip, c) {
  if (p.v === 0) return null;
  var m = itemPartMesh(p, flip), f = flip ? -1 : 1, tgt = m;
  if (p.orb) { var pv = new THREE.Group(); pv.add(m); g.add(pv); (c.itemAnim = c.itemAnim || []).push({ o: pv, orb: p.orb * f }); tgt = pv; } else g.add(m);
  if (p.sp) (c.itemAnim = c.itemAnim || []).push({ o: m, ax: p.sa || 'y', sp: p.sp * f, base: m.rotation[p.sa || 'y'] });
  return m;
}
function applyItemParts(c, its) {         // its: {weapon, helmet, armor, pants, gloves, wings} (the worn gear / costume objects)
  var r = c.rig; itemClearGroups(c); c.itemFx = []; c.itemAnim = [];
  var wsz = its.weapon && its.weapon.edSize || 1; c.wSize = wsz;
  if (r.wpn) { c.sheathed = null; }       // the next frame re-seats the weapon with the new size
  var hs = its.helmet && its.helmet.edSize || 1;
  (r.helmMeshes || []).forEach(function (m) { itemScaleAbout(m, hs, 0.2); });
  [r.dragonG, r.angelG, r.godG, r.santaG, r.crownG, r.ssjG, r.maskG].concat(r.hmodels || []).forEach(function (g) { if (g) itemScaleAbout(g, hs, 0.2); });
  var ws = its.wings && its.wings.edSize || 1;
  [r.wingsG, r.wingsG2, r.wingsG3, r.wingsG4, r.wingsG5, r.ssjWings].concat(r.cwings || []).forEach(function (g) { if (g) { if (!g.userData.bs) g.userData.bs = g.scale.clone(); g.scale.set(g.userData.bs.x * ws, g.userData.bs.y * ws, g.userData.bs.z * ws); } });
  var slots = { weapon: [r.wpn], helmet: [r.head], armor: [r.torso], wings: [r.torso], gloves: [r.armR.el, r.armL.el], pants: [r.legR.hp, r.legL.hp] };
  Object.keys(slots).forEach(function (sl) {
    var it = its[sl]; if (!it) return;
    if (it.edHide) itemHideBase(c, sl);
    if (it.edAur) c.itemFx.push({ col: parseInt(it.edAur.slice(1), 16), n: it.edAurN || 1 });
    if (!it.edParts || !it.edParts.length) return;
    var pair = sl === 'gloves' || sl === 'pants';
    slots[sl].forEach(function (par, side) {
      var g = new THREE.Group(); if (sl === 'wings') g.position.set(0, 0.42, -0.17);
      if (sl !== 'weapon') g.scale.setScalar(it.edSize || 1);
      it.edParts.forEach(function (p, pi) {
        var mm = itemAddPart(g, p, pair && side === 1, c); if (!pair && p.m) itemAddPart(g, p, true, c);
        if (ITEM_SEL && ITEM_SEL.slot === sl && ITEM_SEL.idx === pi && side === 0 && p.v !== 0) { var fr = new THREE.Mesh(itemPartGeo(p.s), new THREE.MeshBasicMaterial({ color: 0x33ff88, wireframe: true })); fr.position.set(p.x || 0, p.y || 0, p.z || 0); fr.scale.set((p.w || 0.1) * 1.3 + 0.02, (p.h || 0.1) * 1.3 + 0.02, (p.d || 0.1) * 1.3 + 0.02); fr.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); g.add(fr); }
      });
      par.add(g); c.itemGroups.push(g);
    });
  });
}
var itemFxT = 0;
function updateItemFx(c, dt) {            // spinning / orbiting shapes + glowing sparkles around gear that has a Sparkle Aura
  if (c.itemAnim && c.itemAnim.length) { var tt = performance.now() / 1000; c.itemAnim.forEach(function (a) { if (a.orb) a.o.rotation.y = tt * a.orb; else a.o.rotation[a.ax] = a.base + tt * a.sp; }); }
  if (!c.itemFx || !c.itemFx.length) return; itemFxT -= dt; if (itemFxT > 0) return; itemFxT = 0.09;
  c.itemFx.forEach(function (f) { for (var i = 0; i < f.n; i++) burst({ x: c.g.position.x + rand(-0.5, 0.5), y: rand(0.1, 2), z: c.g.position.z + rand(-0.5, 0.5) }, f.col, 1, 0.5, 1.6); });
}
