// A pose is [target X, target height, target Z, azimuth, altitude, distance].
// Angles are radians. The first three values describe a point in model space.
export const places=[
  {id:'overview',label:'全景',name:'运河东路 98 号',pose:[0,6,49,.242,.478,261],mobile:[0,5,33,.147,.65,298],
    text:'从大运河向东望去，西门、花园、钱伟长楼和田径场依次展开。'},
  {id:'gate',label:'西校门',name:'西校门',pin:[0,9.9,116],pose:[0,5.75,114,.09,.118,36],mobile:[0,5.1,115,.09,.12,57],
    text:'红砖墙开出一大四小五个门洞。穿过中间的门，能看见中轴线上的景石和大钟。'},
  {id:'garden',label:'中心花园',name:'中心花园',pin:[0,5,80],pose:[0,6.7,58,-.19,.45,97],mobile:[0,4,67,-.17,.65,83],
    text:'景石立在广场边缘。向东，修剪成曲线的绿篱把视线引向宽阔的台阶。'},
  {id:'qian',label:'钱伟长楼',name:'钱伟长楼',pin:[0,28,-21],pose:[0,12.6,.5,.091,.242,88],mobile:[0,13,1,.072,.34,97],
    text:'主楼上部的浅色横带嵌着大钟，砖墙一侧竖排楼名。两座八角形塔楼分列台阶两端。'},
  {id:'teaching',label:'教学楼',name:'南教学楼与连廊',pin:[64,23,6],pose:[58,12.7,1,-.677,.597,110],mobile:[50,11,4,-.512,.6,97],
    text:'主楼两翼由连廊接入南、北教学楼。挑出的楼板和一排排栏杆，在红墙前投下细长的影子。'},
  {id:'field',label:'田径场',name:'田径场与体育馆',pin:[-10,.3,-119],pose:[0,0,-108,-.55,.692,206],mobile:[-4,0,-110,-1.29,.77,206],
    text:'跑道和球场位于教学区东面。沿篮球场向南看，体育馆的屋顶一高一低，像一道起伏的波。'},
  {id:'heritage',label:'八角红楼',name:'八角红楼',pin:[59,20.2,77],pose:[64.3,5.8,77,1.48,.231,57],mobile:[61,7.7,77,1.54,.238,61],
    text:'1954 年启用的三层红楼沿运河伸展。八角攒尖顶下是主入口，楼前圆池里立着一组湖石。'},
  {id:'gym',label:'体育馆',name:'体育馆',pin:[101,24,-63],pose:[102,10.6,-64,-1.32,.184,85],mobile:[101,11,-64,-1.28,.32,117],
    text:'朝篮球场的一面大面积透光，竖向分格延伸到曲面檐口。另一侧以红砖实墙为主。'},
  {id:'library',label:'图书馆',name:'图书馆',pin:[-61,23,96],pose:[-56,10.5,90,.61,.391,72],mobile:[-58,10.1,92,.66,.4,72],
    text:'西门北侧，图书馆竖直的红砖壁柱与上部浅色窗带相交。沿屋脊向东，可以找到转角处的八角屋顶。'},
  {id:'canal',label:'运河',name:'运河东路',pin:[-62,.2,193],pose:[-1,7,127,2.66,.343,112],mobile:[0,5,145,2.903,.49,154],
    text:'从校园向西回望。河岸、远山、桥梁和天际线按周边环境作示意，建筑与树木的尺度均为目测。'}
]
export const tourStops=[0,1,2,3,5,7,6,0]
export const durations=[3200,3900,3900,4200,4000,3600,4900,3000]
export const labels=[1,3,6,5,2,7,4,8,9]
export const sources=[
  {name:'学校概况',source:'无锡市第一中学',note:'学校沿革与本部资料入口',url:'https://yizhong.wxeic.cn/channels/110.html'},
  {name:'你好一中',source:'无锡市第一中学 · 2019',note:'地址、校训与校园环境',url:'https://www.sohu.com/a/322679940_679887'},
  {name:'校园航拍 · 主轴',source:'招聘报道 · 2023',note:'校门、花园、主楼与体育场的相对位置',url:'https://www.sohu.com/a/731789678_121123699'},
  {name:'校园航拍 · 运河与红楼',source:'招聘报道 · 2022',note:'反向视角、屋面和圆池',url:'https://www.sohu.com/a/612203981_121123699'},
  {name:'本部西门近景',source:'新生报到须知 · 2025',note:'红砖开间与石质勒脚',url:'https://www.sohu.com/a/912435346_121123699'},
  {name:'钱伟长楼图集',source:'125 国际教育',note:'大钟、窗带、竖排楼名、景石',url:'https://www.125school.com/xuexiao67/tuji/415.html'},
  {name:'校园外景图集',source:'125 国际教育',note:'西门、篮球场及体育馆',url:'https://www.125school.com/xuexiao67/tuji/410.html'},
  {name:'时光宝筑 · 八角红楼',source:'交汇点新闻 · 2025',note:'启用时间、位置、层数与外立面',url:'https://www.xhby.net/content/s68f1b0cbe4b082ff850fa15b.html'},
  {name:'读城 · 无锡一中八角红楼',source:'总规处、市规划设计研究院撰稿 · 2026',note:'红楼沿革、立面及主轴全景',url:'https://www.sohu.com/a/1017809218_121106832'},
  {name:'无锡市第一中学',source:'高德地图',note:'本部地址与地块环境',url:'https://ditu.amap.com/place/B01FE0II4T'},
  {name:'新建教学楼项目',source:'无锡市公共资源交易中心 · 2024',note:'南侧建设时序与位置',url:'https://ggzyjy.wuxi.gov.cn/doc/2024/01/02/4150193.shtml'}
]
