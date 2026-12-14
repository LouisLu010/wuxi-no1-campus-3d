// A pose is [target X, target height, target Z, azimuth, altitude, distance].
// Angles are radians. The first three values describe a point in model space.
export const entryView=1
export const places=[
  {id:'overview',label:'全景',name:'运河东路 98 号',pose:[0,7,35,0.237,0.515,296],mobile:[0,4,7,.059,.697,408],
    text:'从大运河向东望去，西门、花园、钱伟长楼和田径场依次展开。'},
  {id:'gate',label:'西校门',name:'西校门',pin:[0,9.9,116],pose:[0.16,5.46,116,-0.056,-0.119,31.24],mobile:[-.012,5.62,116,-.057,-.086,42.08],
    text:'红砖墙开出一大四小五个门洞。穿过中间的门，能看见中轴线上的景石和大钟。'},
  {id:'garden',label:'中心花园',name:'中心花园',pin:[0,5,80],pose:[0.13,4.48,87.7,-0.062,-0.111,24.72],mobile:[.042,5.57,87.5,-.093,-.143,26],
    text:'景石立在广场边缘。向东，修剪成曲线的绿篱把视线引向宽阔的台阶。'},
  {id:'qian',label:'钱伟长楼',name:'钱伟长楼',pin:[0,28,-21],pose:[0,17.7,-19,0.087,-0.204,37.72],mobile:[-.16,17.41,-19,-.091,-.102,66.79],
    text:'主楼上部的浅色横带嵌着大钟，砖墙一侧竖排楼名。两座八角形塔楼分列台阶两端。'},
  {id:'teaching',label:'教学楼',name:'南教学楼与连廊',pin:[64,23,6],pose:[44.21,10.95,-1,0.029,0.161,31.62],mobile:[44,11.25,-2,.036,.132,37.6],
    text:'主楼两翼由连廊接入南、北教学楼。挑出的楼板和一排排栏杆，在红墙前投下细长的影子。'},
  {id:'field',label:'田径场',name:'田径场与体育馆',pin:[-10,.3,-119],pose:[16.4,5.84,-99,2.48,-.011,82.2],mobile:[-1.81,7,-101,2.106,.111,99.1],
    text:'跑道和球场位于教学区东面。沿篮球场向南看，体育馆的屋顶一高一低，像一道起伏的波。'},
  {id:'heritage',label:'八角红楼',name:'八角红楼',pin:[59,20.2,77],pose:[61.87,7.07,77,1.571,-0.107,46.5],mobile:[62.11,8.91,77,1.558,-.119,51.42],
    text:'1954 年启用的三层红楼沿运河伸展。八角攒尖顶下是主入口，楼前圆池里立着一组湖石。'},
  {id:'gym',label:'体育馆',name:'体育馆',pin:[101,24,-63],pose:[99.5,11.85,-63,-1.549,-0.09,98.51],mobile:[101,12.2,-63,-1.569,-.094,111],
    text:'朝篮球场的一面大面积透光，竖向分格延伸到曲面檐口。另一侧以红砖实墙为主。'},
  {id:'library',label:'图书馆',name:'图书馆',pin:[-61,23,96],pose:[-61,11.97,94,0.46,0.123,47.17],mobile:[-61,12.21,94,.362,.132,63.24],
    text:'西门北侧，图书馆竖直的红砖壁柱与上部浅色窗带相交。沿屋脊向东，可以找到转角处的八角屋顶。'},
  {id:'canal',label:'运河',name:'运河东路',pin:[-62,.2,193],pose:[7.1,16.28,219,-2.98,-.092,80.61],mobile:[10.2,13,219,-2.952,-0.066,80.62],
    text:'从校园向西回望。河岸、远山、桥梁和天际线按周边环境作示意，建筑与树木的尺度均为目测。'}
]
export const tourStops=[1,2,3,4,5,7,6,0]
export const durations=[3200,3900,3900,4200,4000,3600,4900,3000]
export const labels=[1,3,6,5,2,7,4,8,9]
export const sources=[
  {name:'八角红楼的院落',source:'迎新通知 · 2024',note:'圆池收边、石组和立面的关系',url:'https://www.sohu.com/a/792226783_121123699'},
  {name:'无锡一中相册',source:'狄邦教育',note:'体育馆曲面屋顶与球场一侧',url:'https://www.dipont-edu.org/schools-wuxi-one-high_teachers.php'},
  {name:'从门楼望向锡惠山',source:'南京大学艺术学院 · 2023',note:'门洞厚度、石材额枋、地砖和窗格',url:'https://art.nju.edu.cn/6b/8c/c55255a617356/page.htm'},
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
