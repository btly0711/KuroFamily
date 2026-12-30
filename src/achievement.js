"use strict";

import { player ,REALM_DATA} from "./main.js";

import {format_number} from "./display.js";
import Decimal from "./break_eternity.js";
const ACHIEVEMENTS = [
    [],
    ["家族伊始","招募第一只小猫(家族成员)"],
    ["完全脱产","将某境界小猫的工作时长设为0"],
    ["你跑不过我你信吗","将某境界小猫的休息时长设为0"],
    ["指数增长?","在分工菜单中将小猫分配到生育岗位"],
    ["标准劳力","有小猫抵达万物级"],
    ["双倍力量","有小猫抵达万物级高等","解锁探索菜单"],
    ["反正卡上限…","将某境界小猫的修炼时长设为0"],//7

    ["探索小队","将小猫分配到探索岗位"],
    ["首战告捷","通过练兵场-1","解锁灵矿，建设菜单"],
    ["界限突破","通过练兵场-4"],
    ["自增循环","有小猫抵达万物级巅峰"],
    ["并不是指数增长","抵达生育一重软上限"],
    ["土木老猫","小猫分配到建筑岗位"],
    ["时间扭曲","建造第1个乱时法阵"],//14

    ["这是……灵药？","扫荡燕岗城-1","解锁灵药，以及突破率加成"],
    ["生存延续","有小猫抵达潮汐级"],
    ["深入地宫","通过燕岗近郊 -4"],
    ["\"第八维度\"","有小猫抵达潮汐级高等"],
    ["第九维度是个谎言","有小猫抵达潮汐级巅峰","解锁影响力重置层(点击图标来重置)"],
    ["十眼一年","时间流速抵达5w'/s"],
    ["1000年生きてる","游戏内时间抵达1000年"],//21

    ["全新的开始","影响力重置1次"],
    ["轮回加速","购买第1影响力升级(IU1)"],
    ["成倍小猫","购买IU2"],
    ["保留时速","影响力重置3次"],
    ["第二大境","有小猫抵达大地级初等"],
    ["大地级太OP了","抵达生育二重软上限"],
    ["扬名一方","购买IU3"],//28

    ["一探永探","影响力重置10次"],
    ["真得限速了","乱时法阵达到20个，触发超级折算"],
    ["盖亚合金","拥有100影响力"],
    ["无坚不摧","战力达到999,999,999,999ψ"],
    ["整戈待发","建造训练场"],
    ["系数提升","有小猫抵达大地级高等"],
    ["顺流而下","通过清野江畔 - 2"],//35

    ["解放双手","解锁自动战斗"],
    ["立方增幅","建造炼丹房"],
    ["怎么不是自己造的","通过纳家秘境 - 1"],
    ["影响力半自动","购买IU10","解锁后续影响力升级"],
    ["升级无用它有用","购买IU12","成就增幅影响力获取"],
    ["没听过的境界","有小猫抵达踏浪级初等"],
    ["建筑噩梦的终结","建造炼器室"],//42
];
const ACHI_NUM = 42;
/*

 */

function LoadAchievement(){
    const achi_table = document.getElementById("achievement_table");
    let at_c = "";
    for(let i=1;i<=ACHI_NUM;i+=1){
        at_c += `<div id="achi_${i}" class="achi_single achi_${player.achievement.list[i]==1?'':'un'}comp "><span ${(!ACHIEVEMENTS[i][2])?'':'class="achi_spec"'}>${ACHIEVEMENTS[i][0]}</span><div class="tooltip">${ACHIEVEMENTS[i][1]}${(!ACHIEVEMENTS[i][2])?'':`<br><span class="achi_spec">${ACHIEVEMENTS[i][2]}</span>`}</div></div>`;
        if(i%7==0) at_c += '<br>';
    }
    achi_table.innerHTML = at_c;
}

function getAchievement(num){
    if(!player.achievement.list[num]){
        player.achievement.list[num]=1;
        player.achievement.total += 1;
        document.getElementById(`achi_${num}`).classList.remove("achi_uncomp");
        document.getElementById(`achi_${num}`).classList.add("achi_comp");
        showAchievementToast(ACHIEVEMENTS[num],'achi-toast');
        RefreshLockedContent();//重载解锁。
    }

}


function renderAchievement(){
    document.getElementById("achi_num").innerText=player.achievement.total;
    document.getElementById("achi_bonus").innerText=format_number((new Decimal(1.01)).pow(player.achievement.total));

}
function RefreshAchiRelated(){
    if(!player.achievement.list[6]){
        document.getElementById("explore_button").style.display="none";
        document.getElementById("explore_wh_span").style.display="none";
        document.getElementById("bp_display_span").style.display="none";
    }
    else{
        document.getElementById("explore_button").style.display="block";
        document.getElementById("explore_wh_span").style.display="block";
        document.getElementById("bp_display_span").style.display="block";
    }
    
    if(!player.achievement.list[9]){
        document.getElementById("building_button").style.display="none";
        document.getElementById("build_wh_span").style.display="none";
        document.getElementById("ore_display_span").style.display="none";
    }
    else{
        document.getElementById("building_button").style.display="block";
        document.getElementById("build_wh_span").style.display="block";
        document.getElementById("ore_display_span").style.display="block";
    }
    if(!player.achievement.list[15]){
        document.getElementById("herb_display_span").style.display="none";
        document.getElementById("herb_related").style.display="none";
    }
    else{
        document.getElementById("herb_display_span").style.display="block";
        document.getElementById("herb_related").style.display="block";
    }
    if(!player.achievement.list[19]){
        document.getElementById("influ_display_span").style.display="none";
        document.getElementById("influ_button").style.display="none";
    }
    else{
        document.getElementById("influ_display_span").style.display="block";
        document.getElementById("influ_button").style.display="block";
    }
    if(!player.achievement.list[39]) document.getElementById("influ_upg_group2").style.display="none";
    else document.getElementById("influ_upg_group2").style.display="block";
    if(!player.achievement.list[40]) document.getElementById("A40_eff").style.display="none";
    else document.getElementById("A40_eff").style.display="inline";
}
function RefreshUpgRelated(){
    if(player.influ.upgs[5]) document.getElementById("btf_div").style.display = 'block';
    else document.getElementById("btf_div").style.display = 'none';
    if(player.influ.upgs[6]) document.getElementById("IU6_qol").style.display = 'block';
    else document.getElementById("IU6_qol").style.display = 'none';
    if(player.influ.upgs[8]){
        document.getElementById("pellet_related").style.display = 'block';
        document.getElementById("pellet_display_span").style.display = 'block';
        document.getElementById("alc_div").style.display = 'block';
    }
    else{
        document.getElementById("pellet_related").style.display = 'none';
        document.getElementById("pellet_display_span").style.display = 'none';
        document.getElementById("alc_div").style.display = 'none';
    }
    if(player.influ.upgs[15]){
        document.getElementById("tool_effect").style.display = 'inline';
        document.getElementById("tool_display_span").style.display = 'block';
        document.getElementById("fgr_div").style.display = 'block';
    }
    else{
        document.getElementById("tool_effect").style.display = 'none';
        document.getElementById("tool_display_span").style.display = 'none';
        document.getElementById("fgr_div").style.display = 'none';
    }
}


function RefreshLockedContent(){
    RefreshAchiRelated();
    RefreshUpgRelated();
}
function change_toastblock(t_cl){
    if(player.display.blocktoast[t_cl]==1) player.display.blocktoast[t_cl]=0;
    else  player.display.blocktoast[t_cl]=1;
}
window.change_toastblock = change_toastblock;

function showAchievementToast(text,e_cl){

    if(player.display.blocktoast[e_cl]==1) return;

    const container = document.getElementById('achievement-toast-container');
    const toast = document.createElement('div');
    toast.classList.add('achievement-toast');
    toast.classList.add(e_cl);
    
    toast.innerHTML = `
        <div>
            <div class="toast-title">${text[0]}</div>
            <div class="toast-name">${text[1]}${(!text[2])?'':` : <span class="achi_spec">${text[2]}</span>`}</div>
        </div>
    `;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    setTimeout(() => {
        toast.classList.remove('show'); 
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 400); 
    }, 3000);
}//显示弹出条！

export {LoadAchievement,getAchievement , renderAchievement,showAchievementToast , RefreshLockedContent};