"use strict";

const gameLanguage = (() => {
 const characters = {"万": "萬", "两": "兩", "个": "個", "为": "為", "乐": "樂", "云": "雲", "会": "會", "伤": "傷", "体": "體", "侠": "俠", "兽": "獸", "冲": "衝", "凤": "鳳", "击": "擊", "创": "創", "剑": "劍", "务": "務", "动": "動", "劲": "勁", "势": "勢", "区": "區", "华": "華", "单": "單", "却": "卻", "压": "壓", "双": "雙", "发": "發", "叠": "疊", "叶": "葉", "号": "號", "后": "後", "启": "啓", "响": "響", "围": "圍", "圣": "聖", "场": "場", "坛": "壇", "坠": "墜", "备": "備", "复": "復", "审": "審", "对": "對", "将": "將", "尔": "爾", "尘": "塵", "尽": "盡", "岚": "嵐", "并": "並", "应": "應", "开": "開", "强": "強", "归": "歸", "恶": "惡", "惩": "懲", "戏": "戲", "战": "戰", "执": "執", "拥": "擁", "择": "擇", "挡": "擋", "敌": "敵", "数": "數", "斗": "鬥", "断": "斷", "无": "無", "时": "時", "暂": "暫", "术": "術", "机": "機", "杀": "殺", "来": "來", "标": "標", "歼": "殲", "毕": "畢", "没": "沒", "沧": "滄", "滞": "滯", "满": "滿", "灭": "滅", "灵": "靈", "点": "點", "狱": "獄", "电": "電", "画": "畫", "码": "碼", "确": "確", "离": "離", "秽": "穢", "简": "簡", "线": "線", "织": "織", "终": "終", "结": "結", "给": "給", "绝": "絕", "继": "繼", "续": "續", "罚": "罰", "联": "聯", "胜": "勝", "脑": "腦", "范": "範", "获": "獲", "袭": "襲", "认": "認", "设": "設", "访": "訪", "试": "試", "该": "該", "说": "說", "请": "請", "诺": "諾", "败": "敗", "跃": "躍", "躯": "軀", "轮": "輪", "辉": "輝", "输": "輸", "过": "過", "远": "遠", "连": "連", "选": "選", "释": "釋", "钟": "鐘", "锁": "鎖", "锋": "鋒", "键": "鍵", "镇": "鎮", "镭": "鐳", "长": "長", "闪": "閃", "间": "間", "陨": "隕", "随": "隨", "难": "難", "须": "須", "领": "領", "风": "風", "髅": "髏", "龙": "龍"};
 const phrases = {"游戏": "遊戲", "客户端": "客戶端", "服务器": "服務器", "冷却": "冷卻", "选择": "選擇", "后台": "後台", "头发": "頭髮", "开战": "開戰", "确认": "確認", "设置": "設置", "暂停": "暫停", "无力回天": "無力回天", "必须": "必須", "房间": "房間", "尽量": "盡量", "技术": "技術", "报告": "報告", "秒后": "秒後", "回合后": "回合後", "释放后": "釋放後", "开局后": "開局後", "操作说明": "操作說明", "联网": "聯網", "网络": "網絡", "鼠标": "鼠標", "袭击": "襲擊", "攻击后": "攻擊後", "获胜后": "獲勝後", "之后": "之後"};
 Object.assign(characters,{"个":"個","启":"啟","关":"關","屏":"屏","暂":"暫","护":"護","赵":"趙","备":"備","总":"總","语":"語","声":"聲","览":"覽","闭":"閉","爱":"愛","与":"與","网":"網","无":"無","绕":"繞","躲":"躲","胜":"勝","击":"擊","对":"對","条":"條","显":"顯","运":"運","录":"錄","实":"實","载":"載","签":"簽","饰":"飾"});
 Object.assign(phrases,{"设置":"設定","服务器":"伺服器","鼠标":"滑鼠","文字":"文字","计时":"計時","比赛":"比賽","回合":"回合","击倒":"擊倒","换场":"換場","倒计时":"倒數","创建":"建立","重试":"重試","选人":"選人","对战":"對戰","开局":"開局","获胜":"獲勝","战败":"戰敗","连接":"連線","房主":"房主","平局":"平手","随机":"隨機","准备":"準備","格挡":"格擋","设置已保存":"設定已儲存","默认":"預設"});
 const phrasePattern = new RegExp(Object.keys(phrases).sort((a,b)=>b.length-a.length).join("|"),"g");
 const originals = new WeakMap();
 let locale = "zh-CN";
 const convert = text => text.replace(phrasePattern,phrase=>phrases[phrase]).replace(/[\u3400-\u9fff]/g,letter=>characters[letter]||letter);

 function translate(node) {
  if(node.nodeType!==Node.TEXT_NODE||!node.parentElement||!/[\u3400-\u9fff]/.test(node.data))return;
  const saved=originals.get(node);
  const source=saved&&node.data===saved.display?saved.source:node.data;
  const display=locale==="zh-TW"?convert(source):source;
  originals.set(node,{source,display});
  if(node.data!==display)node.data=display;
 }

 const attributes=["placeholder","aria-label"];
 function translateAttributes(element){
  for(const attribute of attributes){
   if(!element.hasAttribute(attribute))continue;
   const saved=originals.get(element)||{};
   const current=element.getAttribute(attribute);
   const entry=saved[attribute];
   const source=entry&&current===entry.display?entry.source:current;
   const display=locale==="zh-TW"?convert(source):source;
   saved[attribute]={source,display};
   originals.set(element,saved);
   if(current!==display)element.setAttribute(attribute,display);
  }
 }
 function walk(node){
  if(node.nodeType===Node.TEXT_NODE){translate(node);return;}
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  translateAttributes(node);
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
  while(walker.nextNode())translate(walker.currentNode);
  node.querySelectorAll("[placeholder],[aria-label]").forEach(translateAttributes);
 }
 function scan() {
  walk(document.body);
  document.title=locale==="zh-TW"?convert("斗魂交锋"):"斗魂交锋";
 }
 const observer=new MutationObserver(records=>{
  if(locale!=="zh-TW")return;
  for(const record of records){
   if(record.type==="characterData")translate(record.target);
   else record.addedNodes.forEach(walk);
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 return {
  text: value=>locale==="zh-TW"?convert(value):value,
  set(value){locale=value;document.documentElement.lang=value;scan();}
 };
})();
