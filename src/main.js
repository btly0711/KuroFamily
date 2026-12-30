"use strict";

import {renderGame, renderFamilyMembers,renderExploreLocation,format_number,format_chance_time} from "./display.js";
import {update_explore, updateRealmcap , getPelletBonus} from "./explore.js";
import {update_building , get_tda_effect} from "./building.js";
import {LoadAchievement,getAchievement , RefreshLockedContent} from "./achievement.js";
import {ReloadInfluMilestones} from "./influence.js";
import Decimal from "./break_eternity.js";
const GAME_VERSION = 'V0.20';
let player ={
    time:{
        cur:new Decimal(0),//存储单位:分钟
        spd:new Decimal("300"),//分钟/s
        save:0,//自动保存计数器，30触发保存
        reseting:0,//重置器
    },
    display:{
        tab:"family",//选项卡
        subtab:{
            influ:"mile",
        },//子选项卡
        format:0,//计数法
        birt:{
            wh:"0wh/w'",
            basic:"0c/w'",
            sc1:"0c/w'",
            sc2:"0c/w'",
            scn:0,
        },
        explore:{
            trt:"0d",//训练时间
            trp:"0.0%",//训练效果
            bb:"0ψ",//ψ长得像三叉戟，所以是战力单位
            pr:"0.0%",//pass rate通过率(上述4个中唯一一个不懒更新的)
        },
        blocktoast:{
            "battle-toast-win":0,
            "battle-toast-lose":0,
            "influ-toast":0,
            "build-toast":0,
            "achi-toast":0,
        }
    },
    family:{
        cats:[new Decimal(0)],
        maxrealm:0,//微尘级初等
        realmcap:4,//万物级高等
        rdata:[{
            br:new Decimal(0),
            dd:new Decimal(0),
            wk:new Decimal(0),
            //当前突破率/死亡率/每猫工时
            timedtb:{
                wk:new Decimal(60),
                rt:new Decimal(60),
                ct:new Decimal(60),
            }//时间分配work/rest/cultivate],
        }],
        stats:{
            wh:new Decimal(0),//workhour
            cnt:new Decimal(0),//小猫总量
            cnt_r:{
                1:new Decimal(0),//基础境界
                2:new Decimal(0),//绿色境界
            }
        },//统计数据
        birt:new Decimal(0),//小猫生育率(c/m)
        unstable:0,//不稳定小猫境界数
    },
    work:{
        workless:new Decimal(1),//无业
        reproduce:new Decimal(0),//生育
        explore: new Decimal(0),//探索
        build: new Decimal(0),//建筑
    },
    explore:{
        wh:new Decimal(0),//探索工时
        trt:new Decimal(0),//训练时间
        trp:new Decimal(0),//训练效果
        bb:new Decimal(0),//战力

        prog:0,//进度(目前最高8)
        cur:1,//目前查看的探索区域(最高prog+1)
        b_mul:new Decimal(1),//突破乘数
        //概率:现场计算
        prate:101,
    },
    build:{
        wh:new Decimal(1),//建筑工时
        wt:{
            status:'none',//正在建设何项目
            progress:new Decimal(0),//建筑已投入工作量
            prog_max:new Decimal(1),//建筑需要工作量
        },
        level:{
            tda:new Decimal(0),//time distort arrya
            btf:new Decimal(0),//battle training field
            alc:new Decimal(0),//alchemy
            fgr:new Decimal(0),//forging room
        },
//0待机1工作中//time distorting array@乱时法阵
    },
    influ:{
        points:new Decimal(0),//影响力
        times:new Decimal(0),//重置次数
        miles:{},
        upgs:{},
        checking_upg:0,
        reseting:0,//重置标记，防止家族猫浑水摸鱼
    },
    achievement:{
        total:0,
        list:{},
    },
    resources:{
        ore:new Decimal(0),
        herb:new Decimal(0),
        pellet:new Decimal(0),
    },
}
function complete_data(){
    //0.11↓
    if(!player.achievement) player.achievement = {total:0,list:{}};
    //0.13↓
    if(!player.influ) player.influ ={points:new Decimal(0),times:new Decimal(0),};
    if(!player.time.reseting) player.time.reseting = 0;
    //0.14↓
    if(!player.display.subtab) player.display.subtab ={influ:"mile",};
    if(!player.influ.miles) player.influ.miles = {};
    //0.15↓
    if(!player.influ.upgs) player.influ.upgs={};
    if(!player.influ.checking_upg) player.influ.checking_upg=0;
    //0.16↓
    if(!player.display.birt.sc2) player.display.birt.sc2 = '0c/w';
    if(!player.build.level) player.build.level = {tda :player.build.tda.level,btf :new Decimal(0)};
    //0.17↓
    if(!player.display.blocktoast) player.display.blocktoast = {"battle-toast-win":0,"battle-toast-lose":0,"influ-toast":0,"build-toast":0,"achi-toast":0,}
    //0.18↓
    if(!player.explore.prate) player.explore.prate = 101;
    if(!player.resources.pellet) player.resources.pellet = new Decimal(0);
    if(!player.build.level.alc) player.build.level.alc = new Decimal(0);
    if(!player.family.stats.cnt_r?.basic) player.family.stats.cnt_r = {basic:new Decimal(1e16),terra:new Decimal(1e16)};
    //0.19↓
    if(!player.family.unstable) player.family.unstable = 0;
    //0.20↓
    if(!player.build.level.fgr) player.build.level.fgr = new Decimal(0);
    if(!player.resources.tool) player.resources.tool = new Decimal(0);
}//最多同时兼容10个版本
function complete_achievements(){
    //0.11↓
    let MR=player.family.maxrealm;
    if(MR>=3) getAchievement(5);
    if(MR>=4) getAchievement(6);
    if(MR>=5) getAchievement(11);
    if(MR>=6) getAchievement(16);
    if(MR>=7) getAchievement(18);
    if(MR>=8) getAchievement(19);
    if(MR>=9) getAchievement(26);
    if(MR>=10) getAchievement(34);
    if(MR>=12) getAchievement(41);
    let EP=player.explore.prog;
    if(EP>=1) getAchievement(9);
    if(EP>=4) getAchievement(10);
    if(EP>=12) getAchievement(17);
    if(EP>=26) getAchievement(35);
    if(EP>=29) getAchievement(38);


    if(player.build.level.tda.gte(1)) getAchievement(14);
    if(player.build.level.tda.gte(13)) getAchievement(20);
    if(player.build.level.tda.gte(20)) getAchievement(30);

    if(player.build.level.btf.gte(1)) getAchievement(33);
    if(player.build.level.alc.gte(1)) getAchievement(37);
    if(player.build.level.fgr.gte(1)) getAchievement(42);

    if(player.resources.herb.gt(0)) getAchievement(15);


    if(player.influ.upgs[1]) getAchievement(23);
    if(player.influ.upgs[2]) getAchievement(24);
    if(player.influ.upgs[3]) getAchievement(28);
    if(player.influ.upgs[6]) getAchievement(36);
    if(player.influ.upgs[10]) getAchievement(39);
    if(player.influ.upgs[12]) getAchievement(40);
    if(player.explore.bb.gte(999999999999)) getAchievement(32);
}
const tickspeed = 50;
function prepareGame(){
    //load everything
    //if illegal reset
    try{load_from_local()}
    catch(error) {console.error("加载本地存档时出错！");
        console.error(error);}
    complete_data();//补全数据

    loadGamePage();//游戏所有懒更新

    complete_achievements();//补全成就
    
    let lastTime = Date.now();
    let cnt_t = 0,sum_t = 0,adt = 0.2;
    setInterval(()=>{
        let now = Date.now();
        let dt = (now - lastTime);
        cnt_t += 1,sum_t += dt;
        if(cnt_t >= 10){
            cnt_t = 0;
            adt = sum_t;
            sum_t = 0;
        }//
        lastTime = now;
        if(dt>=1000) dt=1000;
        updateGame(dt / 1000);
        renderGame(adt / 10000,dt / 1000); 
    },1000/tickspeed);
}

window.prepareGame = prepareGame;
function loadGamePage(){
    updateRealmcap();
    renderFamilyMembers();
    renderExploreLocation();
    LoadAchievement();
    updateVersionTab();
    RefreshLockedContent();
    ReloadInfluMilestones();
}
const SUBTAB_TABS = ["influ"];
function updateVersionTab(){
    document.getElementById("cur_version").innerText = GAME_VERSION;
    document.getElementById("loading_screen").style.display='none';
    
    document.getElementById(`${player.display.tab}_button`).classList.add("tab_button_active");
    document.getElementById(`${player.display.tab}_content`).style.display = 'block';
    for(let t=0;t<SUBTAB_TABS.length;t+=1){
        document.getElementById(`${SUBTAB_TABS[t]}_${player.display.subtab[SUBTAB_TABS[t]]}_button`).classList.add("subtab_button_active");
        document.getElementById(`${SUBTAB_TABS[t]}_${player.display.subtab[SUBTAB_TABS[t]]}_content`).style.display = 'block';
    }
}
const REALM_DATA = [
    ["微尘级初等",'basic',1e-4,1e-5,0.1,0],
    ["微尘级高等",'basic',5e-5,1e-5,0.2,1],
    ["微尘级巅峰",'basic',2e-5,1e-5,0.4,2],
    ["万物级初等",'basic2',2e-6,1e-6,1,3],
    ["万物级高等",'basic2',6e-7,1e-6,2,4],
    ["万物级巅峰",'basic2',3e-7,1e-6,4,5],
    ["潮汐级初等",'basic3',4e-8,1e-7,10,6],
    ["潮汐级高等",'basic3',1e-8,1e-7,20,7],
    ["潮汐级巅峰",'basic3',1e-10,1e-7,40,8],
    ["大地级初等",'terra',6e-11,2e-9,1000,9],
    ["大地级高等",'terra',1e-11,2e-9,4000,10],
    ["大地级巅峰",'terra',1e-12,2e-9,20000,11],
    ["踏浪级初等",'terra2',1e-13,1e-10,10e4,12],
    ["踏浪级高等",'terra2',1e-14,1e-10,40e4,13],

]//等级名，颜色，突破率，死亡率，工时，境界编号
//基础：1 2 4 10
//绿色 1 4 20 100

function update_game_spd(){
    player.time.spd = (new Decimal(300)).mul(get_tda_effect());
    if(player.influ.upgs[1]) player.time.spd=player.time.spd.mul(2);//IU1 时速加成
    let devspeed = new Decimal(1);
    player.time.spd = player.time.spd.mul(devspeed);
    //player.time.spd = player.time.spd.mul(1.03);
}

function updateGame(dt){
    //dt:现实中实际经过秒数
    //一切计算更新
    update_game_spd();
    player.time.cur = player.time.cur.add(player.time.spd.mul(dt));
    if(player.time.cur.gte(5.4e8))  getAchievement(21);
    update_family(dt);
    update_work(dt);
    update_explore(dt);
    update_building(dt);
    player.time.save += dt;
    if(player.time.save >= 30) save_to_local();
}
function update_family(dt){
    update_family_rdata();
    calculate_family_bd(player.time.spd.mul(dt));//break&death
    
}
function update_family_rdata(){
    let wh_n = new Decimal(0),cnt_n = new Decimal(0);//计数
    let wh_bonus = (new Decimal(1.01)).pow(player.achievement.total);//成就加成
    let cnt_1 = new Decimal(0),cnt_2 = new Decimal(0);
    if(player.influ.upgs[1]) wh_bonus=wh_bonus.mul(2);//IU1 工时加成
    for(let i=0;i<=player.family.realmcap;i+=1){
        player.family.rdata[i] ||= {};
        if(player.family.rdata[i].timedtb == undefined) player.family.rdata[i].timedtb = {
            wk:new Decimal(60),
            rt:new Decimal(60),
            ct:new Decimal(60),
        };
        player.family.rdata[i].br = new Decimal(REALM_DATA[i][2]).mul(player.family.rdata[i].timedtb.ct.div(60).pow(0.8)).mul(player.explore.b_mul);//修炼时间乘数 | 探索乘数
        if(i<=8) player.family.rdata[i].br = player.family.rdata[i].br.mul(player.resources.herb.mul(1e4).div(player.family.stats.cnt_r.basic.add(0.01)).add(1).ln().pow(0.8).mul(0.1).add(1));//灵药乘数-basic
        else if(i<=17) player.family.rdata[i].br = player.family.rdata[i].br.mul(getPelletBonus().add(1));//厚土丹乘数-basic

        player.family.rdata[i].dd = new Decimal(REALM_DATA[i][3]).mul(player.family.rdata[i].timedtb.rt.add(2+(player.influ.upgs[4]?60:0)).div(62).pow(-0.8));//IU4(实际)
        player.family.rdata[i].wk = new Decimal(REALM_DATA[i][4]).mul(player.family.rdata[i].timedtb.wk).mul(wh_bonus);//默认60h工作/d

        //以后这里会有乘数
        //player.family.rdata[i].wk = player.family.rdata[i].wk.div(player.family.rdata[i].dd.mul(player.time.spd).add(1));
        wh_n = wh_n.add(player.family.rdata[i].wk.mul(player.family.cats[i]));
        cnt_n = cnt_n.add(player.family.cats[i])
        if(i<=8) cnt_1 = cnt_1.add(player.family.cats[i]);
        else cnt_2 = cnt_2.add(player.family.cats[i]);
    }
    player.family.stats.wh = wh_n;
    player.family.stats.cnt = cnt_n;
    player.family.stats.cnt_r = {basic:cnt_1,terra:cnt_2};


}
let p_cats = [];
let brate,drate,bf,df;
function calculate_family_bd(gt){//gametime passed
    //console.log(gt);
    for(let i=0;i<=player.family.maxrealm+1;i+=1) p_cats[i]=player.family.cats[i];
    for(let i=player.family.maxrealm;i>=0;i-=1){
        if(player.time.reseting) continue;//重置中
        brate = player.family.rdata[i].br.mul(gt);
        drate = player.family.rdata[i].dd.mul(gt);
        if(brate.gt(brate.div(brate.add(drate)))) brate = brate.div(brate.add(drate));
        brate = brate.mul(p_cats[i]);
        bf =brate.floor();
        if(brate.sub(bf).gt(Math.random())) brate=bf.add(1);
        else brate = bf;
        //突破
        if(i==player.family.realmcap) continue;//境界硬上限
        if(brate.gt(0)){
            if(i==player.family.maxrealm){
                player.family.maxrealm += 1;//扩展境界最大值
                player.family.cats[i+1] = brate;
                renderFamilyMembers();
                change_timedtb(i,1,0);//刷新死亡倍率
                let MR = player.family.maxrealm;
                if(MR==3) getAchievement(5);
                if(MR==4) getAchievement(6);
                if(MR==5) getAchievement(11);
                if(MR==6) getAchievement(16);
                if(MR==7) getAchievement(18);
                if(MR==8) getAchievement(19);
                if(MR==9) getAchievement(26);
                if(MR==10) getAchievement(34);
                if(MR==12) getAchievement(41);
            }
            else player.family.cats[i+1] = player.family.cats[i+1].add(brate);
            player.family.cats[i] = player.family.cats[i].sub(brate);
        }
        player.family.cats[i] = player.family.cats[i].max(0);//防止溢出
        player.family.cats[i] = player.family.cats[i].round();//防止神秘2.5条猫
    }//突破计算
    for(let i=player.family.maxrealm;i>=0;i-=1){
        if(player.time.reseting) continue;//重置中
        brate = player.family.rdata[i].br.mul(gt);
        drate = player.family.rdata[i].dd.mul(gt);
        if(drate.gt(drate.div(brate.add(drate)))) drate = drate.div(brate.add(drate));
        drate = drate.mul(p_cats[i]);
        df =drate.floor();
        if(drate.sub(df).gt(Math.random())) drate=df.add(1);
        else drate = df;
        //死亡
        if(drate.gt(0)){
            player.family.cats[i] = player.family.cats[i].sub(drate);
        }
            player.family.cats[i] = player.family.cats[i].max(0);//防止溢出
            player.family.cats[i] = player.family.cats[i].round();//防止神秘2.5条猫
    }//死亡计算

    if(player.time.reseting) return;//重置中
    let nrate = player.family.birt.mul(gt);
    let nf=nrate.floor();
    if(nrate.sub(nf).gt(Math.random())) nrate=nf.add(1);
    else nrate = nf;
    player.family.cats[0] = player.family.cats[0].add(nrate);
    player.family.cats[0] = player.family.cats[0].max(0);//防止溢出
    //计算出生
}
function get_birt_sc1(){
    let ans = new Decimal(1/60);
    if(player.influ.upgs[2]) ans = ans.mul(player.influ.points.add(1).pow(1/3).mul(3).min(600*(player.influ.upgs[15]?100:1)));//IU2,IU15
    return ans;
}
function get_birt_sc2(){
    let ans = new Decimal(10000);
    if(player.explore.prog>=24 && player.influ.upgs[9]) ans=ans.mul((new Decimal(1.8)).pow(player.explore.prog-23));
    return ans;
}
function update_work(){
    //work_reproduce
    let reproduce_workhour = player.family.stats.wh.mul(player.work.reproduce);//wh/w
    player.display.birt.wh = format_number(reproduce_workhour)+ 'wh/w\'';
    reproduce_workhour = reproduce_workhour.div(10800);//wh/m
    reproduce_workhour = reproduce_workhour.div(1920);//c/m(这一步可能后续加强?)

    player.display.birt.basic = format_chance_time(reproduce_workhour);
    player.display.birt.scn=0;

    let birt_sc1 = get_birt_sc1();
    if(reproduce_workhour.gt(birt_sc1)){
        reproduce_workhour = reproduce_workhour.div(birt_sc1).pow(0.6).mul(birt_sc1);
        player.display.birt.scn=1;
        player.display.birt.sc1 = format_chance_time(reproduce_workhour);
        getAchievement(12);
    }// 1c/h' (+)一重^0.6软上限
    else player.display.birt.sc1 = "";

    let birt_sc2 = get_birt_sc2();
    if(reproduce_workhour.gt(birt_sc2)){
        reproduce_workhour = reproduce_workhour.div(birt_sc2).pow(0.5).mul(birt_sc2);
        player.display.birt.scn=2;
        player.display.birt.sc2 = format_chance_time(reproduce_workhour);
        getAchievement(27);
    }// 100c/m'二重^0.5软上限
    else player.display.birt.sc2 = "";

    player.family.birt = reproduce_workhour;// p/m单位
}
function get_member(){
    player.family.cats[0]=player.family.cats[0].add(player.family.stats.wh.div(10).add(3).log10().mul(2).mul(player.influ.times.add(1).min(10)).round());
    getAchievement(1);
}
window.get_member = get_member;
function get_save_string() {
    const save = JSON.stringify(player, function (key, value) {
        // 用 this[key] 拿到原始对象，而不是已被 toJSON 处理过的 value
        const original = this[key];
        if (original instanceof Decimal) {
            return { __decimal__: original.toString() };
        }
        return value;
    });
    return btoa(encodeURIComponent(save));
}
function load_from_save(save) {
    console.log("load_from_save 收到:", typeof save, save && save.slice ? save.slice(0, 60) : save);
    const json = decodeURIComponent(atob(save));
    player = JSON.parse(json, function (key, value) {
        if (value && typeof value === "object" && typeof value.__decimal__ === "string") {
            return new Decimal(value.__decimal__);
        }
        return value;
    });
    complete_data();
    complete_achievements();
    
    save_to_local();
    
    updateRealmcap();
    renderFamilyMembers();
    renderExploreLocation();
    LoadAchievement();
    updateVersionTab();
    RefreshLockedContent();
}
const SAVE_KEY = 'Kuro_Family_Local_Save';
function save_to_local(){
    player.time.save = 0;
    localStorage.setItem(SAVE_KEY,get_save_string());
}
window.save_to_local = save_to_local;
function load_from_local(){
    let item = localStorage.getItem(SAVE_KEY);
    if(item == null) return;
    load_from_save(item);
}
window.player = player;
window.save_to_local = save_to_local;

function hard_reset() {
    const CONFIRM_TEXT = "Goodbye,Kuro_family";   // 想改成什么就改什么
    const input = prompt(
        `确定要硬重置吗？\n所有进度将永久丢失，无法恢复。\n\n请输入 "${CONFIRM_TEXT}" 以确认：`
    );
    if (input === null) return; 
    if (input !== CONFIRM_TEXT) {
        alert("已取消硬重置……果然还是不想离开吧。");
        return;
    }
    try {
        localStorage.clear();
    } catch (e) {
        console.error("硬重置失败:", e);
        alert("清空存档失败，请手动清除浏览器数据。");
        return;
    }
    location.reload();
}
window.hard_reset = hard_reset;
function format_timestamp(d = new Date()) {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
         + `_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
}
function save_to_file() {
    const data = get_save_string();  
    const blob = new Blob([data], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `Kuro_family ${GAME_VERSION} ${format_timestamp()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
}


window.save_to_file = save_to_file;

document.getElementById("load-file-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            load_from_save(reader.result);
            console.log("读档成功");
        } catch (err) {
            console.error(err);
            alert("存档无效");
        }
    };
    reader.readAsText(file);

});



export {player,REALM_DATA , get_birt_sc1 ,get_birt_sc2};