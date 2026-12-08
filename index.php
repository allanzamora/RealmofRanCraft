<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#000000">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<title>Realm of RanCraft - 3D MMORPG | Free Mobile Browser RPG</title>
<meta name="description" content="Realm of RanCraft is a free 3D mobile MMORPG you play in your browser. Explore 12 maps, fight bosses, tame pets, collect costumes, craft gear and rebirth your hero. Tap Play Now!">
<meta name="keywords" content="Realm of RanCraft, RanCraft, 3D MMORPG, mobile MMORPG, browser RPG, free online RPG, three.js game, boss fights, pets, costumes, Moviex Plains">
<meta name="author" content="RanCraft">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0b1020">
<link rel="canonical" href="https://realmofrancraft.vercel.app/">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="favicon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Realm of RanCraft">
<meta property="og:title" content="Realm of RanCraft - 3D MMORPG">
<meta property="og:description" content="Free 3D mobile MMORPG in your browser: 12 maps, world bosses, pets, costumes, crafting and rebirth.">
<meta property="og:url" content="https://realmofrancraft.vercel.app/">
<meta property="og:image" content="https://realmofrancraft.vercel.app/rancraft.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Realm of RanCraft - 3D MMORPG">
<meta name="twitter:description" content="Free 3D mobile MMORPG in your browser. Fight bosses, tame pets, collect costumes.">
<meta name="twitter:image" content="https://realmofrancraft.vercel.app/rancraft.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"VideoGame","name":"Realm of RanCraft - 3D MMORPG","url":"https://realmofrancraft.vercel.app/","image":"https://realmofrancraft.vercel.app/rancraft.png","description":"A free 3D mobile MMORPG played in the browser with 12 maps, bosses, pets, costumes and crafting.","genre":["MMORPG","Action RPG"],"gamePlatform":["Web browser","Android"],"applicationCategory":"Game","operatingSystem":"Any","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}</script>
<link rel="stylesheet" href="src/css/ui.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"></script>
</head>

<style>
.meurl {color:#A8D9DB;font-weight:bold;}
.leftt {width:100%;text-align:left;}
</style>
<body class="wm">
<div id="welcome"><div id="welcome-card">
<img id="w-logo" src="rancraft.png" alt="Realm of RanCraft logo" onerror="this.style.display='none'">
<h1>Realm of RanCraft - 3D MMORPG</h1>
<p>Step into a free 3D fantasy world made for your phone. Fight monsters, defeat giant bosses, tame loyal pets and become a legend of the Realm - right in your browser, no download needed. Inspired by Ran Online & Minecraft</p>
<button id="w-play">Play Now &raquo;</button>

<br><br>
<div class="leftt">
<h3>RMT Supported</h3>
<p>Grind, farm, and trade freely! Realm of RanCraft officially supports Open Real-Money Trading (RMT). Players are free to buy, sell, and trade rare gear, accessories, and gold directly with one another without fear of account bans.</p>
<h4>RMT Disclaimer & Safety Warning</h4>
<p>While Realm of RanCraft allows player-to-player Real-Money Trading (RMT), all external cash transactions (GCash, Maya, PayPal, etc.) are conducted strictly at your own risk. The developers do not mediate private trades and are not liable for scams, chargebacks, or lost items. Always trade with trusted players or use verified community midmen—never share your account password or login credentials with anyone.</p>
</div>


<br>
<div id="frame" style="width: 100%;margin: auto;position: relative; z-index: 99998;">
          <iframe data-aa='2462668' src='//acceptable.a-ads.com/2462668/?size=Adaptive'
                            style='border:0; padding:0; width:70%; height:auto; overflow:hidden;display: block;margin: auto'></iframe>
        </div>
<br>
<p class="w-small">This a work of fiction, any name, items, maps etc. are fictional.</p>
<p class="w-small"><a href="privacy.html" class="meurl" target="_blank">Privacy Policy</a> | <a href="https://www.youtube.com/@realmofrancraft" target="_blank" class="meurl">YouTube</a> | <a href="https://t.me/realmofrancraft" target="_blank" class="meurl">Telegram</a> | <a href="https://facebook.com/realmofrancraft" target="_blank" class="meurl">Facebook</a></p>
</div></div></div>


<div id="boot" style="display:none;opacity:0"><div id="boot-bg"></div><div id="boot-bottom"><div id="boot-title">Realm of RanCraft - 3D MMORPG</div><div id="boot-note">This a work of fiction, Any name, items, maps etc. are fictional</div><div id="boot-bar"><div id="boot-fill"></div></div><div id="boot-pct">Loading... 0%</div></div></div>
<canvas id="game"></canvas>
<div id="vignette"></div>
<div id="boss-alert"><div class="ba1">&#9888; BIG BOSS IS COMING &#9888;</div><div class="ba2" id="ba-sub"></div></div>
<div id="floaters"></div>
<div id="zone-banner"><div class="zt" id="zone-t"></div><div class="zs" id="zone-s"></div></div>
<div id="levelup">LEVEL UP!</div>

<!-- Player frame -->
<div id="player-frame" class="ui box">
  <div class="row">
    <div class="lvlbadge" id="p-lvl">1</div>
    <div class="col">
      <div class="pname" id="p-name">Hero</div>
      <div class="bar hp"><div class="fill" id="p-hp"></div><span id="p-hp-t"></span></div>
      <div class="bar mp"><div class="fill" id="p-mp"></div><span id="p-mp-t"></span></div>
      <div class="bar xp"><div class="fill" id="p-xp"></div></div>
    </div>
  </div>
</div>

<div id="side-tabs" class="ui"><button data-t="q" class="act">Quest</button><button data-t="p">Party</button><button data-t="k" id="st-k" style="display:none">Kills</button></div>
<div id="target-frame" class="ui box">
  <div class="tname" id="t-name">Enemy</div>
  <div class="bar hp"><div class="fill" id="t-hp"></div><span id="t-hp-t"></span></div>
</div>

<div id="emo-menu" class="ui box"></div>
<div id="dance-menu" class="ui box"></div>
<div id="emoji-layer"></div>
<div id="dun-timer" class="ui box"></div>
<div id="party-hud" style="display:none"></div>
<div id="soc-pop" style="display:none"></div>
<div id="pvp-hud" style="display:none"></div>
<div id="arena-board" class="ui" style="display:none"></div>
<div id="moba-hud" class="ui" style="display:none"></div>
<div id="moba-banner" style="display:none"><h1 id="moba-banner-t"></h1><p id="moba-banner-s"></p><div><button id="moba-rematch">REMATCH</button><button id="moba-leave">LEAVE</button></div></div>
<div id="tracker" class="ui box"></div>
<div id="log" class="ui"></div>

<!-- Top right -->
<div id="topright" class="ui">
  <div id="gold-row"><div id="gold" class="box">0 G</div><div id="diamond" class="box"><span id="dia-n">0 &#128142;</span><b id="dia-plus">+</b></div><div id="pet-btn" class="ui box"><span id="pet-ico">&#128062;</span></div><div id="emo-btn" class="ui box"><span>&#128578;</span></div><div id="dance-btn" class="ui box"><span>&#128131;</span></div><div class="sbtn" id="m-nav">&#9776;</div></div>
  <div id="mapname"></div>
  <canvas id="minimap" width="192" height="192"></canvas>
  <div id="fps"><span id="ping"></span><span id="fpsv"></span></div>
  <div id="buffs"></div>
</div>

<!-- Side navigation -->
<div id="nav-back"></div>
<div id="sidenav">
  <div id="nav-head">MENU<span id="nav-x">X</span></div>
  <div class="navbtn" id="m-bag"><b>&#127890;</b>Bag</div>
  <div class="navbtn" id="m-skill"><b>&#9876;</b>Skills</div>
  <div class="navbtn" id="m-quest"><b>&#128220;</b>Quest</div>
  <div class="navbtn" id="m-ach"><b>&#127942;</b>Achievements</div>
  <div class="navbtn" id="m-rank"><b>&#127894;</b>Rank Title</div>
  <div class="navbtn" id="m-guild"><b>&#127984;</b>Guild</div>
  <div class="navbtn" id="m-map"><b>&#128506;</b>Map</div>
  <div class="navbtn" id="m-redeem"><b>&#127873;</b>Redeem Code</div>
  <div class="navbtn" id="m-support"><b>&#128153;</b>Support</div>
  <div class="navbtn" id="m-menu"><b>&#9881;</b>Settings</div>
</div>

<!-- Zoom -->
<div id="zoomcol"><div class="zbtn" id="z-in">+</div><div class="zbtn" id="z-out">&minus;</div></div>

<!-- Joystick (fixed) -->
<div id="joy-base"><div id="joy-stick"></div></div>

<!-- Actions -->
<div id="actions">
  <div class="abtn" id="b-attack"><span class="ic">&#9876;</span><span class="lb">ATTACK</span></div>
  <div class="abtn" id="b-auto"><span class="ic">&#129302;</span><span class="lb">AUTO</span></div>
  <div class="abtn" id="b-walk"><span class="ic">&#127939;</span><span class="lb">RUN</span></div>
  <div class="abtn" id="b-k1"></div>
  <div class="abtn" id="b-k2"></div>
  <div class="abtn" id="b-k3"></div>
  <div class="abtn" id="b-k4"></div>
  <div class="abtn" id="b-k5"></div>
  <div class="abtn" id="b-k6"></div>
  <div class="abtn" id="b-k7"></div>
  <div class="abtn" id="b-k8"></div>
  <div class="abtn" id="b-mount"><span class="ic">&#128010;</span><span class="lb">RIDE</span></div>
  <div class="abtn" id="b-dash"><span class="ic">&#187;</span><span class="lb">DASH</span><div class="cd"></div></div>
  <div class="abtn" id="b-hp"><img src="src/item1.png" alt=""><span class="cnt" id="c-hp">0</span><div class="cd"></div></div>
  <div class="abtn" id="b-chat"><span class="ic">&#128172;</span><span class="lb">CHAT</span><i id="chat-dot"></i></div>
  <div class="abtn" id="b-mp"><img src="src/item2.png" alt=""><span class="cnt" id="c-mp">0</span><div class="cd"></div></div>
</div>

<div id="trade-req"><div id="trade-req-t"></div><div class="dr"><button id="trade-yes">Accept</button><button id="trade-no">Decline</button></div></div>
<div id="pbar"><div id="btn-duel" title="Duel">⚔️</div><div id="btn-pk" title="PK">☠️</div><div id="btn-trade" title="Trade">🤝</div><div id="btn-view" title="View">👁</div></div>
<div id="duel-hud"></div>
<div id="duel-req"><div id="duel-req-t"></div><div class="dr"><button id="duel-yes">Accept</button><button id="duel-no">Decline</button></div></div>
<div id="map-loading"><div class="ml"><div id="map-loading-n"></div><div id="map-loading-brand">Realm of RanCraft</div><div class="mlt">Loading...</div><div class="mlbar"><div id="map-loading-b"></div></div></div></div>
<div id="btn-talk">TALK</div>

<div id="panel"><div id="panel-box">
  <div id="panel-head"><div id="panel-title"></div><button id="panel-close">X</button></div>
  <div id="panel-tabs"></div>
  <div id="panel-main"><div id="panel-prev"><canvas id="pv-canvas"></canvas><div id="pv-hint">Preview</div></div><div id="panel-body"></div></div>
</div></div>

<div id="name-screen"><div id="cr-prev"><canvas id="cr-canvas"></canvas><div id="cr-hint">Your hero</div></div><div class="nbox"><h2>Realm of RanCraft - 3D MMORPG</h2><p>Create your hero</p>
  <input id="name-input" type="text" maxlength="14" placeholder="Enter character name" autocomplete="off" autocapitalize="words" spellcheck="false">
  <div class="crow" id="cr-sex"><span>Gender</span><button data-sex="m" class="on">Male</button><button data-sex="f">Female</button></div>
  <div class="crow"><span>Hair style</span><div id="cr-style"></div></div>
  <div class="crow"><span>Hair color</span><div class="sw" id="sw-hair"></div></div>
  <div class="crow"><span>Dress color</span><div class="sw" id="sw-shirt"></div></div>
  <div class="crow"><span>Pants color</span><div class="sw" id="sw-pants"></div></div>
  <button id="name-go">START ADVENTURE</button><div id="name-err"></div>
  <div id="cr-save"><b>How your progress is saved</b><br>Your hero is saved automatically to your <b>online account</b> (Firebase) every 30 seconds and when you close the game, and also on this device. Log in with the same email on any phone to continue. You can log out from the Menu.</div></div></div>
<div id="death"><h1>YOU DIED</h1><p id="death-msg">The wilds are not forgiving. You lose 5% of your gold.</p><button id="btn-respawn">RESPAWN AT CAMP</button></div>





<script src="src/js/map_edits_snippet.js"></script>
<script src="src/js/core.js"></script>
<script src="src/js/world.js"></script>
<script src="src/js/items.js"></script>
<script src="src/js/skills.js"></script>
<script src="src/js/enemies.js"></script>
<script src="src/js/quests.js"></script>
<script src="src/js/player.js"></script>
<script src="src/js/anticheat.js"></script>
<script src="src/js/cloud.js"></script>
<script src="src/js/fx.js"></script>
<script src="src/js/characters.js"></script>
<script src="src/js/map_01.js"></script>
<script src="src/js/map_02.js"></script>
<script src="src/js/map_03.js"></script>
<script src="src/js/map_04.js"></script>
<script src="src/js/map_05.js"></script>
<script src="src/js/map_06.js"></script>
<script src="src/js/map_07.js"></script>
<script src="src/js/map_08.js"></script>
<script src="src/js/map_09.js"></script>
<script src="src/js/map_10.js"></script>
<script src="src/js/map_11.js"></script>
<script src="src/js/map_12.js"></script>
<script src="src/js/map_13.js"></script>
<script src="src/js/map_14.js"></script>
<script src="src/js/map_15.js"></script>
<script src="src/js/map_16.js"></script>
<script src="src/js/map_17.js"></script>
<script src="src/js/map_18.js"></script>
<script src="src/js/map_19.js"></script>
<script src="src/js/combat.js"></script>
<script src="src/js/enemy_ai.js"></script>
<script src="src/js/beasts.js"></script>
<script src="src/js/ai_players.js"></script>
<script src="src/js/pets.js"></script>
<script src="src/js/input.js"></script>
<script src="src/js/achievements.js"></script>
<script src="src/js/rank.js"></script>
<script src="src/js/emoji.js"></script>
<script src="src/js/ui.js"></script>
<script src="src/js/auto.js"></script>
<script src="src/js/pvp.js"></script>
<script src="src/js/loot.js"></script>
<script src="src/js/market.js"></script>
<script src="src/js/duel.js"></script>
<script src="src/js/trade.js"></script>
<script src="src/js/skills_big.js"></script>
<script src="src/js/skills_150.js"></script>
<script src="src/js/basic_anims.js"></script>
<script src="src/js/skill_anims.js"></script>
<script src="src/js/map_edits.js"></script>
<script src="src/js/mapedit_props.js"></script>
<script src="src/js/mapedit_anim.js"></script>
<script src="src/js/mapedit.js"></script>
<script src="src/js/terrain.js"></script>
<script src="src/js/mob_edits.js"></script>
<script src="src/js/custom_maps.js"></script>
<script src="src/js/social.js"></script>
<script src="src/js/guildwar.js"></script>
<script src="src/js/survival.js"></script>
<script src="src/js/moba.js"></script>
<script src="src/js/item_edits.js"></script>
<script src="src/js/main.js"></script>
</body>
</html>
