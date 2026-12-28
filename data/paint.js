/* 被遺忘者之路：手繪風格設定（v1.0.0）
 * 圖檔在 assets/paint/，由 tools/build_paint.py 從 Gemini 原圖切出；尺寸表在 data/paint_meta.js（自動產生，不要手改）
 * chars：h 角色在遊戲裡的高度（世界單位）；run：不寫＝走路兩格交替；'a'＝走路格與待機格交替、'b'＝只用一格（原圖另一格武器換手，交替會閃）
 * props：h 高度、r 碰撞半徑（障礙物用）；scale 只放大圖
 * themes：floor 地板鋪貼一格幾單位；amb 地板環境光；ob 房內障礙；deco 沿牆裝飾 */
'use strict';
(function(D){
D.PAINT={
  dir:'assets/paint/',
  heroes:[ {id:'lich',n:'亡靈法師'}, {id:'dk',n:'死亡騎士'} ],
  chars:{
    hero_lich:{h:2.75,run:'a'}, hero_dk:{h:2.75,run:'a'}, hero_doll:{h:2.2,run:'a'},
    minion:{h:1.6},
    ghoul:{h:2.1}, guard:{h:2.45,run:'b'}, necro:{h:2.4,run:'a'},
    zealot:{h:2.45}, priest:{h:2.6}, fanatic:{h:2.7}, barb:{h:2.65}, ranger:{h:2.4}, assassin:{h:2.15},
    mushnub:{h:2.0}, ghost:{h:2.3,float:1}, hywirl:{h:2.5,float:1},
    icemin:{h:2.15}, iceguard:{h:2.7}, frostghost:{h:2.35,float:1}, golem:{h:3.0},
    imp:{h:1.9}, merchant:{h:2.7}, mimic:{h:2.2},
    bogling:{h:2.25}, wasp:{h:1.75,float:1}, toad:{h:1.9}, hexer:{h:2.45}, brute:{h:3.1}, hydra:{h:5.6},
    goblin:{h:2.0}, bomber:{h:2.15}, gshaman:{h:2.35}, rider:{h:2.7}, scrapbot:{h:2.8}, goblinking:{h:5.8},
    scarab:{h:1.45}, mummy:{h:2.45}, blackscarab:{h:2.3}, sandpriest:{h:2.5,run:'a'}, dustdevil:{h:2.5,float:1}, sandgolem:{h:3.1}, pharaoh:{h:6.0},
    stargoyle:{h:1.9,float:1}, comet:{h:1.9,float:1}, skyknight:{h:2.7}, astromancer:{h:2.5,run:'a'}, marblegolem:{h:3.2}, stardragon:{h:5.8},
    bonehound:{h:1.7}, royalguard:{h:2.7}, banshee:{h:2.6,float:1}, courtnec:{h:2.6,run:'a'}, headsman:{h:3.3}, obgargoyle:{h:2.7,float:1}, gladiator:{h:2.5}, boneking:{h:6.2},
    warden:{h:5.4}, inquis:{h:5.2}, mushking:{h:5.0}, wyrm:{h:5.2}, demonR:{h:5.2}, demonB:{h:5.2}
  },
  props:{
    pillar:{h:3.2,r:.62}, sarco:{h:1.9,r:.85}, tomb:{h:1.9,r:.6}, bones:{h:1.2,r:.6},
    column:{h:3.6,r:.6}, rack:{h:2.4,r:.75}, crates:{h:2.3,r:.8}, candelabra:{h:2.5,r:.4,glow:'#ffcf7a'},
    shroom:{h:2.7,r:.8}, deadtree:{h:3.8,r:.45}, boulder:{h:1.9,r:.85}, spore:{h:1.5,r:.6,glow:'#d8ff5a'},
    pine:{h:3.9,r:.65}, icecry:{h:2.4,r:.75,glow:'#9fe6ff'}, snowrock:{h:1.9,r:.85}, icegrave:{h:2.0,r:.6},
    spike:{h:3.1,r:.7,glow:'#ff6a2a'}, totem:{h:3.0,r:.6}, cage:{h:3.0,r:.5,glow:'#ff7a3a'}, brazier:{h:2.3,r:.55,glow:'#ff5a2a'},
    ribcage:{h:2.4,r:.95}, coffin:{h:1.9,r:.85}, skulls:{h:1.5,r:.65,glow:'#c08cff'}, cross:{h:2.4,r:.45},
    goldpile:{h:1.6,r:.9}, chest:{h:1.8,r:.75}, bust:{h:2.7,r:.55}, bars:{h:1.5,r:.75},
    runeped:{h:2.7,r:.55,glow:'#7d9bff'}, shelf:{h:3.0,r:.85}, teal:{h:2.4,r:.8,glow:'#5affe6'}, cart:{h:1.9,r:.85},
    mangrove:{h:4.0,r:.6}, log:{h:1.4,r:.85,glow:'#5affe6'}, wtotem:{h:3.0,r:.5,glow:'#a8ff5a'}, boat:{h:1.6,r:.95},
    reeds:{h:2.4,r:.5}, pitcher:{h:2.4,r:.6}, bogrock:{h:1.8,r:.85}, bogcage:{h:3.0,r:.45,glow:'#a8ff5a'},
    scrap:{h:1.7,r:.85}, tnt:{h:1.8,r:.6}, tower2:{h:3.8,r:.7}, pot:{h:2.1,r:.7,glow:'#ff8a3a'},
    glamp:{h:2.9,r:.35,glow:'#ffa04a'}, cannon:{h:1.7,r:.8}, ore:{h:2.1,r:.8}, idol:{h:3.0,r:.6},
    dcol:{h:3.6,r:.62}, dsarco:{h:1.9,r:.85}, dtomb:{h:1.9,r:.6}, dbust:{h:2.7,r:.55}, dobel:{h:3.8,r:.6}, dbraz:{h:2.3,r:.55,glow:'#6ad8ff'}, dcrate:{h:2.2,r:.8},
    scol:{h:3.5,r:.62,glow:'#8fc8ff'}, starcl:{h:2.4,r:.75,glow:'#8fc8ff'}, shead:{h:2.0,r:.85}, frock:{h:3.0,r:.7}, armil:{h:2.7,r:.6}, sarch:{h:3.4,r:.85}, saltar:{h:2.1,r:.75,glow:'#8fc8ff'}, smeteor:{h:1.9,r:.85,glow:'#8fc8ff'},
    tpil:{h:3.8,r:.62,glow:'#6aff9a'}, tthrone:{h:2.6,r:.85}, tcoffin:{h:1.9,r:.85}, tbanner:{h:3.4,r:.35}, tarmor:{h:2.7,r:.55}, tcrowns:{h:1.6,r:.85}, tbraz:{h:2.4,r:.55,glow:'#6aff9a'}, tking:{h:3.4,r:.7},
    campfire:{h:2.2,r:.95}, stall:{h:3.8,r:1.2}, altar:{h:3.0,r:.95}, well:{h:2.6,r:.95},
    chestopen:{h:2.3,r:.95}, obelisk:{h:3.6,r:.6}, sign:{h:2.2,r:.3}, lantern:{h:2.5,r:.3,glow:'#7dff8a'},
    coin:{h:.55}, shard:{h:.7}, crystal:{h:.75}, heart:{h:.8}, wisp:{h:.95}, tent:{h:4}, cauldron:{h:1.8}, dummy:{h:2.2}
  },
  themes:{
    crypt:{ob:['pillar','sarco','tomb','bones'],boss:'pillar',deco:['tomb','bones','lantern','bones']},
    abbey:{ob:['column','rack','crates','column'],boss:'column',deco:['candelabra','crates','rack','candelabra']},
    grove:{ob:['shroom','deadtree','boulder'],boss:'deadtree',deco:['spore','shroom','boulder','spore']},
    frost:{ob:['pine','icecry','snowrock','icegrave'],boss:'icecry',deco:['pine','snowrock','icecry','icegrave']},
    swamp:{ob:['mangrove','log','boat','bogrock','pitcher'],boss:'wtotem',deco:['reeds','reeds','pitcher','bogcage','mangrove','log']},
    goblin:{ob:['scrap','tnt','ore','cannon','pot'],boss:'idol',deco:['glamp','scrap','tnt','ore','tower2','glamp']},
    desert:{ob:['dcol','dsarco','dbust','dcrate','dtomb'],boss:'dcol',deco:['dbraz','dsarco','dobel','dtomb','dbraz','dcrate']},
    sky:{ob:['scol','starcl','shead','smeteor','frock'],boss:'scol',deco:['starcl','armil','sarch','saltar','scol','frock']},
    throne:{ob:['tpil','tcoffin','tthrone','tking','tcrowns'],boss:'tpil',deco:['tbraz','tbanner','tarmor','tcrowns','tbraz','tcoffin']},
    arena:{ob:['bones','skulls','rack'],boss:'column',deco:['brazier','rack','skulls','bones','cage','brazier']},
    abyss:{ob:['spike','totem','cage','brazier'],boss:'spike',deco:['brazier','totem','cage','skulls']},
    grave:{ob:['ribcage','coffin','skulls','cross'],boss:'ribcage',deco:['cross','skulls','bones','coffin']},
    vault:{ob:['goldpile','chest','bust','bars'],boss:'bust',deco:['bars','goldpile','chest','goldpile']},
    runes:{ob:['runeped','shelf','runeped'],boss:'runeped',deco:['shelf','runeped','candelabra']},
    mine:{ob:['teal','cart','boulder'],boss:'teal',deco:['teal','cart','teal','boulder']}
  },
  // 飛行物：依顏色挑圖
  bolts:{'#b06bff':'bv','#c38cff':'bv','#c06bff':'bv','#9dff6a':'bg','#b0ff3a':'bt','#9fe6ff':'bi','#6ad8ff':'bi','#bfe8ff':'bi','#ff6a2a':'bf','#ffe08a':'bh','#ffe9a0':'bh','#ffd04a':'bh'},
  bossFace:{warden:'warden',inquis:'inquis',mushking:'mushking',wyrm:'wyrm',demonR:'demonR',demonB:'demonB',hydra:'hydra',goblinking:'goblinking',pharaoh:'pharaoh',stardragon:'stardragon',boneking:'boneking'},
  npc:{dorn:'dorn',aldric:'aldric',sylva:'sylva',khass:'khass',morv:'morv',mela:'mela',pika:'pika',nefra:'nefra',elian:'elian',barnaby:'barnaby'}
};
})(window.POF_DATA);
