import type { Workspace } from "../model";

/* Whose plan is given a picture of its store (Ahead.tsx): one that will have a counter, tables and a sign over a door, which
   is what the photographs are of. A food truck, a stall, a kitchen with no door, a factory, a nail salon or a clinic is
   another place, and is shown nothing rather than somebody else's shop. Told by what they said they are opening, in English
   or Chinese. Pure (scripts/road-test.ts). */
export const LIKE_IT = /\b(tea|boba|coffee|espresso|baker(y|ies)|desserts?|pastr(y|ies)|patisserie|cakes?|donuts?|doughnuts?|bagels?|cr[eê]pes?|waffles?|ice[- ]?creams?|gelato|froyo|juice|smoothies?|deli|sandwich(es)?|restaurants?|bistro|brasserie|brunch|diner|eatery|noodles?|ramen|pho|dumplings?|dim sum|hot ?pot|bbq|barbecue|pizz(a|as|eria)|burgers?|tacos?|taqueria|sushi|poke|salads?)\b|\bcaf[eé]|奶茶|茶[饮店馆室铺坊]|咖啡|烘焙|面包|甜品|甜点|蛋糕|糕点|冰淇淋|雪糕|果汁|餐[厅馆]|饭[店馆]|酒楼|小吃|面馆|拉面|米粉|饺子|点心|火锅|烧烤|寿司|披萨|汉堡/i;
export const ANOTHER_PLACE = /\b(trucks?|carts?|trailers?|vans?|stalls?|kiosks?|booths?|pop[- ]?ups?|farmers.? market|cater(ing|er|ers)|ghost|cloud|virtual|commissary|shared|home|online|delivery[- ]only|wholesal\w*|factory|factories|manufactur\w*|import\w*|distribut\w*|warehouse|packaged|suppl(y|ier|iers|ies)|equipment|machines?|vending)\b|餐车|摊|快闪|外烩|宴席|到会|云厨房|共享厨房|中央厨房|家庭|网店|线上|电商|工厂|批发|进口|仓库|预包装|供应|设备|贩卖机/i;

/** A name can have tea in it and sell none ("Tea Rose Nails"): another trade, unless it says there is a table to sit at. */
export const ANOTHER_TRADE = /\b(nails?|salons?|spas?|barber\w*|hair|beauty|lash(es)?|brows?|massage|tattoos?|gyms?|fitness|yoga|pilates|clinics?|dental|dentists?|pharmac(y|ies)|laundr\w*|cleaners?|car wash|auto|repairs?|vapes?|florists?|boutiques?|jewel\w*)\b|美甲|美发|理发|美容|美睫|按摩|足疗|纹身|健身|瑜伽|诊所|牙科|药房|洗衣|汽修|花店|服装|珠宝/i;
export const A_TABLE = /\b(caf[eé]s?|coffee|restaurants?|tea ?(house|shop|room)s?|bakery|bistro|diner|eatery)\b|\bcaf[eé]|咖啡|餐|奶茶|茶馆|面包/i;

/** A store that isn't open yet, of a kind the photographs are of. */
export const pictured = (w: Pick<Workspace, "firstPlan" | "stores">): boolean => { const p = w.firstPlan; return !!p && p.why !== "manufactures" && p.why !== "imports" && w.stores?.[0]?.stage === "opening" && LIKE_IT.test(p.what) && !ANOTHER_PLACE.test(p.what); };
