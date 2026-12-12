import handan from './campus.json' with {type:'json'}
import jiangwan from './jiangwan.json' with {type:'json'}
import fenglin from './fenglin.json' with {type:'json'}
import zhangjiang from './zhangjiang.json' with {type:'json'}

// Ground camera: eye x,z; target x,y,z; vertical field of view; local hour.
// A final optional season index selects the intended foliage for a seasonal shot.
// The links document the subject. All lens settings and directions are editorial suggestions.
export const sources={
 lotus:['复旦大学 · 曦园荷花池','https://fisf.fudan.edu.cn/gov/read-48.html'],
 autumn:['复旦融媒体 · 一起走过深秋复旦','https://news.fudan.edu.cn/2023/1130/c251a138321/page.htm'],
 graduate:['复旦融媒体 · 毕业合影','https://news.fudan.edu.cn/2024/0614/c2991a141245/page.htm'],
 students:['澎湃号 · 毕业季打卡点','https://www.thepaper.cn/newsDetail_forward_13194225'],
 four:['复旦融媒体 · 四校区九处地标','https://news.fudan.edu.cn/2020/0921/c5a106372/page.htm'],
 lake:['复旦融媒体 · 日湖畔的图书馆','https://news.fudan.edu.cn/2025/0318/c31a144538/page.htm'],
 sound:['澎湃号 · 江湾声音地图','https://www.thepaper.cn/newsDetail_forward_10923143'],
 law:['复旦教育发展基金会 · 法学楼','https://fuedf.fudan.edu.cn/79/03/c31621a424195/page.htm'],
 green:['复旦融媒体 · 江湾草坪周边','https://news.fudan.edu.cn/2026/0628/c239a149642/page.htm'],
 east:['枫林影像 · 东一号楼雪景','https://fenglin.fudan.edu.cn/23/aa/c20240a205738/page.htm'],
 medical:['校区管委会 · 枫林影像','https://fenglin.fudan.edu.cn/20240/list.htm'],
 bridge:['张江影像 · 图书馆和彩虹桥','https://zjb.fudan.edu.cn/info/1080/1313.htm'],
 river:['张江影像 · 三星河畔与计算机楼','https://zjb.fudan.edu.cn/xqjs/5.htm'],
 library:['复旦图书馆 · 张江服务点变更','https://library.fudan.edu.cn/ec/a1/c42851a519329/page.htm'],
}
export const campuses={
 handan:{name:'邯郸',address:'邯郸路 220 号',data:handan,lead:'光华楼',plan:[-163,245,1670,1420],
 shots:[
 ['光草上的双塔','建筑 · 广角','在光华楼前草坪南侧步道朝西北拍。让中庭落在画面中线，给塔尖留一小段天空。',[47,139,0,61,0,64,15],['students','four']],
 ['相辉堂的红门','毕业合影 · 横构图','在登辉环路靠草坪一侧，向西北对准门额。合影分两排站，留出上方的“相辉堂”三字。',[-522,326,-554,7,270,36,16],['graduate','students']],
 ['老校门留影','人像 · 框景','在老校门东南侧向西北取景。让同伴站在门柱旁，用门洞框住身后的树影。',[-424,427,-433,3.5,410,41,9],['graduate']],
 ['曦园荷塘','水景 · 夏日','从池塘东南岸向西北看。把前景留给荷花，水面中央留一片空白，收进树的倒影。',[-32,317,-38,.65,305,44,9],['lotus'],1],
 ['光华大道的秋色','林荫 · 纵深','沿光华大道向东看，让两侧树影和路沿向画面中间汇合。试着换到秋季，再看看树冠的颜色。',[-118,196.2,-55,3,174,58,15.5],['autumn'],2]
 ]},
 jiangwan:{name:'江湾',address:'淞沪路 2005 号',data:jiangwan,lead:'李兆基图书馆',plan:[0,0,1570,1420],
 view:[85,-9,9,360,1.04,.55],hot:['李兆基图书馆','廖凯原法学楼','日湖','江湾大草坪','月湖','智华楼','A教学楼','体育馆','食堂','生命科学学院'],
 route:[[-91,202],[-87,176],[-78,133],[-68,93],[-62,74],[-55,52],[-43,31],[-29,17],[-33,11],[-38,-7],[-35,-22],[-28,-34],[-12,-45],[4,-46],[16,-43],[26,-37],[33,-27],[38,-7],[36,4],[32,12],[59,28],[108,58],[154,87],[220,127]],
 shots:[
 ['日湖对岸的图书馆','湖景 · 傍晚','在日湖南岸步道朝西北看，把图书馆放在湖岸线上。风小的时候，试着让湖面和天空各占一半。',[268,116.8,111,4.5,-36,26,16.5],['lake','sound']],
 ['圆广场与拱窗','建筑 · 对称','在圆形广场西侧，朝东北拍李兆基图书馆。让两侧塔楼等高，镜头对准中间的拱窗。',[-27,6,67,10,-39,45,15],['lake','four']],
 ['大草坪看法学楼','校园 · 毕业合影','从大草坪北边的步道向西北拍，把草地和弧形楼面一同收进画面。人站在画面右侧三分之一处。',[38,87,-68,11,-49,38,15.75],['law','green','four']]
 ]},
 fenglin:{name:'枫林',address:'医学院路 138 号',data:fenglin,lead:'东一号楼',plan:[74,-65,670,640],
 view:[146,-177,10,266,-2.53,.62],hot:['东一号楼','颜福庆草坪','康泉图书馆','明道楼','治道楼','复旦大学枫林综合体育馆','第一教学楼','第二教学楼'],
 route:[[105,-114],[126,-122],[161,-136],[160,-139],[138,-193],[134,-203],[139,-220],[165,-231],[198,-244],[205,-247],[198,-244],[165,-231],[139,-220],[134,-203],[99,-187]],
 shots:[
 ['东一号楼的白门廊','建筑 · 中轴','在颜福庆草坪北侧沿步道朝东南看。两列白色门柱之间留出旗杆，稍微压低机位，带入前景。',[175,-267,203,8,-197,42,10],['east','graduate']],
 ['康泉馆前的草地','建筑 · 竖构图','从图书馆东侧的草地边向西看。开启九宫格，把入口尖顶和楼身中缝放在同一条竖线上。',[68,-47,-40,32,-5,48,8.5],['medical']],
 ['红砖楼与树影','人像 · 斜构图','沿颜福庆草坪西侧看向东一号楼。让楼檐成为斜线，人物站在靠近镜头的树荫边。',[130,-225,204,8,-199,38,16],['graduate','east']]
 ]},
 zhangjiang:{name:'张江',address:'张衡路 825 号',data:zhangjiang,lead:'彩虹桥',plan:[0,-14,900,745],
 view:[-72,-167,6,212,.74,.49],hot:['彩虹桥','三星河','计算机楼','专家楼','学生餐厅','第二教学楼','软件楼','药学院科研楼','微电子楼'],
 route:[[-162,-157],[-111,-171],[-69,-184],[1,-204],[16,-209],[88,-228],[110,-234],[131,-240],[110,-234],[88,-228],[16,-209],[1,-204],[-69,-184],[-111,-171]],
 shots:[
 ['三星河上的拱桥','水岸 · 桥影','在彩虹桥东南侧河岸向西北看。让桥身横穿画面，桥下留出一点水面，桥头的行人可以做比例参照。',[-38,-143,-91,3,-177,32,15.5],['bridge','four']],
 ['走向计算机楼','建筑 · 引导线','从拱桥西端朝东北拍，让栏杆把视线带向计算机楼。老照片中的图书馆已调整服务地点。',[-111,-171,-51,9,-220,49,9],['river','library']],
 ['专家楼湖畔','校园 · 清晨','在拱桥东端回望西岸专家楼。把水边的树放在一侧，沿着河道拍出纵深。',[-69,-184,-145,8,-193,38,9.5],['river','bridge']]
 ]}
}
export const query=new URLSearchParams(globalThis.location?.search)
export const id=Object.hasOwn(campuses,query.get('campus'))?query.get('campus'):'handan'
export const campusInfo=campuses[id]
export const isHandan=id==='handan'
export const allShots=Object.values(campuses).flatMap(c=>c.shots)
export const {data,shots}=campusInfo
export const angleFor=b=>({'东一号楼':-2.77,'康泉图书馆':1.95,'李兆基图书馆':-1.15,'廖凯原法学楼':1.1,'相辉堂':.53,'彩虹桥':.30}[b.n]??.334)
export function shotView([x,z,tx,ty,tz,fov,time]){
 return {x,z,a:Math.atan2(x-tx,z-tz),e:Math.atan2(ty-1.8,Math.hypot(tx-x,tz-z)),fov,time}
}
