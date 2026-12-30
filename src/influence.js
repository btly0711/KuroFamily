"use strict";

import { player ,REALM_DATA} from "./main.js";

import { updateRealmcap} from "./explore.js";
import {getAchievement, showAchievementToast,RefreshLockedContent} from "./achievement.js";
import {format_number,renderFamilyMembers , renderExploreLocation , change_timedtb} from "./display.js";
import Decimal from "./break_eternity.js";
function get_pending_influ(){
    let eff_cats = new Decimal(0);
    if(player.family.cats[8]) eff_cats = eff_cats.add(player.family.cats[8]);
    if(player.influ.upgs[3]){if(player.family.cats[9]) eff_cats =  eff_cats.add(player.family.cats[9].mul(10));
        if(player.family.cats[10]) eff_cats =  eff_cats.add(player.family.cats[10].mul(40));
        if(player.family.cats[11]) eff_cats =  eff_cats.add(player.family.cats[11].mul(200));
    }//IU3
    let raw_influ = eff_cats.div(4e7).pow(0.5);
    if(player.influ.upgs[14]){
        if(player.family.cats[12]) raw_influ = raw_influ.mul(player.family.cats[12].div(1e12).add(1).pow(0.5));
        if(player.family.cats[13]) raw_influ = raw_influ.mul(player.family.cats[13].div(1e12).add(1).pow(0.5));
        if(player.family.cats[14]) raw_influ = raw_influ.mul(player.family.cats[14].div(1e12).add(1).pow(0.5));
    }//IU14[WIP:踏浪巅峰等待平衡]


    if(player.achievement.list[40]) raw_influ = raw_influ.mul((new Decimal(1.01)).pow(player.achievement.total));

    return raw_influ.floor();
}
function try_influ_reset(){
    if(player.influ.miles[3]){
        influ_reset();
        return;//直接重置 跳过确认
    }
    document.getElementById("reset_screen").style.display='flex';
    document.getElementById("influ_reset_screen").style.display='flex';
    document.getElementById("pending_influ_screen").innerText=`作为交换，你将得到 ${format_number(get_pending_influ())} 影响力`;

    //尝试重置时获取里程碑 0.24删除
    for(let m=1;m<influ_miles.length;m+=1){
        if(player.influ.times.gte(influ_miles[m]) && (!player.influ.miles[m])){
            player.influ.miles[m] = 1;
            showAchievementToast([`获得了新的影响力里程碑！`,`No.${m}`],"influ-toast");
            ReloadInfluMilestones();
        }
    }
}
function cancel_influ_reset(){
    document.getElementById("reset_screen").style.display='none';
    document.getElementById("influ_reset_screen").style.display='none';
}
function commit_influ_reset(){
    document.getElementById("reset_screen").style.display='none';
    document.getElementById("influ_reset_screen").style.display='none';
    influ_reset();
}
window.try_influ_reset = try_influ_reset;
window.cancel_influ_reset = cancel_influ_reset;
window.commit_influ_reset = commit_influ_reset;
const influ_miles = [0,1,3,6,10,15,20,35];
function influ_reset(){
    if(get_pending_influ().lte(0)){
        showAchievementToast([`[潮汐级巅峰]不足.`,`无法获取任何影响力，重置已取消。`],"battle-toast-lose");
        return;
    }
    showAchievementToast([`重置成功!`,`获取了 ${get_pending_influ()} 影响力。`],"influ-toast");
    player.influ.points = player.influ.points.add(get_pending_influ()).round();
    player.influ.times = player.influ.times.add(1);
    
    for(let m=1;m<influ_miles.length;m+=1){
        if(player.influ.times.gte(influ_miles[m]) && (!player.influ.miles[m])){
            player.influ.miles[m] = 1;
            showAchievementToast([`获得了新的影响力里程碑！`,`No.${m}`],"influ-toast");
            ReloadInfluMilestones();
        }
    }
    //资源获取
    player.time.reseting = 1;
    reset_cats();
    reset_explore();//含realmcap
    reset_building();
    reset_resources();
    player.time.reseting = 0;
    player.time.cur = new Decimal(0);
    console.log("influ reset complete");
    if(player.influ.times.gte(1)) getAchievement(22);
    if(player.influ.times.gte(3)) getAchievement(25);
    if(player.influ.times.gte(10)) getAchievement(29);
    if(player.influ.points.gte(100)) getAchievement(31);

    if(player.influ.upgs[10]) player.family.cats[0]=new Decimal(100);
}
function reset_cats(){
    player.family.maxrealm = 0;
    player.family.cats = [new Decimal(0)];
    player.family.stats = {wh:new Decimal(0),cnt:new Decimal(0),cnt_r:{basic:new Decimal(0),terra:new Decimal(0)}};
    renderFamilyMembers();
    player.family.birt = new Decimal(0);
}
function reset_explore(){
    if(player.influ.miles[4]) return;//不重置
    player.family.realmcap = 4;
    updateRealmcap();
    player.explore.prog = 0;
    player.explore.cur = 1;
    player.explore.b_mul = new Decimal(1);
    renderExploreLocation();
}
function reset_building(){
    if(!player.influ.miles[7]) player.build.wt = {status:'none',progress:new Decimal(0),prog_max:new Decimal(1)};
    let tda_lv = new Decimal(0);
    if(player.influ.miles[2]) tda_lv = player.build.level.tda.min(player.influ.times);//保留一些乱时
    player.build.level.tda = tda_lv;
}
function reset_resources(){
    if(!player.influ.miles[6]) player.resources.herb = new Decimal(0);
    if(!player.influ.miles[5]) player.resources.ore = new Decimal(0);
}
function renderInfluMiles(){
    document.getElementById("influ_reset_times").innerText = format_number(player.influ.times);
}
function ReloadInfluMilestones(){
    for(let m=1;m<=influ_miles.length;m+=1){
        let ml=document.getElementById(`influ_miles_${m}`); 
        if(player.influ.miles[m]){
            ml.classList.add('influ_miles_active');
        }
    }
}
const RESET_VALUE = 0;

let currentUpgEl = null; // 记录当前 hover 的 div，避免重复赋值和中间态闪烁

function setHoveringUpg(el) {
    if (el === currentUpgEl) return;
    currentUpgEl = el;
    if(el?.id=='influ_upg_content') return;
  player.influ.checking_upg = el
    ? Number(el.id.replace('influ_upg_', ''))
    : RESET_VALUE;
}

document.addEventListener('mouseover', (e) => {
  // e.target 可能是里面的 img，closest 往上找那个 div
  setHoveringUpg(e.target.closest('div[id^="influ_upg_"]'));
});

// 鼠标移出窗口时 relatedTarget 为 null，兜底复位
// document.addEventListener('mouseout', (e) => {
//   if (e.relatedTarget === null) setHoveringUpg(null);
// });
const INFLU_UPG = [
    [0,new Decimal(0),"= 影响力升级 =","将鼠标放置到升级上查看相关信息!"],
    [1,new Decimal(1),"[IU1]新手大礼包","时间流速*2,每猫工时*2"],
    [2,new Decimal(5),"[IU2]影响->生育","一重生育软上限根据影响力延后"],
    [3,new Decimal(20),"[IU3]扩大影响","大地级初等|高等|巅峰小猫在影响力获取计算中记作10|40|200个潮汐级巅峰"],
    [4,new Decimal(80),"[IU4]冥想法","所有小猫的休息时间>死亡率公式中有效休息时间+60h'"],
    [5,new Decimal(233),"[IU5]加强训练","解锁训练场"],
    [6,new Decimal(521),"[IU6]督战队","解锁当胜率达到设定值时自动战斗的qol"],
    [7,new Decimal(750),"[IU7]土木协同","建设工时以递减速度提升自己"],
    [8,new Decimal(2025),"[IU8]厚土之下","解锁家族炼丹房，可以产出厚土丹提升2境突破率"],
    [9,new Decimal(4096),"[IU9]族域扩张","超过[荒兽森林-4]的探索进度延后生育二重软上限"],
    [10,new Decimal(32767),"[IU10]不灭真猫","影响力重置后保留100名微尘级初级小猫;解锁更多影响力升级"],
    [11,new Decimal(72000),"[IU11]巅峰法环","超过1兆的大地级巅峰小猫加强厚土丹效果"],
    [12,new Decimal(96000),"[IU12]灵田与矿洞","每游戏年自动获取通过的最高区域1%灵矿|灵药"],
    [13,new Decimal(12e4),"[IU13]量子波动猫","出现※标识，进入不稳定状态的小猫境界数提升战力"],
    [14,new Decimal(24e4),"[IU14]“乘”风踏浪","踏浪级小猫每境界都提供一个影响力独立乘区"],
    [15,new Decimal(864e4),"[IU15]建筑专武","解锁家族炼器室，IU2的硬上限延后100x"],
];
function custom_influ_upg_effect(IU_pos){
    if(IU_pos==2) return `当前效果:${format_number(player.influ.points)} 影响力 ->  ${format_number(player.influ.points.add(1).pow(1/3).mul(3).min(600*(player.influ.upgs[15]?100:1)))}x ${player.influ.points.add(1).pow(1/3).mul(3).gte(600*(player.influ.upgs[15]?100:1))?"[已达硬上限]":""}`;

    if(IU_pos==7) return`当前效果: ${format_number(player.family.stats.wh.mul(player.work.build))} 建筑工时 ->  ${format_number(player.family.stats.wh.mul(player.work.build).add(1).ln().pow(2).div(10).add(1))}x`;

    if(IU_pos==9) return `当前效果: ${player.explore.prog-23} 个额外区域 -> ${format_number(new Decimal(1.8).pow(player.explore.prog-23))}x`

    if(IU_pos==11) return `当前效果: ${format_number(new Decimal(0).max(player.family.cats[11]))} 只大地级巅峰 -> ${format_number(new Decimal(0).max(player.family.cats[11]).div(1e12).max(1).ln().pow(0.8).div(3).add(1))}x`;

    if(IU_pos==13) return `当前效果: ${player.family.unstable} 个不稳定境界 -> ${((player.family.unstable*0.3+1)*(player.family.unstable*0.3+1)).toFixed(2)}x战力倍数`;

    if(IU_pos==14) return `踏浪级初等: ${format_number(new Decimal(0).max(player.family.cats[12]))} -> ${format_number(new Decimal(0).max(player.family.cats[12]).div(1e12).add(1).pow(0.5))}x ; 踏浪级高等: ${format_number(new Decimal(0).max(player.family.cats[13]))} -> ${format_number(new Decimal(0).max(player.family.cats[13]).div(1e12).add(1).pow(0.5))}x`;//WIP:IU14 高等和巅峰等待平衡

    return `[已解锁]`;
}
function renderInfluUpg(){
    for(let iu=1;iu<INFLU_UPG.length;iu+=1){
        if(player.influ.upgs[iu]) document.getElementById(`influ_upg_${iu}`).className = `influ_upg_bought`;
        else if(player.influ.checking_upg == iu) document.getElementById(`influ_upg_${iu}`).className = `influ_upg_chosen`;
        else document.getElementById(`influ_upg_${iu}`).className = `influ_upg_unbought`;
    }
    document.getElementById("influ_upg_name").innerText = '= '+INFLU_UPG[player.influ.checking_upg][2] + ' =';
    document.getElementById("influ_upg_detail").innerText = INFLU_UPG[player.influ.checking_upg][3];
    if(player.influ.checking_upg == 0) document.getElementById("influ_upg_price").innerText = "";
    else if(player.influ.upgs[player.influ.checking_upg]){
        document.getElementById("influ_upg_price").innerText = custom_influ_upg_effect(player.influ.checking_upg);
        document.getElementById("influ_upg_price").style.color='lime';
    }
    else{
        document.getElementById("influ_upg_price").innerText = `价格 : ${format_number(INFLU_UPG[player.influ.checking_upg][1])} 影响力
        `;
        if(INFLU_UPG[player.influ.checking_upg][1].gt(player.influ.points)) document.getElementById("influ_upg_price").style.color='red';
        else document.getElementById("influ_upg_price").style.color='lime';
    }
}
function BuyInfluUpg(iu){
    if(INFLU_UPG[iu][1].gt(player.influ.points)) return; //买不起。
    if(player.influ.upgs[iu]) return;//买过了。

    player.influ.upgs[iu]=1;
    player.influ.points = player.influ.points.sub(INFLU_UPG[iu][1]);
    
    if(iu==4){
        for(ri=0;ri<=player.family.maxrealm;ri++){
            change_timedtb(ri,1,0);//不改变，但刷新
        }
    }
    
    if(iu==1) getAchievement(23);
    if(iu==2) getAchievement(24);
    if(iu==3) getAchievement(28);
    if(iu==6) getAchievement(36);
    if(iu==10) getAchievement(39);
    if(iu==12) getAchievement(40);

    showAchievementToast([`购买了新的影响力升级！`,`[ ${INFLU_UPG[iu][2]} ]`],"influ-toast");
    RefreshLockedContent();
}
window.BuyInfluUpg = BuyInfluUpg;
export {influ_reset, get_pending_influ , renderInfluMiles , renderInfluUpg , ReloadInfluMilestones};