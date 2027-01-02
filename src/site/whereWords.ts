/* The words the site's first box reads (src/site/where.ts): what people call the business they open, in English, Chinese
   and a few of the other languages it is asked in. Two lists, because a wrong number is worse than none:

   KINDS: the words for each of the 25 kinds of business the free lists cover. A word is here only when the engine that
   makes the lists gives it the same filings as the kind's own name, in every American city we list and in a dozen abroad
   (scripts/where-test.ts asks it). "pizza place" is a restaurant; "bar" isn't: it pours, and a license comes with that.

   NAMED: businesses we can plan (the app does) but have no list ready for: they are named on the page and never counted.
   Until 2026-12-26 "liquor store in Queens" and "tattoo shop in Austin" were given a plain shop's count. */

/** Places nothing is offered in (docs/growth/MARKETS.md: sanctions are a veto). */
export const OUT = new Set(["RU", "BY", "IR", "KP", "SY"]);

/** A list of words. One with a star is not enough for the app when it stands alone ("karaoke in Raleigh"): what is handed
 *  on to it says the business's own name in its place ("Karaoke bar in Raleigh, NC"). */
export const WEAK = new Set<string>();
const w = (s: string) => s.split(",").map(x => x.trim()).filter(Boolean).map(x => (x.endsWith("*") ? (WEAK.add(x.slice(0, -1)), x.slice(0, -1)) : x));
export const KINDS: Record<string, string[]> = {
  "milk-tea-shop": w("bobba*,milk tee*,mik tea*,milk tea,milktea,bubble tea,bubbletea*,boba,pearl tea*,fruit tea*,tea shop,tea house,teahouse,tea bar,tea place*,tea room,tea cafe,tea*,奶茶,茶饮,茶馆,茶舍,茶店,茶室,茶铺,果茶,柠檬茶,珍珠奶茶,お茶屋,タピオカ,ミルクティー,버블티,밀크티"),
  "coffee-shop": w("caffe*,caffe bar*,cofee*,coffee shop,coffee,coffeeshop,cafe,cafes,espresso,espresso bar,coffee bar,coffeehouse,coffee house,咖啡,カフェ,コーヒー,喫茶店,카페,커피"),
  restaurant: w(`piza*,pizzas*,restaurant,restaurants,restaurante,ristorante,cafeteria,resto*,diner,eatery,bistro,brasserie,trattoria,noodle,noodles,noodle shop,noodle house,noodle bar,ramen,udon,sushi,sushi bar,omakase,pho,banh mi,pizza,pizzeria,burger*,burgers,hamburger,taco,tacos,
    taqueria,burrito,barbecue,barbeque,bbq,kbbq,grill,steakhouse,steak house,seafood restaurant,dim sum,dumpling,dumplings,wonton,bao,fried chicken,chicken*,chicken wings,wings*,sandwich,sandwiches,sub shop,salad,salad bar,poke,curry*,curry house,kebab,shawarma,gyro,falafel,buffet,
    malatang,mala tang,skewers*,rice noodle,rice noodles,breakfast place,breakfast*,brunch,brunch spot,chophouse,cantina,crab shack,food place*,fast food*,qsr*,餐厅,餐馆,饭店,饭馆,餐饮,面馆,菜馆,川菜,粤菜,湘菜,东北菜,湖南菜,四川菜,中餐,西餐,日料,日本料理,韩餐,韩国料理,烧烤,烤肉,烤鸭,烤鱼,麻辣烫,麻辣香锅,冒菜,拉面,牛肉面,
    寿司,披萨,比萨,汉堡,炸鸡,饺子,小笼包,包子,馄饨,米线,米粉,螺蛳粉,酸菜鱼,小龙虾,早茶,早餐,早点,早餐店,茶楼,茶餐厅,小吃,小吃店,快餐,酒楼,海鲜餐厅,自助餐,盖饭,煎饼,小面,热干面,刀削面,担担面,牛肉粉,煎饼果子,肉夹馍,生煎,锅贴,豆浆,油条,卤肉饭,黄焖鸡,烤串,炸串,麻辣拌,铁板烧,猪脚饭,煲仔饭,粥店,肠粉,凉皮,酸辣粉,桂林米粉,越南粉,泰餐,泰国菜,越南菜,印度菜,新疆菜,云南菜,清真餐厅,素食餐厅,早点,夜宵,レストラン,ラーメン,食堂,焼肉,定食屋,식당,레스토랑,음식점,치킨,치킨집,분식,고깃집,국밥`),
  "hot-pot-restaurant": w("hot pott*,hotpott*,hot pot,hotpot,hot pot restaurant,shabu shabu,shabu,steamboat*,火锅,涮锅,涮肉,串串,串串香,しゃぶしゃぶ,훠궈,샤브샤브"),
  "food-truck": w("food truck,food trucks,taco truck,coffee truck,ice cream truck,boba truck,food trailer*,餐车,美食车,キッチンカー,푸드트럭"),
  bakery: w("bakery,bakeries,bakeshop,bake shop,patisserie,boulangerie,pastry shop,pastry,pastries,bread shop,bread*,cake shop,cakes,cake,cupcake,cupcakes,donut,donuts,donut shop,doughnut,doughnuts,bagel,bagels,bagel shop,croissant,panaderia,面包,面包店,烘焙,蛋糕,蛋糕店,糕点,点心店,西饼,ベーカリー,パン屋,ケーキ屋,빵집,베이커리"),
  "dessert-shop": w("desert shop*,desert bar*,desert cafe*,dessert,desserts,dessert bar,ice cream,ice cream shop,ice cream parlor,gelato,gelateria,frozen yogurt,froyo,shaved ice,soft serve,creamery,heladeria,甜品,甜点,冰淇淋,冰激凌,雪糕,糖水,刨冰,冰粉,アイスクリーム,디저트,아이스크림"),
  "grocery-store": w("grocery,groceries,grocery store,grocer*,supermarket,super market,hypermarket,asian market,chinese market,korean market,japanese market,international market,food market,produce market,supermercado,超市,杂货,杂货店,生鲜店,生鲜超市,スーパー,슈퍼마켓,마트"),
  "retail-store": w(`retail,retail store,retail shop,boutique,clothing store,clothing shop,clothes store,clothes shop,clothing*,apparel store,fashion store,fashion boutique,fashion*,dress shop,streetwear store,shoe store,shoe shop,sneaker store,sneaker shop,gift shop,gift store,souvenir shop,stationery store,home goods store,
    flagship store,flagship*,concept store,零售,服装店,衣服店,女装店,男装店,鞋店,礼品店,文具店,精品店,旗舰店,百货,专卖店,洋服店,옷가게,편집샵`),
  "cosmetics-store": w("cosmetics store,cosmetics shop,cosmetic store,beauty store,makeup store,make up store,skincare store,skin care store,k beauty store,美妆店,化妆品店,彩妆店,护肤品店,화장품 가게,コスメショップ"),
  "toy-store": w("toy store,toy shop,toys*,toy*,designer toys*,designer toy store,blind box*,blind boxes*,玩具,玩具店,潮玩,潮玩店,盲盒,手办店,おもちゃ屋,장난감"),
  "importer-ecommerce": w("importer,importers,import company,import business,import export,import and export,import,importing,进口商,进口公司,进口贸易,进口,进出口公司,进出口,跨境电商,跨境"),
  "warehouse-3pl": w("importing warehouse,import warehouse,进口仓库"),
  "tech-office": w("tech office,tech company,tech startup,software*,software company,startup*,start up*,saas*,office,it company,ai company,ai startup,ai lab,ai labs,ai research lab,app company,headquarters*,hq*,us office,sales office,representative office,科技公司,科技,软件公司,软件,办公室,初创公司,创业公司,总部,オフィス,사무실"),
  "game-studio": w("game studio,game company,video game*,video game studio,gaming studio,gaming company,game developer*,游戏公司,游戏工作室,游戏,ゲーム会社,게임"),
  "consumer-products-brand": w("consumer products importer,consumer goods importer,消费品进口商,消费品进口"),
  "cosmetics-brand": w("cosmetics importer,cosmetic importer,skincare importer,skin care importer,beauty importer,化妆品进口商,化妆品进口,护肤品进口"),
  "nail-salon": w("nail salon,nail shop*,nail bar,nail studio,nail spa,nail*,nails*,manicure,美甲,美甲店,ネイルサロン,네일샵,네일"),
  "hair-salon": w("hair salon,hair studio,hair*,hairdresser,hairstylist,beauty salon,blowout bar*,blow dry bar,美发,美发店,发廊,美容院,ヘアサロン,美容室,미용실"),
  "medical-device-importer": w("medical device importer,medical equipment importer,医疗器械进口商,医疗器械进口"),
  "auto-repair-shop": w("auto repair,auto repair shop,car repair,car repair shop,auto mechanic,mechanic,mechanic shop,auto shop*,auto service*,汽修,修车,修车行,汽车维修,汽车修理"),
  "light-manufacturing": w("light manufacturing,manufacturing,manufacturing facility,manufacturing plant,factory,production facility,assembly plant,工厂,制造厂,生产基地,工場,공장"),
  "furniture-showroom": w("furniture showroom,家具展厅"),
  "furniture-importer": w("furniture importer,furniture import,家具进口,家具进口商"),
  "furniture-maker": w("furniture factory,furniture maker*,furniture manufacturer*,家具厂,家具工厂,家具制造"),
};

/** [English, Chinese, its words], and what the app is told where it knows it by another name. The first two stand in the
 *  sentence on the page: "See every license a bar needs there." */
export const NAMED: [string, string, string[], string?, string?][] = [
  ["place that serves alcohol", "售酒场所", w("liquor license,liquor licence,alcohol license*,alcohol permit*,beer license*,beer and wine license*,wine license*,酒牌,酒类执照"), "Bar"],
  ["pet food business", "宠物食品店", w("dog bakery,pet bakery,cat bakery,pet food*,dog food*,cat food*,pet food brand,dog treat*,dog treats*,pet treats*,宠物食品,狗粮,猫粮")],
  ["battery plant", "电池工厂", w("battery factory,battery plant*,battery company,battery manufacturer,battery gigafactory*,gigafactory*,battery*,batteries*,电池厂,电池工厂,电池,动力电池"), "Battery factory"],
  ["online store", "网店", w("ecommerce,e commerce*,ecommerce business,online store,online shop,online seller,online business,online brand,amazon seller,amazon store,amazon fba,amazon business,amazon shop,tiktok shop,tiktok seller*,shopify store,etsy shop,temu seller*,shein seller*,walmart seller*,ebay seller*,dropshipping,dropshipping business,cross border*,电商,网店,独立站,亚马逊卖家,亚马逊店铺,亚马逊,淘宝,직구,通販")],
  ["trading company", "贸易公司", w("trading company,trading business,exporter*,export company,export business,贸易公司,外贸公司,外贸,贸易,出口")],
  ["warehouse", "仓库", w("warehouse,warehouses,warehousing*,3pl,3pl warehouse,fulfillment,fulfilment,fulfillment center,fulfilment center,fulfillment warehouse,distribution center,distribution centre,distribution warehouse,仓库,仓储,海外仓,云仓,倉庫,창고")],
  ["consumer products brand", "消费品品牌", w("consumer products*,consumer product*,consumer brand,consumer products brand,consumer goods*,consumer goods brand,cpg*,cpg brand,household products*,消费品品牌,消费品牌,消费品,日用品")],
  ["cosmetics brand", "化妆品品牌", w("cosmetics brand,cosmetic brand,cosmetics*,cosmetic*,cosmetics company,skincare brand,skin care brand,skincare*,skin care*,skincare company,beauty brand,beauty products,makeup brand,makeup*,perfume*,nail polish*,nail polish brand*,hair care*,hair care brand*,hair dye*,hair products*,perfume brand,fragrance*,fragrance brand,k beauty,k beauty brand,美妆品牌,护肤品牌,化妆品品牌,护肤品,护肤,化妆品,美妆,彩妆,香水,化粧品,화장품")],
  ["medical device company", "医疗器械公司", w("medical device,medical devices,medical device company,medical equipment,medical supply,medical supplies,medical supply store,医疗器械公司,医疗器械,医疗设备,의료기기")],
  ["showroom", "展厅", w("showroom,car showroom,展厅,展示厅,ショールーム,쇼룸")],
  ["tea store", "茶叶店", w("tea store,loose leaf tea*,loose leaf tea store,tea leaves*,茶叶店,茶叶,茶庄,茶行")],
  ["bar", "酒吧", w("bar,bars,pub,tavern,cocktail bar,cocktail lounge,lounge,wine bar,sports bar,beer bar,beer garden,brewpub,taproom,gastropub,speakeasy,whiskey bar,rooftop bar,tiki bar,酒吧,清吧,小酒馆,バー,술집,와인바")],
  ["izakaya", "居酒屋", w("izakaya,sake bar,居酒屋,이자카야")],
  ["restaurant that serves alcohol", "供应酒水的餐厅", w("restaurant with alcohol,restaurant with bar,restaurant and bar,restaurant with a bar,restaurant with beer,restaurant with wine,restaurant with liquor,restaurant bar,bar and grill,bar and restaurant,beer and wine*,full liquor,tapas bar,oyster bar,可以卖酒的餐厅,卖酒的餐厅")],
  ["nightclub", "夜店", w("nightclub,night club,club*,dance club,夜店,夜总会,클럽")],
  ["karaoke bar", "KTV", w("karaoke*,karaoke bar,ktv,卡拉ok,カラオケ,노래방")],
  ["liquor store", "酒类商店", w("liquor store,liquor,wine shop,wine store,bottle shop,beer store,baijiu*,烟酒店,葡萄酒店,白酒,卖酒,酒类")],
  ["brewery", "酿酒厂", w("brewery,microbrewery,cidery,meadery,啤酒厂,酿酒厂,酒厂,精酿")],
  ["hookah lounge", "水烟馆", w("hookah lounge,hookah bar,hookah,shisha lounge,shisha,水烟")],
  ["smoke shop", "烟具店", w("smoke shop,vape shop,vape store,vape,vapes,tobacco shop,tobacco store,cigar shop,cigar lounge,cigar,e cigarette,烟店,电子烟,雪茄")],
  ["cannabis store", "大麻商店", w("cannabis dispensary,dispensary,cannabis*,marijuana*,weed shop,weed store,cbd store,cbd shop,cbd*,大麻")],
  ["convenience store", "便利店", w("convenience store,corner store,bodega,mini mart,minimart,mini market,便利店,コンビニ,편의점")],
  ["gas station", "加油站", w("gas station,petrol station,truck stop,加油站,주유소")],
  ["juice bar", "果汁店", w("juice bar,juice shop,juice*,smoothie*,smoothies*,smoothie shop,smoothie bar,acai,acai bowl,acai bowls,果汁,鲜榨果汁")],
  ["deli", "熟食店", w("deli,delicatessen*,熟食店,卤味,熟食")],
  ["butcher shop", "肉铺", w("butcher,butcher shop,meat market,meat shop,肉店,肉铺")],
  ["seafood market", "海鲜市场", w("fish market,seafood market,fishmonger,海鲜市场,鱼店"), undefined, "海鲜店"],
  ["catering company", "餐饮外烩公司", w("catering,catering company,catering business,caterer,private chef,meal prep,meal delivery,meal kit,外烩,团餐,宴会餐饮,便当")],
  ["ghost kitchen", "云厨房", w("ghost kitchen,cloud kitchen,virtual kitchen,dark kitchen,delivery kitchen,commissary kitchen,commercial kitchen,central kitchen,云厨房,外卖店,中央厨房,共享厨房"), undefined, "外卖厨房"],
  ["food stall", "小吃摊", w("food stall*,food booth*,food cart,food stand,market stall,market booth,farmers market booth,farmers market stall,farmers market,street food*,night market stall,night market,hot dog stand,hot dog cart,lemonade stand,小吃摊,摆摊,地摊,夜市摊位,路边摊"), "Food stand"],
  ["food court stall", "美食广场档口", w("food court*,food hall,美食广场,档口"), "Food court restaurant", "美食广场餐厅"],
  ["kiosk", "售货亭", w("kiosk,kiosks,mall kiosk,mall cart,售货亭,花车"), undefined, "零售亭"],
  ["pop-up shop", "快闪店", w("pop up*,popup*,pop up shop,pop up store,popup shop,popup store,pop up restaurant,temporary store,快闪店,快闪")],
  ["vending machine business", "自动售货机业务", w("vending machine,vending machines,vending*,自动售货机,贩卖机"), undefined, "自动售货机公司"],
  ["food factory", "食品厂", w("food factory,food manufacturer,food manufacturing,food processing*,food plant*,food production*,noodle factory,beverage factory,食品厂,食品加工,食品工厂,饮料厂")],
  ["food brand", "食品品牌", w("food brand,snack brand,snack company,snacks*,snack*,sauce brand,hot sauce*,beverage brand,drink brand,beverage company,food company,packaged food,tea brand,coffee brand,coffee beans,食品品牌,零食,零食店,饮料品牌,饮料,茶叶品牌,调味品,食品公司,食品")],
  ["supplement brand", "保健品品牌", w("supplement*,supplements*,vitamin*,vitamins*,supplement brand,nutrition store,health supplements*,保健品,营养品,补充剂")],
  ["farm", "农场", w("farm,vineyard,greenhouse*,vertical farm,农场,果园")],
  ["pharmacy", "药店", w("pharmacy,drugstore,drug store,chemist*,compounding pharmacy,药店,药房,薬局,약국")],
  ["dental clinic", "牙科诊所", w("dental clinic,dental office,dentist,dental practice,dental*,orthodontist*,orthodontics*,牙科,牙医,牙科诊所,歯科,치과")],
  ["acupuncture clinic", "针灸诊所", w("acupuncture*,acupuncture clinic,acupuncturist,chinese medicine*,tcm clinic,tcm*,herbal medicine*,chinese herbs*,针灸,中医,中医诊所,中药,中药店")],
  ["medical spa", "医美诊所", w("medical spa,med spa,medspa,botox*,laser clinic,laser hair removal,aesthetic clinic,aesthetics clinic,cosmetic surgery*,plastic surgery*,医美,医疗美容,整形")],
  ["clinic", "诊所", w("clinic,medical clinic,medical office,medical practice,doctors office,doctor office,urgent care,physical therapy*,physical therapy clinic,chiropractor,chiropractic*,optometrist*,optometry*,surgery center,therapy practice,counseling*,诊所,门诊,理疗,康复,クリニック")],
  ["medical lab", "医学实验室", w("lab*,laboratory*,medical lab,diagnostic lab,实验室")],
  ["home care agency", "居家护理机构", w("home care,home care agency,home health,home health agency,senior care,elder care,居家护理,老人护理")],
  ["massage studio", "按摩店", w("massage,massage parlor,massage studio,massage spa,massage shop,foot massage,foot spa,reflexology,按摩,按摩店,推拿,足疗,足浴,洗脚,采耳,マッサージ,마사지")],
  ["facial studio", "美容护肤店", w("facial*,facial spa,facial studio,facials*,skin studio,esthetician,esthetics*,waxing*,waxing salon,brow bar,brow studio,lash studio,lash bar,lash*,lashes*,eyelash*,eyelash salon,eyebrow*,eyebrows*,threading*,tanning*,tanning salon,美容,美容店,美睫,皮肤管理,纹眉,エステ,피부관리,lash extension*,lash extensions*,eyelash extensions*,brows*")],
  ["barbershop", "理发店", w("barbershop,barber shop,barber,barbers,理发店,理发,이발소")],
  ["tattoo shop", "纹身店", w("tattoo,tattoo shop,tattoo studio,tattoo parlor,piercing*,piercing studio,piercing shop,纹身,纹身店,刺青,穿孔,タトゥー,타투")],
  ["pet store", "宠物店", w("pet store,pet shop,pet supply store,pet supplies*,aquarium store,fish store,宠物店,宠物用品店,ペットショップ")],
  ["pet grooming salon", "宠物美容店", w("pet grooming,dog grooming,dog groomer,pet groomer,grooming salon,宠物美容")],
  ["veterinary clinic", "宠物医院", w("vet clinic,veterinary clinic,veterinary,veterinarian,animal hospital,vet*,宠物医院,动物医院,兽医")],
  ["cat cafe", "猫咖", w("cat cafe,dog cafe,animal cafe,猫咖"), undefined, "宠物咖啡店"],
  ["daycare", "托儿所", w("daycare,day care,daycare center,childcare,child care,after school program,after school,托儿所,日托,托班,课后班,保育園,어린이집")],
  ["tutoring center", "补习中心", w("tutoring,tutoring center,tutor*,learning center,test prep,test prep center,coding school,training center,education center,education company,补习,补习班,辅导班,培训,培训机构,培训中心,教育机构,学習塾,학원")],
  ["school", "学校", w("school,private school,charter school,trade school,beauty school,nursing school,college*,university*,academy,学校,私立学校")],
  ["gym", "健身房", w("gym,gyms,fitness,fitness center,fitness studio,crossfit*,health club,boxing gym,climbing gym,personal training,personal training studio,健身房,健身,ジム,헬스장")],
  ["fitness studio", "健身工作室", w("yoga*,yoga studio,pilates*,pilates studio,barre*,spin studio,瑜伽,瑜伽馆,普拉提,ヨガ,요가,필라테스")],
  ["hotel", "酒店", w("hotel,hotels,motel,boutique hotel,inn,hostel,resort*,bed and breakfast,b and b*,guesthouse,guest house,capsule hotel,酒店,宾馆,旅馆,旅店,民宿酒店,ホテル,旅館,호텔")],
  ["short-term rental", "短租房", w("airbnb,short term rental,short term rentals,vacation rental,vacation rentals,vrbo*,民宿,短租,爱彼迎"), undefined, "民宿"],
  ["event venue", "活动场地", w("event venue*,event space*,wedding venue*,banquet hall*,venue*,party venue*,concert venue*,婚礼场地,活动场地,宴会厅"), "Event center", "活动场所"],
  ["escape room", "密室逃脱", w("escape room,escape rooms,密室逃脱,密室,剧本杀,剧本杀店"), undefined, "密室"],
  ["arcade", "电玩城", w("arcade,arcade bar,claw machine*,claw machines*,claw machine arcade,电玩城,抓娃娃,娃娃机,抓娃娃机店,ゲームセンター,오락실"), undefined, "游戏厅"],
  ["art gallery", "画廊", w("art gallery,gallery,art studio,pottery studio,ceramics studio,画廊,美术馆,陶艺,艺术工作室")],
  ["photo studio", "摄影工作室", w("photo studio,photography studio,photography,photo booth*,photographer*,摄影,摄影工作室,影楼,照相馆,写真馆,사진관")],
  ["bookstore", "书店", w("bookstore,book store,bookshop,book shop,comic book store,comic store,书店,本屋,서점")],
  ["flower shop", "花店", w("florist,flower shop,flowers*,flower*,flower studio,花店,鲜花,花屋,꽃집")],
  ["jewelry store", "珠宝店", w("jewelry store,jewelry shop,jewelry*,jeweler*,jewellery*,珠宝,珠宝店,首饰店,金店,アクセサリー,주얼리")],
  ["electronics store", "电子产品店", w("electronics store,electronics*,phone store,phone shop,cell phone store,mobile phone shop,computer store,camera store,appliance store,appliances*,smart home*,手机店,电子产品,电脑店,家电,家电店")],
  ["optical store", "眼镜店", w("optical store,optical shop,optical,optician,eyewear*,eyewear store,eyeglasses*,glasses store,glasses shop,sunglasses*,眼镜店,眼镜,メガネ,안경점")],
  ["mattress store", "床垫店", w("mattress store,mattress,mattresses,bedding,bedding store,床垫,床上用品")],
  ["furniture store", "家具店", w("furniture store,furniture,furniture shop,home decor*,home decor store,家具店,家具,家居店,家具屋,가구점")],
  ["secondhand store", "二手店", w("thrift store,thrift shop,secondhand store,second hand store,vintage store,vintage shop,vintage clothing*,consignment*,consignment store,antique store,antique shop,antiques*,二手店,古着店,二手,古董店")],
  ["dry cleaner", "干洗店", w("dry cleaner,dry cleaners,dry cleaning,干洗店,干洗")],
  ["laundromat", "自助洗衣店", w("laundromat,laundry,laundry service,coin laundry,洗衣店,自助洗衣,コインランドリー,빨래방")],
  ["car wash", "洗车店", w("car wash,car detailing,auto detailing,detailing*,detailing shop,洗车,洗车店,汽车美容")],
  ["auto body shop", "钣金喷漆店", w("auto body,auto body shop,body shop,collision center,collision repair,car paint*,car wrap*,钣金,喷漆")],
  ["tire shop", "轮胎店", w("tire shop,tires*,tire store,轮胎店")],
  ["car dealership", "汽车经销商", w("car dealership,car dealer,auto dealer,auto dealership,used car*,used cars,used car dealer,used car lot,ev dealer,boat dealer,rv dealer,dealership,车行,汽车销售,二手车,4s店"), undefined, "车行"],
  ["car rental company", "租车公司", w("car rental,rent a car*,car rental company,truck rental,scooter rental,bike rental,租车,租车公司")],
  ["auto parts store", "汽配店", w("auto parts*,auto parts store,car parts*,car accessories*,汽配,汽配店,汽车配件")],
  ["bike shop", "自行车店", w("bike shop,bicycle shop,bicycle store,e bike shop,e bike store,ebike*,ebikes*,scooter store,自行车店,电动车,电动自行车")],
  ["EV charging company", "充电桩公司", w("ev charging*,ev charging station,ev charging stations,ev charger*,ev chargers*,charging station,charging stations,充电桩,充电站")],
  ["trucking company", "卡车运输公司", w("trucking,trucking company,trucking business,freight*,freight company,freight broker,freight brokerage,transport company,transportation company,卡车公司,卡车,货运,运输公司")],
  ["freight forwarder", "货运代理", w("freight forwarder*,freight forwarding*,customs broker,customs brokerage,nvocc*,货代,货运代理,报关行,清关"), "Freight forwarding company"],
  ["construction company", "建筑公司", w("construction*,construction company,builder*,home builder,remodeling*,remodeling company,renovation*,home improvement*,建筑公司,建筑,装修,装修公司,工程公司")],
  ["solar company", "太阳能公司", w("solar*,solar company,solar installer,solar panel*,solar panels*,energy storage,太阳能,光伏,储能")],
  ["cleaning company", "清洁公司", w("cleaning*,cleaning company,cleaning service,cleaning business,cleaning services,janitorial,house cleaning,maid service,保洁,保洁公司,清洁公司,家政,家政公司")],
  ["security company", "安保公司", w("security company,security guard,security guard company,security*,安保公司,保安公司")],
  ["real estate agency", "房地产公司", w("real estate*,real estate agency,real estate office,real estate company,realtor,real estate brokerage,property management,property management company,property developer*,real estate developer*,地产公司,房地产,地产中介,物业管理")],
  ["law firm", "律师事务所", w("law firm,law office,lawyer*,attorney*,law practice,immigration law firm,律师事务所,律所,律师")],
  ["accounting firm", "会计师事务所", w("accounting firm,accounting*,accountant*,cpa*,cpa firm,bookkeeping,bookkeeper,tax preparer,tax preparation,tax service,会计师事务所,会计,报税,记账公司")],
  ["insurance agency", "保险代理", w("insurance*,insurance agency,insurance broker,保险,保险公司,保险代理")],
  ["money services business", "汇款公司", w("money transfer,remittance,check cashing,currency exchange,crypto*,crypto exchange*,fintech*,payment company,payments company,汇款,换汇,支付公司,金融科技")],
  ["travel agency", "旅行社", w("travel agency,tour operator,tour company,tours*,travel company,旅行社,旅游公司")],
  ["staffing agency", "人力资源公司", w("staffing agency,staffing*,employment agency,recruiting agency,recruitment agency,nanny agency,劳务公司,人力资源,猎头,中介公司")],
  ["agency", "代理公司", w("agency")],
  ["print shop", "印刷店", w("print shop,printing*,printing company,copy shop,印刷,印刷厂,打印店")],
  ["clothing brand", "服装品牌", w("clothing brand,apparel brand,fashion brand,streetwear brand,shoe brand,sneaker brand,clothing line*,clothing company,apparel company,apparel*,textile*,服装品牌,服装公司,鞋类品牌,服装,衣服")],
  ["wholesale business", "批发公司", w("wholesale*,wholesaler*,wholesale business,distributor*,distribution*,distribution company,批发,批发商,经销商,分销")],
  ["hardware store", "五金店", w("hardware store,hardware shop,building materials*,lumber yard*,building supply*,五金店,五金,建材")],
  ["dollar store", "平价杂货店", w("dollar store,discount store,variety store,两元店,一元店,十元店")],
  ["gun shop", "枪店", w("gun shop,gun store,firearms,shooting range,ammo*,枪店,靶场")],
  ["recycling business", "回收公司", w("recycling*,recycling center,scrap metal*,scrap yard,junk removal,waste management,废品回收,回收")],
  ["self-storage facility", "自助仓储", w("self storage,storage facility,storage units*,迷你仓"), undefined, "自助仓储公司"],
  ["data center", "数据中心", w("data center,data centre,colocation*,数据中心,机房")],
  ["semiconductor plant", "半导体工厂", w("semiconductor*,semiconductor plant*,semiconductor fab*,chip factory,chip fab*,半导体,芯片,芯片工厂"), "Semiconductor factory"],
  ["nonprofit", "非营利组织", w("nonprofit,non profit*,charity*,foundation*,church*,temple*,mosque*,synagogue*,非营利组织,非营利,公益组织,慈善机构,教会,寺庙"), undefined, "非营利机构"],
  ["internet cafe", "网吧", w("internet cafe,gaming cafe,lan center,esports*,esports lounge*,esports arena*,网吧,网咖,电竞馆,电竞")],
  ["board game cafe", "桌游店", w("board game cafe,桌游店,桌游吧")],
  ["book cafe", "书咖", w("book cafe,书咖"), undefined, "咖啡书店"],
  ["cold storage warehouse", "冷库", w("cold storage,cold storage warehouse,refrigerated warehouse,冷库,冷链"), undefined, "冷链仓库"],
  ["recording studio", "录音棚", w("recording studio,music studio,podcast studio,录音棚"), undefined, "录音工作室"],
  ["film studio", "影视公司", w("film studio,content studio,video production*,film production*,production company*,影视公司,影视制作,影视")],
  ["coworking space", "共享办公空间", w("coworking*,coworking space*,co working space*,共享办公,联合办公"), "Coworking office", "共享办公室"],
  ["parking lot", "停车场", w("parking lot,parking garage,parking*,停车场")],
  ["tile and flooring store", "瓷砖地板店", w("flooring store,tile store,rug store,carpet store,flooring*,瓷砖,瓷砖店,地板,地板店")],
  ["lighting store", "灯具店", w("lighting store,灯具店,灯具,灯饰")],
  ["driving school", "驾校", w("driving school,驾校")],
  ["music school", "音乐学校", w("music school,music lessons*,piano lessons*,piano school,guitar lessons*,音乐学校")],
  ["art school", "画室", w("art school,art classes*,art class*,画室,美术培训")],
  ["cooking school", "烹饪学校", w("cooking school,cooking class*,baking class*,coffee class*,sushi class*")],
  ["swim school", "游泳学校", w("swim school,swimming*,swimming pool*,游泳馆")],
  ["language school", "语言学校", w("language school,语言学校")],
  ["dance studio", "舞蹈工作室", w("dance studio,dance school,dance*,ballet*,ballet school,舞蹈室,舞蹈学校,舞蹈")],
  ["martial arts school", "武馆", w("martial arts*,martial arts studio,martial arts school,karate*,karate school,taekwondo*,jiu jitsu*,bjj*,kung fu*,tai chi*,武馆,跆拳道")],
  ["bowling alley", "保龄球馆", w("bowling alley,bowling*,保龄球")],
  ["pool hall", "台球厅", w("billiards*,billiard hall*,pool hall*,台球厅,台球,桌球"), "Billiards lounge"],
  ["mahjong parlor", "棋牌室", w("mahjong*,mahjong parlor*,棋牌室,麻将馆"), "Mahjong lounge"],
  ["indoor playground", "室内儿童乐园", w("indoor playground*,playground*,play cafe,kids play*,trampoline park,trampoline*,儿童乐园,室内游乐场"), "Indoor playground business"],
  ["amusement venue", "娱乐场所", w("amusement park,theme park,mini golf,laser tag*,vr arcade,go kart*,golf simulator*,游乐园"), "Amusement park"],
  ["movie theater", "电影院", w("cinema*,movie theater*,movie theatre*,电影院,影院"), "Movie theater business"],
  ["theater", "剧院", w("theater*,theatre*,剧院,剧场"), "Theater business"],
  ["pet boarding business", "宠物寄养店", w("dog daycare,doggy daycare,dog boarding,pet boarding,pet hotel,dog walking,宠物寄养")],
  ["nursing home", "养老院", w("nursing home,assisted living,senior living*,adult day care,养老院,养老")],
  ["biotech company", "生物科技公司", w("biotech*,biotech lab,biotech company,生物科技,生物科技公司")],
  ["garment factory", "服装厂", w("garment factory,clothing factory,clothing manufacturer*,服装厂")],
  ["hospital", "医院", w("hospital*,medical center,医院,병원"), "Hospital business"],
  ["contractor", "承包商", w("contractor*,general contractor,plumbing,plumber,plumbing company,electrician,electrical contractor,hvac,hvac company,roofing,roofer,roofing company,landscaping,landscaper*,landscaping company,painting company,painter*,handyman,flooring company,cabinet shop,countertop*,windows and doors*,pool company,承包商,水电工,空调安装,屋顶"), "General contractor", "建筑承包公司"],
  ["logistics company", "物流公司", w("logistics*,logistics company,物流公司,物流")],
  ["delivery company", "快递公司", w("delivery company,delivery service,courier*,courier service,快递,配送,배송")],
  ["moving company", "搬家公司", w("moving company,movers,搬家公司,搬家")],
  ["taxi company", "出租车公司", w("taxi*,taxi company,limo*,limo service,shuttle*,网约车")],
  ["bank", "银行", w("bank*,credit union*,银行"), "Bank branch"],
  ["lender", "贷款公司", w("lender*,payday loans,mortgage*,mortgage broker,mortgage company,贷款公司,贷款"), "Lending company"],
  ["auto service shop", "汽车保养店", w("oil change*,smog check*,smog shop,transmission shop,muffler shop,换油,汽车保养")],
  ["hobby shop", "模型店", w("hobby shop,card shop,trading card store,craft store,fabric store,模型店,卡牌店")],
  ["sporting goods store", "体育用品店", w("sporting goods*,sporting goods store,surf shop,ski shop,golf shop,skate shop,体育用品,运动用品")],
  ["party supply store", "派对用品店", w("party store,party supply*,party supplies*")],
  ["music store", "琴行", w("music store,instrument store,guitar shop,piano store,musical instruments*,琴行,乐器店,乐器")],
  ["fireworks store", "烟花店", w("fireworks*,firework store,fireworks store,烟花")],
  ["sign shop", "招牌制作店", w("sign shop,sign company,广告制作")],
  ["shipping store", "代收寄件店", w("shipping store,mailbox store,packing store")],
  ["consulting firm", "咨询公司", w("consulting*,consulting firm,consulting company,consultancy*,咨询公司,咨询")],
  ["marketing agency", "营销公司", w("marketing agency,advertising agency,creative agency,pr agency,digital agency,marketing*,advertising*,广告公司,营销公司,广告,营销")],
  ["design studio", "设计公司", w("design agency,design studio,interior design,interior design studio,architecture firm,engineering firm,web design*,graphic design*,设计公司,室内设计,设计工作室,建筑事务所,设计")],
  ["watch store", "手表店", w("watch store,watch shop,手表店,钟表店")],
  ["pawn shop", "典当行", w("pawn shop,pawnshop,gold buyer,典当行")],
  ["plant shop", "植物店", w("plant shop,plant store,plant nursery,garden center,植物店,绿植")],
  ["repair shop", "维修店", w("phone repair,phone repair shop,cell phone repair,computer repair,手机维修,电脑维修")],
  ["alcohol importer", "酒类进口商", w("wine importer,liquor importer,alcohol importer,beer importer,wine import*,红酒进口,进口红酒,酒类进口")],
  ["winery", "葡萄酒庄", w("winery,酒庄")],
  ["distillery", "蒸馏酒厂", w("distillery")],
  ["food importer", "食品进口商", w("food importer,food import,beverage importer,food distributor,food wholesaler,tea importer,coffee importer,食品进口,进口食品,茶叶进口")],
  ["coffee roastery", "咖啡烘焙厂", w("coffee roaster,coffee roasters,coffee roastery,coffee roasting*,咖啡烘焙,咖啡烘焙厂")],
  ["tailor shop", "裁缝店", w("alterations,tailor,tailor shop,裁缝店")],
  ["spa", "水疗馆", w("spa,day spa,head spa,spa馆,头疗,스파")],
  ["bathhouse", "汗蒸馆", w("sauna*,bathhouse*,汗蒸,汤泉,浴场"), "Bathhouse spa"],
  ["preschool", "幼儿园", w("preschool,pre school,kindergarten,montessori*,montessori school,nursery school,幼儿园,早教")],
  ["talent agency", "经纪公司", w("modeling agency,talent agency,mcn*,经纪公司")],
  ["pest control company", "除虫公司", w("pest control,除虫")],
  ["motorcycle dealership", "摩托车行", w("motorcycle dealer,motorcycle shop,motorcycles*,摩托车行,摩托车")],
  ["toy factory", "玩具厂", w("toy factory,toy manufacturer*,玩具厂")],
  ["tea factory", "茶厂", w("tea factory,茶厂")],
  ["cosmetics factory", "化妆品厂", w("cosmetics factory,cosmetics manufacturer*,化妆品厂")],
  ["ice cream factory", "冰淇淋厂", w("ice cream factory,冰淇淋厂")],
  ["bakery factory", "烘焙食品厂", w("bread factory,cake factory,pastry factory,cookie factory,面包厂,蛋糕厂,糕点厂,烘焙工厂")],
  ["dumpling factory", "饺子厂", w("dumpling factory,frozen dumplings*,frozen dumpling*,饺子厂,速冻饺子")],
  ["restaurant supply store", "餐厅用品店", w("restaurant supply,restaurant supply store,restaurant equipment*,restaurant equipment store,kitchen supply,kitchen equipment*,厨具店,餐厅用品")],
  ["franchise", "加盟店", w("franchise,franchises,milk tea franchise,bubble tea franchise,tea shop franchise,ice cream franchise,hot pot franchise,fried chicken franchise,加盟,加盟店,连锁店,连锁,奶茶加盟,火锅加盟,麻辣烫加盟,餐饮加盟")],
];

/** Words that describe a shop without saying what it sells. */
export const PLAIN = new Set((`a an the my our your his her their this that these those i im ive id we were weve you he she it they me us some any every all both each other another one two three four five six seven eight nine ten first second third fourth fifth next last
new newest small smaller tiny little big bigger large huge medium mini micro local modern contemporary classic traditional authentic original organic natural healthy health vegan vegetarian halal kosher gluten free fresh fast quick casual fine dining upscale luxury high end premium cheap affordable budget family owned run
independent private public public indoor outdoor drive thru through takeout take out takeaway delivery only dine in sit down counter service self 24 hour hours open late all day brick mortar physical online offline digital global international national regional american domestic foreign overseas chinese
opening opened opens launch launching start starting started starts begin beginning set setting up expand expanding expansion grow growing build building create creating run running own owning operate operating buy buying acquire take takeover lease leasing rent renting move moving relocate relocating bring bringing find finding get getting
want wants wanted wanna need needs needed looking look plan planning plans planned hope hoping hopes would like love going gonna trying try think thinking thinks consider considering interested help can could should will do does did done make making be is are am was were been being have has had having may might must let lets please thanks thank hi hello hey
how what which when where who why whose much many cost costs price license licenses licence licences licensing permit permits permitting registration register registering filing filings file requirements required require requirement rules law laws regulations legal legally approval approvals inspection visa visas llc inc corp corporation entity
and or but with without for from of to in on at by near into onto about around across over under after before between by next beside inside outside within as if so then than also too just only really very more most less least own etc there here everyone somebody someone anything everything something nothing rooftop poolside lakeside seaside riverside roadside container shipping backyard basement downstairs upstairs
shop shops store stores place places spot spots location locations space spaces house houses joint joints business businesses company companies brand brands chain chains startup startups venture concept concepts unit units outlet outlets branch branches flagship project projects site sites room rooms center centre centers studio studios stand stands booth booths stall stalls corner market markets mall malls plaza
service services business thing things items stuff cuisine style styled inspired themed theme home house based made handmade homemade custom boutique specialty special artisan artisanal gourmet craft
year years month months week weeks day days spring summer fall autumn winter season soon now today tomorrow january february march april june july august september october november december 2024 2025 2026 2027 2028 2029 2030 q1 q2 q3 q4
man men woman women kid kids child children baby babies adult adults student students teen girls boys people owner owners partner partners friend friends wife husband mom dad brother sister team investor investors customer customers
city town county state country region area downtown uptown midtown suburb suburbs metro airport station university campus beach beachfront waterfront street avenue road blvd boulevard floor building square sq ft feet foot seat seats
north south east west northern southern eastern western central upper lower inner outer greater
tienda negozio laden geschaft magasin loja butik shoppe premier premiere called named name names under franchise franchised franchisee kind type sort great good best better nice cool cute popular trendy famous top real full complete simple easy similar same different such lot lots bunch couple few
fda usda irs ein itin tsa ttb cbp customs llcs ltd co lp dba tm trademark`).split(/\s+/));
/** What a shop sells or a business deals in. None of these is its name, and each of them says what it is: "drones in Austin". */
export const TRADES = new Set((`product products goods food foods drink drinks beverage beverages snack meal meals kitchen menu dish dishes fusion street
tea teas coffee milk bubble boba matcha cheese fruit lemon ice cream cake cakes bread noodle noodles rice soup beef pork chicken duck lamb goat fish seafood crab lobster shrimp oyster egg eggs hot cold spicy sweet sour hand pulled pull steamed fried grilled roast roasted baked smoked raw dry wet mala wine beer sake soju liquor alcohol spirits cocktail cocktails
auto car cars truck trucks bike bikes motorcycle electric ev solar battery phone phones computer computers tech technology ai robot robots robotics drone drones software app apps game games gaming video film music art arts book books photo clothing clothes fashion shoe shoes sneaker sneakers jewelry gold silver diamond toy toys gift gifts flower flowers plant plants pet pets dog dogs cat cats
beauty hair nail nails skin skincare face body lash brow massage foot head wellness fitness yoga dance dental medical clinic doctor nurse therapy care senior elderly education learning test language school class classes training tutoring
furniture mattress kitchenware home decor garden tool tools hardware lighting glass wood metal plastic paper packaging machine machines machinery equipment parts supply supplies wholesale distributor distribution import importer imports importing export exporter exports exporting manufacturer manufacturing maker factory plant production warehouse logistics shipping freight storage
chip chips web graphic graphics design designs designer designers curtain curtains rug rugs carpet carpets watch watches handbag handbags purse purses luggage suitcase suitcases lingerie underwear wedding weddings bridal bride dress dresses hanfu kimono wig wigs brow brows eyebrow eyebrows eyelash eyelashes extension extensions weight loss slimming protein powder powders
vegetable vegetables veggies produce tofu honey candy candies chocolate chocolates esports ballet lesson lessons piano guitar violin instrument instruments musical swim swimming fishing vaccine vaccines funeral figurine figurines lego collectible collectibles injection mold molding mould moulding machining cnc water oil gas mining mine atm atms casino gambling strip roasting
pharma biotech chemical chemicals steel paint tile tiles pottery ceramics ceramic candle candles soap soaps poster posters printer printers camera cameras drug drugs garment garments textile textiles fabric fabrics leather rental rentals repair repairs installation install maintenance consulting consultant agency marketing advertising staffing recruiting trading crypto bank finance financial tax taxes loan loans fund
anime manga cdrama comic comics group groups investor investors base pos table tables chair chairs oven ovens display displays ceremony class classes course courses gummies gummy syrup syrups cup cups box boxes uniform uniforms ingredient ingredients sauce sauces paste powdered`).split(/\s+/));
/** After a shop's own word, these make it somebody else's business: a supplier, a machine, a course ("restaurant software", "ice cream machine"). */
export const NOT_THE_SHOP = new Set((`supplier suppliers supply supplies equipment machine machines machinery oven ovens stove stoves fridge fridges table tables chair chairs furniture sign signs signage design designer designers consultant consultants consulting powder base paste sauce sauces syrup syrups ingredient ingredients software app apps ai pos system systems platform technology robot robots
automation display displays packaging cup cups container containers farm farms farming processing processor factory factories manufacturer manufacturers manufacturing producer producers wholesaler wholesalers wholesale distributor distributors distribution importer importers exporter exporters import export class classes course courses workshop workshops lesson lessons ceremony training school academy certification investor investors investment fund
association magazine blog jobs job recruiting recruitment cleaning insurance construction contractor contractors renovation remodeling repair products product tools accessories uniforms linen linens marketing advertising delivery-app building buildings tower park console consoles polish dye extensions`).split(/\s+/));
/** Before "a store" or "a factory", these leave it a plain one; any other word says of what ("a toy factory", "a candy store"). */
export const ANY_STORE = new Set((`a an the my our your his her their this that new newest first second third another one two three several few small smaller tiny little big large huge medium mini micro local modern contemporary classic traditional physical brick mortar retail real regular simple normal typical flagship standalone independent own family high end luxury upscale premium cheap affordable budget cute nice cool good great best corner street mall
indoor outdoor drive thru full open opening opened start starting launch launching run running expand expanding lease leasing rent renting buy buying want need needs women womens men mens ladies unisex general us usa american private ai mobile web cloud b2b startup of for to and in light`).split(/\s+/));
/** Real words one slip of the finger from a shop's own ("deserts", "stone", "burner"), each written as meant. */
export const REAL = new Set((`academe allegations alliterations altercation altercations alternation alternations arcane babel babels balled ballot barbed barer barge barker barkers barred barrel barren barter barters batter batters bawling beading bending bidding
billet boiling break bream breed brews broad brown browns browse budding buffed buffer bugger buggers bullet burgher burghers burner burners butches butteries buttery cages caked cantering canting capering capes carry cases caves chafes
charily chemise clarity clearing cleaving clotting coffer cokes collage collocation collocations coloration colouration constriction constrictions constrictor constructive contraction convocation courser courtier cratering creamer
creamers crypt crypts curly curvy danced dancer denial derailing desert deserts detaining dimer dimpling dinar direr distributional distributive diver dovetailing dumping dunce eater eaters electricity electronica escorts factor factors
fatness flooding flouring flowed flowery forearms fright galley grower hindquarters hovel hovels impart imparting importuning imposter imposters juiced juicy karat karats laden lander lashed lasses lathes leader leashes lewder lounged
lounger lunge lushes masque message model mortgaged mortgagee motes motet motorcyclist moves mowers officer optimal palates paltry pantries pantry paring parring parsing parting pasties perking phonographs piazza piecing pirates plates
plumbed pluming plumper plumping pointer pointing raven reactor recto report rests retain retort rooking roomer rooming rooter rooting sacks score scuttle sewers sheen sheik shimming shore shuttled skein skimming slack slacks smack
smacks snick snicks snore sonar spore stack stacks stare stein stiffing stoke stole stone stored storey stork storm story stove stuffing supplemental swore tacks tanking tannin taproot tares taros tides tiers tines tinning tired torus
touts tracking trampolined tricking tries truckling trunking tucking tumor universality vales vanes vases venting wading waging waking waling waning wanton waving waxwing whorehouses winds winks winos wintry wrings`).split(/\s+/));
/** What people trade in, in Chinese: one of these beside a town ("无人机 洛杉矶") is what they do, never what the shop is called. */
export const ZH_TRADES = `办公 鞋 无人机 月子 母婴 婴儿 儿童 代购 宠物 用品 直播 带货 影视 视频 短视频 传媒 媒体 水果 蔬菜 生鲜 预制 预制菜 半成品 新能源 能源 渔具 乐器 文具 机器人 人工智能 动漫 二次元 手办 周边 汉服 旗袍 婚纱 礼服 海鲜 水产 清真 素食 夜宵 桌球 台球 网咖 电竞 舞蹈 芭蕾 钢琴 音乐 艺术 美术 书法 清洁 保洁 家政 装饰 装修 装潢 灯具 灯饰 照明 手机 电脑 数码 电子 产品
  钟表 手表 名表 黄金 首饰 饰品 珠宝 包包 箱包 皮具 童装 女装 男装 服饰 服装 鞋子 球鞋 内衣 假发 纹绣 减肥 瘦身 沙发 地毯 窗帘 布艺 床品 家居 家纺 厨具 餐具 厨房 卫浴 洁具 门窗 地板 涂料 建材 包装 印刷 广告 营销 设计 咨询 顾问 代理 中介 基金 贷款 金融 理财 投资 移民 留学 签证 翻译 劳务 招聘 人力 资源 注塑 模具 机械 设备 充电宝 充电 路由器 摄像头 安防 监控 扫地 制药 医药 药品 疫苗 诊断 试剂 检测
  生物 科技 技术 网络 互联网 软件 应用 小程序 电商 跨境 外贸 贸易 进出口 进口 出口 批发 零售 分销 供应链 仓储 运输 物流 货运 快递 搬家 智能 高端 家用 工业 农业 农产品 食品 饮料 饮品 酒水 白酒 红酒 啤酒 茶叶 药材 养生 保健 保健品 理疗 康复 养老 护理 教育 培训 托管 夏令营 旅游 民宿 短租 活动 婚庆 策划 摄影 礼品 鲜花 花艺 绿植 园艺 水族 古董 收藏 拍卖 二手 回收 环保 矿业 钢材 木材 石材 化工 塑料 橡胶 纺织 面料 五金 工具
  汽配 轮胎 改装 摩托车 自行车 电动 滑板车 汽车 二手车 租车 停车 洗车 游艇 航空 航天 芯片 通信 卫星 半导体 打印 商标 专利 法律 会计 税务 报税 房产 地产 酒店 餐具 茶具 瓷器 陶瓷 工艺品 纪念品 玩偶 眼镜 香薰 蜡烛 零食 特产 干货 调料 酱料 冷冻 冷链`.split(/\s+/);
/** What a cook or a country is called: "Sichuan restaurant in Houston" is in Houston. */
export const CUISINE = new Set((`chinese japanese korean thai vietnamese italian mexican indian american asian cantonese sichuan szechuan szechwan hunan hunanese shanghainese beijing taiwanese hakka fujian fujianese dongbei xinjiang uyghur uighur yunnan teochew chaozhou guangdong mongolian tibetan nepalese nepali french greek turkish mediterranean lebanese persian iranian
syrian israeli jewish arabic arab middle eastern african ethiopian eritrean nigerian moroccan egyptian caribbean jamaican haitian cuban dominican puertorican peruvian brazilian argentinian argentine colombian venezuelan salvadoran spanish portuguese basque german austrian swiss british english irish scottish scandinavian swedish danish polish russian
ukrainian georgian uzbek kazakh hawaiian filipino indonesian balinese malaysian malay singaporean burmese cambodian khmer laotian lao pakistani bangladeshi bengali punjabi srilankan southern cajun creole texmex tex californian nordic european latin latino hispanic western eastern oriental kpop hongkong hk nashville neapolitan roman sicilian tuscan`).split(/\s+/));

/** The American states in Chinese. */
export const STATES_ZH: Record<string, string> = { AL: "阿拉巴马", AK: "阿拉斯加", AZ: "亚利桑那", AR: "阿肯色", CA: "加州", CO: "科罗拉多", CT: "康涅狄格", DE: "特拉华", DC: "华盛顿特区", FL: "佛罗里达", GA: "佐治亚", HI: "夏威夷", ID: "爱达荷", IL: "伊利诺伊", IN: "印第安纳", IA: "艾奥瓦", KS: "堪萨斯",
  KY: "肯塔基", LA: "路易斯安那", ME: "缅因", MD: "马里兰", MA: "麻省", MI: "密歇根", MN: "明尼苏达", MS: "密西西比", MO: "密苏里", MT: "蒙大拿", NE: "内布拉斯加", NV: "内华达", NH: "新罕布什尔", NJ: "新泽西", NM: "新墨西哥", NY: "纽约州", NC: "北卡罗来纳", ND: "北达科他", OH: "俄亥俄", OK: "俄克拉何马", OR: "俄勒冈",
  PA: "宾州", RI: "罗得岛", SC: "南卡罗来纳", SD: "南达科他", TN: "田纳西", TX: "德州", UT: "犹他", VT: "佛蒙特", VA: "弗吉尼亚", WA: "华盛顿州", WV: "西弗吉尼亚", WI: "威斯康星", WY: "怀俄明" };
export const STATES_ZH_ALSO: Record<string, string> = { 加利福尼亚: "CA", 德克萨斯: "TX", 得克萨斯: "TX", 得州: "TX", 佛州: "FL", 马萨诸塞: "MA", 宾夕法尼亚: "PA", 乔治亚: "GA", 新州: "NJ", 纽泽西: "NJ", 北卡: "NC", 南卡: "SC", 俄克拉荷马: "OK", 爱荷华: "IA", 威斯康辛: "WI", 康州: "CT", 麻州: "MA", 弗州: "VA", 维州: "VA", 伊州: "IL", 密州: "MI", 内华达州: "NV", 华州: "WA", 亚省: "AZ" };

/** Other names for a place: what it is called, then the place as the list names it. */
export const ALSO: [string, string][] = ([
  ["la", "Los Angeles|US|CA"], ["sf", "San Francisco|US|CA"], ["san fran", "San Francisco|US|CA"], ["frisco ca", "San Francisco|US|CA"], ["san franciso", "San Francisco|US|CA"], ["philly", "Philadelphia|US|PA"], ["vegas", "Las Vegas|US|NV"], ["dc", "Washington, D.C.|US|DC"], ["washington dc", "Washington, D.C.|US|DC"], ["washington d c", "Washington, D.C.|US|DC"], ["atl", "Atlanta|US|GA"],
  ["nola", "New Orleans|US|LA"], ["slc", "Salt Lake City|US|UT"], ["weho", "West Hollywood|US|CA"], ["dtla", "Los Angeles|US|CA"], ["htx", "Houston|US|TX"], ["atx", "Austin|US|TX"], ["dfw", "Dallas|US|TX"], ["nyc", "New York City|US|NY"], ["new york", "New York City|US|NY"], ["ny city", "New York City|US|NY"], 
  ["hcmc", "Ho Chi Minh City|VN"], ["saigon", "Ho Chi Minh City|VN"], ["bombay", "Mumbai|IN"], ["calcutta", "Kolkata|IN"], ["bangalore", "Bengaluru|IN"], ["delhi", "Delhi|IN"], ["kl", "Kuala Lumpur|MY"], ["bkk", "Bangkok|TH"], ["cdmx", "Mexico City|MX"], ["ciudad de mexico", "Mexico City|MX"], ["bali", "=ID|BA"], ["cebu", "Cebu City|PH"], ["phuket", "Phuket|TH"], ["jeju", "Jeju City|KR"], ["okinawa", "=JP|47"], ["hokkaido", "=JP|01"],
  ["munchen", "Munich|DE"], ["koln", "Cologne|DE"], ["frankfurt", "Frankfurt am Main|DE"], ["wien", "Vienna|AT"], ["roma", "Rome|IT"], ["milano", "Milan|IT"], ["napoli", "Naples|IT"], ["torino", "Turin|IT"], ["firenze", "Florence|IT"], ["venezia", "Venice|IT"], ["lisboa", "Lisbon|PT"], ["praha", "Prague|CZ"], ["warszawa", "Warsaw|PL"], ["bruxelles", "Brussels|BE"], ["geneve", "Geneva|CH"], ["geneva", "Geneva|CH"], ["sevilla", "Seville|ES"],
  ["kobenhavn", "Copenhagen|DK"], ["den haag", "The Hague|NL"], ["the hague", "The Hague|NL"], ["bucuresti", "Bucharest|RO"], ["goteborg", "Gothenburg|SE"], ["kiev", "Kyiv|UA"], ["athina", "Athens|GR"], ["athens", "Athens|GR"], ["peking", "Beijing|CN"], ["newcastle", "Newcastle upon Tyne|GB|ENG"], ["leon", "León de los Aldama|MX|GUA"], ["saint tropez", "=FR"], ["hk", "Hong Kong|HK"], ["macao", "Macau|MO"], ["taipei city", "Taipei|TW"], ["tel aviv", "Tel Aviv|IL"], ["beverly hills", "Beverly Hills|US|CA"], ["gold coast", "Gold Coast|AU"], ["the gold coast", "Gold Coast|AU"],
] as [string, string][]);
/** Areas people open in that are no one city's: [name, English, Chinese, country, state, other names]. */
export const AREAS: [string, string, string, string, string][] = [
  ["bay area", "the Bay Area", "湾区", "US", "CA"], ["sf bay area", "the Bay Area", "湾区", "US", "CA"], ["san francisco bay area", "the Bay Area", "湾区", "US", "CA"], ["silicon valley", "Silicon Valley", "硅谷", "US", "CA"], ["socal", "Southern California", "南加州", "US", "CA"], ["southern california", "Southern California", "南加州", "US", "CA"], ["so cal", "Southern California", "南加州", "US", "CA"],
  ["norcal", "Northern California", "北加州", "US", "CA"], ["northern california", "Northern California", "北加州", "US", "CA"], ["orange county", "Orange County", "橙县", "US", "CA"], ["inland empire", "the Inland Empire", "内陆帝国", "US", "CA"], ["san gabriel valley", "the San Gabriel Valley", "圣盖博谷", "US", "CA"], ["sgv", "the San Gabriel Valley", "圣盖博谷", "US", "CA"], ["los angeles county", "Los Angeles County", "洛杉矶县", "US", "CA"], ["la county", "Los Angeles County", "洛杉矶县", "US", "CA"],
  ["long island", "Long Island", "长岛", "US", "NY"], ["upstate new york", "upstate New York", "纽约上州", "US", "NY"], ["south florida", "South Florida", "南佛罗里达", "US", "FL"], ["new england", "New England", "新英格兰", "US", ""], ["east coast", "the East Coast", "美国东岸", "US", ""], ["west coast", "the West Coast", "美国西岸", "US", ""], ["midwest", "the Midwest", "美国中西部", "US", ""],
  ["europe", "Europe", "欧洲", "", ""], ["asia", "Asia", "亚洲", "", ""], ["southeast asia", "Southeast Asia", "东南亚", "", ""], ["middle east", "the Middle East", "中东", "", ""], ["africa", "Africa", "非洲", "", ""], ["latin america", "Latin America", "拉丁美洲", "", ""], ["south america", "South America", "南美", "", ""], ["north america", "North America", "北美", "", ""], ["scandinavia", "Scandinavia", "北欧", "", ""],
];
/** The other names of countries, on top of the two the list holds. */
export const COUNTRY_ALSO: Record<string, string> = { US: "usa;us;america;the us;the usa;the states;united states of america;the united states;美国;米国;アメリカ;미국", GB: "uk;england;britain;great britain;scotland;wales;northern ireland;英格兰;苏格兰;英国;イギリス;영국", AE: "uae;emirates;阿联酋", KR: "korea;south korea;韩国;韓国;한국;대한민국", CN: "china;mainland china;中国;中国大陆", HK: "hong kong;香港", PR: "pr", VI: "usvi;u s v i;virgin islands;the virgin islands;us virgin islands;st thomas;saint thomas;st croix", MP: "cnmi;northern marianas;the marianas", MO: "macau;macao;澳门", TW: "taiwan;台湾;臺灣",
  NL: "holland;the netherlands;netherlands;荷兰", CZ: "czechia;czech republic;捷克", TR: "turkey;turkiye;土耳其", CI: "ivory coast;cote divoire", MM: "myanmar;burma;缅甸", VN: "vietnam;viet nam;越南;ベトナム;베트남", PH: "the philippines;philippines;菲律宾", SA: "saudi;ksa;saudi arabia;沙特;沙特阿拉伯", ZA: "south africa;南非", NZ: "new zealand;nz;新西兰;纽西兰", AU: "australia;aus;澳洲;澳大利亚;オーストラリア;호주",
  JP: "japan;日本;일본", DE: "germany;deutschland;德国;ドイツ;독일", FR: "france;法国;フランス;프랑스", ES: "spain;espana;西班牙;スペイン", IT: "italy;italia;意大利;イタリア", CH: "switzerland;瑞士", SG: "singapore;新加坡;シンガポール;싱가포르", TH: "thailand;泰国;タイ;태국", MY: "malaysia;马来西亚;大马", ID: "indonesia;印尼;印度尼西亚", IN: "india;印度", MX: "mexico;墨西哥", CA: "canada;加拿大;カナダ;캐나다", BR: "brazil;brasil;巴西", GE: "republic of georgia" };
/** Big cities in Japanese and Korean letters, for a line typed in them. */
export const OTHER_SCRIPTS: Record<string, string> = { ロサンゼルス: "Los Angeles|US|CA", ニューヨーク: "New York City|US|NY", サンフランシスコ: "San Francisco|US|CA", シアトル: "Seattle|US|WA", シカゴ: "Chicago|US|IL", ボストン: "Boston|US|MA", ヒューストン: "Houston|US|TX", ダラス: "Dallas|US|TX", ラスベガス: "Las Vegas|US|NV", ホノルル: "Honolulu|US|HI", ハワイ: "=US|HI", マイアミ: "Miami|US|FL", サンディエゴ: "San Diego|US|CA", ロンドン: "London|GB|ENG", パリ: "Paris|FR|IDF", シドニー: "Sydney|AU|NSW", バンクーバー: "Vancouver|CA|BC", トロント: "Toronto|CA|ON", ソウル: "Seoul|KR|11", バンコク: "Bangkok|TH", 上海: "Shanghai|CN", 台北: "Taipei|TW",
  로스앤젤레스: "Los Angeles|US|CA", 엘에이: "Los Angeles|US|CA", 뉴욕: "New York City|US|NY", 샌프란시스코: "San Francisco|US|CA", 시애틀: "Seattle|US|WA", 시카고: "Chicago|US|IL", 애틀랜타: "Atlanta|US|GA", 보스턴: "Boston|US|MA", 휴스턴: "Houston|US|TX", 댈러스: "Dallas|US|TX", 라스베가스: "Las Vegas|US|NV", 하와이: "=US|HI", 런던: "London|GB|ENG", 파리: "Paris|FR|IDF", 도쿄: "Tokyo|JP|13", 오사카: "Osaka|JP|27", 방콕: "Bangkok|TH", 시드니: "Sydney|AU|NSW", 토론토: "Toronto|CA|ON", 밴쿠버: "Vancouver|CA|BC" };
/** Chinese names of parts of cities, and of towns the app's lists don't name: [Chinese, the place, what stands on the page in English]. */
export const ZH_PARTS: [string, string, string][] = [["曼哈顿", "New York City|US|NY", "Manhattan"], ["布鲁克林", "New York City|US|NY", "Brooklyn"], ["皇后区", "New York City|US|NY", "Queens"], ["法拉盛", "New York City|US|NY", "Flushing"], ["布朗克斯", "New York City|US|NY", "the Bronx"], ["史泰登岛", "New York City|US|NY", "Staten Island"], ["好莱坞", "Los Angeles|US|CA", "Hollywood"], ["韩国城", "Los Angeles|US|CA", "Koreatown"],
  ["九龙", "Hong Kong|HK", "Kowloon"], ["铜锣湾", "Hong Kong|HK", "Causeway Bay"], ["旺角", "Hong Kong|HK", "Mong Kok"], ["尖沙咀", "Hong Kong|HK", "Tsim Sha Tsui"], ["中环", "Hong Kong|HK", "Central"], ["浦东", "Shanghai|CN", "Pudong"], ["新宿", "Tokyo|JP|13", "Shinjuku"], ["涩谷", "Tokyo|JP|13", "Shibuya"], ["银座", "Tokyo|JP|13", "Ginza"]];
/** Towns whose Chinese name the app's lists don't hold: [Chinese, the place]. */
export const ZH_TOWNS: [string, string][] = [["圣胡安", "San Juan|PR|127"], ["塞班", "Saipan|MP|110"], ["休士顿", "Houston|US|TX"], ["圣地牙哥", "San Diego|US|CA"], ["佛利蒙", "Fremont|US|CA"], ["拉斯韦加斯", "Las Vegas|US|NV"], ["赌城", "Las Vegas|US|NV"], ["奥斯丁", "Austin|US|TX"], ["圣安东尼", "San Antonio|US|TX"], ["屋仑", "Oakland|US|CA"], ["纽瓦克", "Newark|US|NJ"], ["劳德代尔堡", "Fort Lauderdale|US|FL"], ["雪梨", "Sydney|AU|NSW"], ["杜拜", "Dubai|AE"], ["米兰", "Milan|IT"], ["檀香山", "Honolulu|US|HI"], ["火奴鲁鲁", "Honolulu|US|HI"], ["匹兹堡", "Pittsburgh|US|PA"], ["克利夫兰", "Cleveland|US|OH"], ["新奥尔良", "New Orleans|US|LA"], ["堪萨斯城", "Kansas City|US|MO"], ["圣路易斯", "St. Louis|US|MO"], ["巴尔的摩", "Baltimore|US|MD"], ["印第安纳波利斯", "Indianapolis|US|IN"], ["奥马哈", "Omaha|US|NE"], ["圣安娜", "Santa Ana|US|CA"], ["长滩", "Long Beach|US|CA"], ["帕萨迪纳", "Pasadena|US|CA"], ["圣塔莫尼卡", "Santa Monica|US|CA"], ["圣莫尼卡", "Santa Monica|US|CA"], ["比佛利山庄", "Beverly Hills|US|CA"], ["贝弗利山", "Beverly Hills|US|CA"], ["伯克利", "Berkeley|US|CA"], ["安娜堡", "Ann Arbor|US|MI"], ["剑桥市", "Cambridge|US|MA"], ["纽黑文", "New Haven|US|CT"], ["罗利", "Raleigh|US|NC"], ["弗里斯科", "Frisco|US|TX"], ["安克雷奇", "Anchorage|US|AK"], ["普林斯顿", "Princeton|US|NJ"], ["中央谷地", "=US|CA"], ["吉隆坡", "Kuala Lumpur|MY"], ["曼谷", "Bangkok|TH"], ["首尔", "Seoul|KR"], ["雅加达", "Jakarta|ID"], ["马尼拉", "Manila|PH"], ["胡志明市", "Ho Chi Minh City|VN"], ["胡志明", "Ho Chi Minh City|VN"], ["金边", "Phnom Penh|KH"], ["开罗", "Cairo|EG"], ["约翰内斯堡", "Johannesburg|ZA"], ["拉各斯", "Lagos|NG"], ["圣保罗", "São Paulo|BR"], ["布宜诺斯艾利斯", "Buenos Aires|AR"], ["利马", "Lima|PE"], ["波哥大", "Bogotá|CO"], ["布拉格", "Prague|CZ"], ["布达佩斯", "Budapest|HU"], ["雅典", "Athens|GR"], ["奥斯陆", "Oslo|NO"], ["日内瓦", "Geneva|CH"], ["海牙", "The Hague|NL"], ["爱丁堡", "Edinburgh|GB"], ["利兹", "Leeds|GB"], ["珀斯", "Perth|AU"], ["惠灵顿", "Wellington|NZ"], ["基督城", "Christchurch|NZ"], ["台北", "Taipei|TW"], ["高雄", "Kaohsiung|TW"], ["台中", "Taichung|TW"], ["台南", "Tainan|TW"], ["札幌", "Sapporo|JP"], ["京都", "Kyoto|JP"], ["神户", "Kobe|JP"], ["特拉维夫", "Tel Aviv|IL"], ["耶路撒冷", "Jerusalem|IL"], ["科威特城", "Kuwait City|KW"], ["河内", "Hanoi|VN"]];
/** The first three digits of American ZIP codes, by state (the Postal Service's own ranges). */
export const ZIPS: [number, number, string][] = [[5, 5, "NY"], [6, 9, ""], [10, 27, "MA"], [28, 29, "RI"], [30, 38, "NH"], [39, 49, "ME"], [50, 54, "VT"], [55, 55, "MA"], [56, 59, "VT"], [60, 69, "CT"], [70, 89, "NJ"], [100, 149, "NY"], [150, 196, "PA"], [197, 199, "DE"], [200, 200, "DC"], [201, 201, "VA"], [202, 205, "DC"], [206, 219, "MD"], [220, 246, "VA"], [247, 268, "WV"], [270, 289, "NC"], [290, 299, "SC"], [300, 319, "GA"], [320, 349, "FL"], [350, 369, "AL"], [370, 385, "TN"], [386, 397, "MS"], [398, 399, "GA"], [400, 427, "KY"], [430, 459, "OH"], [460, 479, "IN"], [480, 499, "MI"], [500, 528, "IA"], [530, 549, "WI"], [550, 567, "MN"], [570, 577, "SD"], [580, 588, "ND"], [590, 599, "MT"], [600, 629, "IL"], [630, 658, "MO"], [660, 679, "KS"], [680, 693, "NE"], [700, 714, "LA"], [716, 729, "AR"], [730, 749, "OK"], [750, 799, "TX"], [800, 816, "CO"], [820, 831, "WY"], [832, 838, "ID"], [840, 847, "UT"], [850, 865, "AZ"], [870, 884, "NM"], [885, 885, "TX"], [889, 898, "NV"], [900, 961, "CA"], [967, 968, "HI"], [970, 979, "OR"], [980, 994, "WA"], [995, 999, "AK"]];
/** A listed city's own names, beside the one the list shows. What else the list calls it by is a part of it ("shibuya"). */
export const NAMES = new Set("nyc;new york;la;l.a.;sf;philly;washington dc;d.c.;cdmx;ciudad de mexico;cancun;san pedro garza garcia;santiago de queretaro;queretaro;heroica puebla de zaragoza;puebla de zaragoza;montreal;xian;muenchen;milano;roma;bruxelles;brussel;lisboa;wien;warszawa;cork city;berne;goteborg;jidda;arlington county".split(";"));
/** Neighbourhoods people mean though a town goes by the name too. */
export const HOOD_FIRST: Record<string, string> = { manhattan: "New York", brooklyn: "New York", queens: "New York", flushing: "New York", bronx: "New York", "the bronx": "New York", "staten island": "New York", hollywood: "Los Angeles", koreatown: "Los Angeles", ktown: "Los Angeles", "k town": "Los Angeles", soho: "New York", chelsea: "New York", williamsburg: "New York", astoria: "New York", harlem: "New York", tribeca: "New York", "sunset park": "New York", "forest hills": "New York", bayside: "New York" };
/** Of the towns that share a name, the one people mean though another is as large. */
export const FAMOUS = new Set(["pasadena|US|CA", "west hollywood|US|CA", "beverly hills|US|CA", "santa clara|US|CA", "cambridge|US|MA", "berkeley|US|CA", "st louis|US|MO", "kansas city|US|MO", "savannah|US|GA", "santa fe|US|NM", "burlington|US|VT", "newport beach|US|CA", "princeton|US|NJ", "naperville|US|IL", "charleston|US|SC", "portland|US|OR", "athens|US|GA", "aspen|US|CO", "napa|US|CA", "valencia|ES|VC", "cordoba|ES|AN", "queenstown|NZ|OTA", "flushing|US|NY", "newcastle upon tyne|GB|ENG"]);
/** Towns with a bigger namesake abroad that hardly anybody who comes to this page means: Salem in Oregon, not in Tamil Nadu. */
export const HERE = new Set(["salem|US|OR", "alexandria|US|VA", "odessa|US|TX", "santa cruz|US|CA", "georgetown|US|TX", "san fernando|US|CA", "san pablo|US|CA", "soledad|US|CA", "monrovia|US|CA", "bella vista|US|AR", "medina|US|OH", "san luis|US|AZ"]);
/** Shops people name that everybody knows: what they sell. The name still stands on the sign. */
export const BRANDS: [string, string[]][] = [
  ["milk-tea-shop", w("heytea,hey tea,喜茶,nayuki,naixue,奈雪,奈雪的茶,chagee,霸王茶姬,mixue,蜜雪冰城,蜜雪,molly tea,茉莉奶白,gong cha,gongcha,贡茶,coco fresh tea,coco都可,chatime,日出茶太,tiger sugar,老虎堂,yi fang,yifang,一芳,auntea jenny,沪上阿姨,goodme,古茗,chapanda,茶百道,happy lemon,快乐柠檬,kung fu tea,sharetea,歇脚亭,the alley,鹿角巷,machi machi,麦吉,ten ren,天仁茗茶,moge tee,愿茶,teazzi,sunright tea,feng cha,奉茶,jasmine tea house,书亦烧仙草,益禾堂,甜啦啦,茶颜悦色,茶话弄,茶理宜世,乐乐茶,lelecha")],
  ["coffee-shop", w("luckin,luckin coffee,瑞幸,瑞幸咖啡,cotti,cotti coffee,库迪,库迪咖啡,starbucks,星巴克,blue bottle,blue bottle coffee,manner coffee,m stand,seesaw coffee,dunkin,tim hortons,% arabica,peets coffee,philz coffee")],
  ["hot-pot-restaurant", w("haidilao,hai di lao,海底捞,little sheep,小肥羊,shoo loong kan,小龙坎,xiabu xiabu,呷哺呷哺,da long yi,大龙燚,liuyishou,刘一手,巴奴,banu,蜀大侠,谭鸭血,珮姐,朱光玉")],
  ["restaurant", w("din tai fung,鼎泰丰,tai er,太二,太二酸菜鱼,yang guofu,yangguofu,杨国福,杨国福麻辣烫,zhang liang,zhangliang,张亮,张亮麻辣烫,yang ming yu,杨铭宇黄焖鸡,黄焖鸡,panda express,mcdonalds,kfc,chipotle,shake shack,subway,jollibee,popeyes,dominos,pizza hut,five guys,raising canes,chick fil a,wingstop,sweetgreen,cava,wagamama,ippudo,ichiran,一兰,xian famous foods,西贝,西贝莜面村,绿茶餐厅,外婆家,新白鹿,眉州东坡,meizhou dongpo,全聚德,quanjude,大董,费大厨,农耕记,陶陶居,点都德,兰州拉面,老乡鸡,沙县小吃,喜家德")],
  ["toy-store", w("pop mart,popmart,泡泡玛特,top toy,toptoy,52toys")],
  ["retail-store", w("miniso,名创优品,uniqlo,muji,无印良品,zara,h&m,shein,anta,安踏,li ning,lining,李宁,urban revivo,波司登,bosideng,海澜之家,太平鸟,peacebird,森马,semir,蕉下,beneunder,lululemon,nike,adidas,gap")],
  ["cosmetics-store", w("sephora,perfect diary,完美日记,florasis,花西子,harmay,话梅,the colorist,调色师,wow colour,watsons,屈臣氏")],
  ["bakery", w("paris baguette,tous les jours,85c,85c bakery,85度c,holiland,好利来,泸溪河,鲍师傅,bao shi fu,詹记,墨茉点心局,虎头局,crumbl,krispy kreme")],
  ["grocery-store", w("99 ranch,99 ranch market,大华,大华超市,h mart,hmart,great wall supermarket,weee,trader joes,whole foods,盒马,hema,永辉")],
];
