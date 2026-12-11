// Local-file data source. Keep these raw TSV tables in sync with their .tsv counterparts.
globalThis.WasteSortFileData = {
  waste: String.raw`split	name	label
train	干净快递纸箱	可回收物
train	旧报纸	可回收物
train	废纸板	可回收物
train	干净塑料瓶	可回收物
train	空矿泉水瓶	可回收物
train	空玻璃酒瓶	可回收物
train	空玻璃罐	可回收物
train	空铝制易拉罐	可回收物
train	铁制饼干盒	可回收物
train	旧棉外套	可回收物
train	旧书本	可回收物
train	废金属勺	可回收物
train	干净塑料收纳盒	可回收物
train	旧杂志	可回收物
train	干净纸袋	可回收物
train	旧牛仔裤	可回收物
train	空饮料塑料瓶	可回收物
train	旧铁锅	可回收物
train	干净塑料奶茶杯	可回收物
train	干净玻璃调料瓶	可回收物
train	苹果皮	易腐垃圾
train	香蕉皮	易腐垃圾
train	烂菜叶	易腐垃圾
train	西瓜皮	易腐垃圾
train	剩米饭	易腐垃圾
train	剩面条	易腐垃圾
train	茶叶渣	易腐垃圾
train	咖啡渣	易腐垃圾
train	烂番茄	易腐垃圾
train	果肉残渣	易腐垃圾
train	土豆皮	易腐垃圾
train	玉米粒	易腐垃圾
train	坏橙子	易腐垃圾
train	马铃薯碎块	易腐垃圾
train	腐烂青菜	易腐垃圾
train	剩饭剩菜	易腐垃圾
train	过期面包	易腐垃圾
train	鱼虾下脚料	易腐垃圾
train	豆腐渣	易腐垃圾
train	奶茶残渣	易腐垃圾
train	废镍镉充电电池	有害垃圾
train	废旧纽扣电池	有害垃圾
train	废含汞电池	有害垃圾
train	废铅蓄电池	有害垃圾
train	废荧光灯管	有害垃圾
train	废日光灯管	有害垃圾
train	废含汞灯泡	有害垃圾
train	废水银体温计	有害垃圾
train	废水银血压计	有害垃圾
train	过期感冒药	有害垃圾
train	过期药片	有害垃圾
train	过期止咳糖浆	有害垃圾
train	废油漆桶	有害垃圾
train	剩余油漆	有害垃圾
train	废杀虫剂罐	有害垃圾
train	过期家用杀虫剂	有害垃圾
train	废胶片	有害垃圾
train	废医用药品	有害垃圾
train	废含汞节能灯	有害垃圾
train	废旧充电电池	有害垃圾
train	用过的餐巾纸	其他垃圾
train	脏纸巾	其他垃圾
train	用过的湿巾	其他垃圾
train	一次性口罩	其他垃圾
train	尿不湿	其他垃圾
train	用过的猫砂	其他垃圾
train	碎陶瓷碗	其他垃圾
train	碎陶瓷杯	其他垃圾
train	大棒骨	其他垃圾
train	贝壳	其他垃圾
train	核桃壳	其他垃圾
train	榴莲壳	其他垃圾
train	油污纸餐盒	其他垃圾
train	油污外卖袋	其他垃圾
train	脏塑料薄膜	其他垃圾
train	用过的保鲜膜	其他垃圾
train	烟蒂	其他垃圾
train	头发	其他垃圾
train	普通无汞干电池	其他垃圾
train	未清洗的塑料奶茶杯	其他垃圾
dev	旧报刊	可回收物
dev	干净铝罐	可回收物
dev	清洁塑料饮料瓶	可回收物
dev	黄瓜皮	易腐垃圾
dev	剩下的米饭	易腐垃圾
dev	腐烂菜叶	易腐垃圾
dev	废旧水银温度计	有害垃圾
dev	废油漆包装桶	有害垃圾
dev	过期止痛药片	有害垃圾
dev	一次性防护口罩	其他垃圾
dev	污染纸餐盒	其他垃圾
dev	碎陶瓷盘	其他垃圾
dev	瓶	需人工确认
dev	zz635	需人工确认
dev	混装	需人工确认
test	旧练习本	可回收物
test	干净玻璃罐	可回收物
test	干净的快递纸盒	可回收物
test	空汽水易拉罐	可回收物
test	废不锈钢勺	可回收物
test	干净洗发水塑料瓶	可回收物
test	苹果果皮	易腐垃圾
test	喝剩的茶叶渣	易腐垃圾
test	烂生菜叶	易腐垃圾
test	剩下来的面条	易腐垃圾
test	发霉的吐司面包	易腐垃圾
test	橘子皮	易腐垃圾
test	废水银温度计	有害垃圾
test	废旧荧光灯管	有害垃圾
test	家用过期胃药	有害垃圾
test	废镍镉电池	有害垃圾
test	废油漆罐	有害垃圾
test	旧纽扣电池	有害垃圾
test	用完的卫生纸	其他垃圾
test	碎陶瓷花盆	其他垃圾
test	旧尿不湿	其他垃圾
test	一次性湿纸巾	其他垃圾
test	带油污的纸袋	其他垃圾
test	普通无汞碱性电池	其他垃圾
challenge	电池	需人工确认
challenge	纸盒	需人工确认
challenge	奶茶杯	需人工确认
challenge	混合垃圾	需人工确认
challenge	废旧沙发	需人工确认
challenge	洗净的塑料奶茶杯	可回收物
challenge	带油污的塑料奶茶杯	其他垃圾
challenge	废弃含汞纽扣电池	有害垃圾
train_web	旧手机	可回收物
train_web	废旧充电宝	可回收物
train_web	坏鼠标	可回收物
train_web	旧键盘	可回收物
train_web	废旧耳机	可回收物
train_web	废旧电线	可回收物
train_web	旧遥控器	可回收物
train_web	旧数据线	可回收物
train_web	干净铝箔	可回收物
train_web	干净金属餐盒	可回收物
train_web	干净铁皮罐	可回收物
train_web	空奶粉罐	可回收物
train_web	空金属茶叶罐	可回收物
train_web	旧不锈钢盆	可回收物
train_web	旧金属衣架	可回收物
train_web	干净牛奶盒	可回收物
train_web	干净酸奶纸盒	可回收物
train_web	干净纸质汉堡盒	可回收物
train_web	干净鸡蛋纸托	可回收物
train_web	复印纸	可回收物
train_web	旧纸质笔记本	可回收物
train_web	旧日历	可回收物
train_web	旧信封	可回收物
train_web	干净纸筒	可回收物
train_web	空洗发水塑料瓶	可回收物
train_web	空洗衣液塑料桶	可回收物
train_web	空食用油塑料桶	可回收物
train_web	干净硬塑料盆	可回收物
train_web	干净塑料保鲜盒	可回收物
train_web	干净外卖餐盒	可回收物
train_web	干净塑料玩具	可回收物
train_web	塑料衣架	可回收物
train_web	干净泡沫包装箱	可回收物
train_web	旧牛仔外套	可回收物
train_web	旧毛衣	可回收物
train_web	旧棉床单	可回收物
train_web	旧书包	可回收物
train_web	旧运动鞋	可回收物
train_web	空玻璃酱菜瓶	可回收物
train_web	玻璃杯	可回收物
train_web	鸡蛋壳	易腐垃圾
train_web	鹌鹑蛋壳	易腐垃圾
train_web	绿植枝叶	易腐垃圾
train_web	盆栽枯叶	易腐垃圾
train_web	剪下的鲜花	易腐垃圾
train_web	残败花瓣	易腐垃圾
train_web	过期酸奶	易腐垃圾
train_web	变质牛奶	易腐垃圾
train_web	切剩的黄瓜头	易腐垃圾
train_web	胡萝卜皮	易腐垃圾
train_web	冬瓜皮	易腐垃圾
train_web	烂白菜	易腐垃圾
train_web	烂蘑菇	易腐垃圾
train_web	芒果皮	易腐垃圾
train_web	梨核	易腐垃圾
train_web	苹果核	易腐垃圾
train_web	草莓蒂	易腐垃圾
train_web	葡萄皮	易腐垃圾
train_web	桃子皮	易腐垃圾
train_web	柚子皮	易腐垃圾
train_web	砂糖橘皮	易腐垃圾
train_web	火龙果皮	易腐垃圾
train_web	南瓜瓤	易腐垃圾
train_web	鲜玉米叶	易腐垃圾
train_web	鱼鳞	易腐垃圾
train_web	虾壳	易腐垃圾
train_web	鱼内脏	易腐垃圾
train_web	鸡皮	易腐垃圾
train_web	带肉的小鱼骨	易腐垃圾
train_web	剩饺子	易腐垃圾
train_web	剩馒头	易腐垃圾
train_web	剩菜	易腐垃圾
train_web	剩米线	易腐垃圾
train_web	剩米粉	易腐垃圾
train_web	发霉的蛋糕	易腐垃圾
train_web	发霉的饼干	易腐垃圾
train_web	过期面粉	易腐垃圾
train_web	过期麦片	易腐垃圾
train_web	煮过的中药渣	易腐垃圾
train_web	奶茶珍珠	易腐垃圾
train_web	过期阿司匹林	有害垃圾
train_web	过期降压药	有害垃圾
train_web	过期抗生素药片	有害垃圾
train_web	过期退烧药	有害垃圾
train_web	过期肠胃药	有害垃圾
train_web	过期维生素药片	有害垃圾
train_web	过期感冒冲剂	有害垃圾
train_web	过期中成药	有害垃圾
train_web	过期眼药水	有害垃圾
train_web	过期滴鼻液	有害垃圾
train_web	过期风油精药品	有害垃圾
train_web	过期药膏	有害垃圾
train_web	装有过期药液的药瓶	有害垃圾
train_web	装有废药片的药瓶	有害垃圾
train_web	破碎水银温度计	有害垃圾
train_web	废水银压力计	有害垃圾
train_web	坏的含汞体温表	有害垃圾
train_web	废紫外线汞灯	有害垃圾
train_web	废荧光节能灯	有害垃圾
train_web	碎荧光灯管	有害垃圾
train_web	废直管形荧光灯	有害垃圾
train_web	废环形荧光灯	有害垃圾
train_web	含汞扣式电池	有害垃圾
train_web	废电动车铅酸电瓶	有害垃圾
train_web	废镍镉电池组	有害垃圾
train_web	废镍镉圆柱电池	有害垃圾
train_web	废镍氢充电电池	有害垃圾
train_web	废纽扣电池组	有害垃圾
train_web	有油漆残留的桶	有害垃圾
train_web	剩余家用溶剂型油漆	有害垃圾
train_web	沾有油漆的涂料桶	有害垃圾
train_web	装有废油漆的罐子	有害垃圾
train_web	家用废油漆稀释剂	有害垃圾
train_web	废家用杀虫喷雾罐	有害垃圾
train_web	还有杀虫剂的瓶	有害垃圾
train_web	废过期家庭园艺杀虫剂	有害垃圾
train_web	废农药瓶	有害垃圾
train_web	废照相胶卷	有害垃圾
train_web	废感光底片	有害垃圾
train_web	废相机胶片	有害垃圾
train_web	用过的创可贴	其他垃圾
train_web	用过的医用棉签	其他垃圾
train_web	用过的家用绷带	其他垃圾
train_web	用过的面膜	其他垃圾
train_web	用过的化妆棉	其他垃圾
train_web	用过的暖宝宝	其他垃圾
train_web	用过的卫生巾	其他垃圾
train_web	用过的纸尿裤	其他垃圾
train_web	用过的宠物尿垫	其他垃圾
train_web	混有猫粪的猫砂	其他垃圾
train_web	污损餐巾纸	其他垃圾
train_web	湿的卫生纸	其他垃圾
train_web	脏的一次性口罩	其他垃圾
train_web	废隐形眼镜	其他垃圾
train_web	旧牙刷	其他垃圾
train_web	用过的一次性筷子	其他垃圾
train_web	用过的竹签	其他垃圾
train_web	用过的牙签	其他垃圾
train_web	用过的海绵	其他垃圾
train_web	用过的洗碗抹布	其他垃圾
train_web	破旧橡胶手套	其他垃圾
train_web	有重油污的纸盒	其他垃圾
train_web	无法清理油污的铝箔	其他垃圾
train_web	污损食品包装袋	其他垃圾
train_web	用过的胶带	其他垃圾
train_web	破旧橡皮擦	其他垃圾
train_web	干燥剂小包	其他垃圾
train_web	香烟烟灰	其他垃圾
train_web	碎瓷碟	其他垃圾
train_web	碎砂锅	其他垃圾
train_web	碎瓷砖花盆	其他垃圾
train_web	大骨头	其他垃圾
train_web	猪腿大骨	其他垃圾
train_web	牡蛎硬壳	其他垃圾
train_web	螺蛳壳	其他垃圾
train_web	椰子硬壳	其他垃圾
train_web	碧根果硬壳	其他垃圾
train_web	落地灰尘	其他垃圾
train_web	碎橡皮筋	其他垃圾
train_web	普通无汞七号碱性电池	其他垃圾
train_web	用过的一次性吸管	其他垃圾
`,
  aliases: String.raw`alias	canonical
矿泉水瓶	空矿泉水瓶
易拉罐	空铝制易拉罐
可乐罐	空铝制易拉罐
空汽水易拉罐	空铝制易拉罐
快递箱	干净快递纸箱
快递纸箱	干净快递纸箱
干净的快递纸盒	干净快递纸箱
废报纸	旧报纸
报纸	旧报纸
白纸	复印纸
纸箱	干净快递纸箱
塑料饮料瓶	空饮料塑料瓶
空玻璃瓶	空玻璃酒瓶
酸奶盒	干净酸奶纸盒
牛奶盒	干净牛奶盒
利乐包	干净牛奶盒
旧衣服	旧棉外套
旧练习本	旧纸质笔记本
废旧手机	旧手机
坏手机	旧手机
旧充电宝	废旧充电宝
充电宝	废旧充电宝
废鼠标	坏鼠标
耳机	废旧耳机
铝箔	干净铝箔
锡箔纸	干净铝箔
干净锡纸	干净铝箔
玻璃水杯	玻璃杯
纸质外卖盒	外卖盒
外卖餐盒	外卖盒
外卖饭盒	外卖盒
打包盒	外卖盒
奶茶塑料杯	奶茶杯
鸡蛋外壳	鸡蛋壳
鸡蛋皮	鸡蛋壳
盆栽枝叶	绿植枝叶
绿植落叶	绿植枝叶
苹果果皮	苹果皮
剩下的米饭	剩米饭
剩饭	剩米饭
橘子皮	砂糖橘皮
坏菜叶	烂菜叶
咖啡粉渣	咖啡渣
虾皮壳	虾壳
剥下的虾壳	虾壳
珍珠配料	奶茶珍珠
纽扣电池	废旧纽扣电池
旧纽扣电池	废旧纽扣电池
过期感冒药片	过期感冒药
废旧荧光灯管	废荧光灯管
旧日光灯管	废日光灯管
废旧水银温度计	废水银体温计
废水银温度计	废水银体温计
废油漆罐	废油漆桶
废镍镉电池	废镍镉圆柱电池
废弃杀虫剂喷罐	废杀虫剂罐
过期滴眼液	过期眼药水
创可贴	用过的创可贴
创口贴	用过的创可贴
猫砂	用过的猫砂
猫沙	用过的猫砂
旧尿不湿	尿不湿
纸巾	用过的餐巾纸
口罩	一次性口罩
牙刷	旧牙刷
一次性筷子	用过的一次性筷子
一次性竹筷	用过的一次性筷子
用过的吸管	用过的一次性吸管
一次性吸管	用过的一次性吸管
榴莲硬壳	榴莲壳
大棒骨头	大骨头
筒子骨	大骨头
碎陶瓷花盆	碎陶瓷碗
普通无汞碱性电池	普通无汞干电池
5号无汞干电池	普通无汞干电池
`,
  knowledge: String.raw`title	text	source	url
有残留先分开	奶茶杯里的食物残留与杯身分开投放。杯身倒空后，再按材质、污染程度和投放点标识处理。	杭州市政府垃圾分类指南解读	https://hzmm.hangzhou.gov.cn/art/2020/6/10/art_1229702313_1143.html
轻微油迹还可以核对回收	杭州 2026 年低值回收口径涵盖部分轻微污染的纸塑容器，投放前先倒空残留，查看现场标识。	杭州低值回收解读	https://ori.hangzhou.com.cn/ornews/content/2026-08/18/content_9283362.htm
旧沙发要看专用点	沙发、床垫等大件垃圾通常由专用点集中清运，先问物业或社区是否有投放点或上门方式。	杭州大件垃圾收运说明	https://hznews.hangzhou.com.cn/chengshi/content/2026-11/27/content_9377398.htm
易腐垃圾有不同的处理去向	分出的易腐垃圾可以经厌氧处理或堆肥等工艺利用，具体取决于收运和处理条件。	杭州生活垃圾管理条例 2026 年修订说明	https://hznews.hangzhou.com.cn/xinzheng/tongzhi/content/2026-07/01/content_9247731.htm
装修垃圾单独归集	家里装修产生的砖块和石膏等，向物业询问指定集置点，按要求分类装袋或捆扎后交到指定点。	杭州市建筑垃圾管理条例	https://hzdaily.hangzhou.com.cn/hzrb/2025/04/24/article_detail_1_20250424A041.html
`,
};
