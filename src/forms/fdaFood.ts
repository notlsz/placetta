import { B, type Bi } from "../bi";
import type { FormField } from "./registry";

/* FDA Food Facility Registration, Form FDA 3537 (1/23), as FDA Industry Systems asks it: every line of Sections 1 to 10
   in the form's own order and words, read 2026-12-29 from the form (fda.gov/media/133333), the step-by-step guide
   (fda.gov/media/166887, fda.gov/media/161181) and the "Summary of Fields" page. Section 11 (the inspection statement) and
   Section 12 (the certification) are check boxes the owner, operator or agent in charge ticks themselves: they are never a
   line here (src/forms/esign.ts holds the statement). The PIN FDA issues is never asked for or kept.
   The food categories and activity types are FDA's own lists, whole: a facility can hold more than one of each. */
const F = (id: string, line: string, en: string, zh: string, options?: string[], hint?: Bi): FormField => ({ id, line, label: B(en, zh), ...(options ? { options } : {}), ...(hint ? { hint } : {}) });

export const FDA_FOOD_CATEGORIES = [
  "Alcoholic Beverages", "Baby (Infant and Junior) Food Products, Including Infant Formula", "Bakery Products, Dough Mixes, or Icings", "Beverage Bases",
  "Candy Without Chocolate, Candy Specialties and Chewing Gum", "Cereal Preparations, Breakfast Foods, Quick Cooking/Instant Cereals",
  "Cheese: Soft, Ripened", "Cheese: Semi-Soft", "Cheese: Hard", "Cheese: Other", "Chocolate and Cocoa Products", "Coffee and Tea", "Color Additives for Foods",
  "Dietary Conventional Foods or Meal Replacements (Includes Medical Foods)", "Dietary Supplements: Proteins, Amino Acids, Fats and Lipid Substances",
  "Dietary Supplements: Vitamins and Minerals", "Dietary Supplements: Animal By-Products and Extracts", "Dietary Supplements: Herbals and Botanicals",
  "Dressing and Condiments", "Fishery/Seafood: Fin Fish, Whole or Filet", "Fishery/Seafood: Molluscan Shellfish", "Fishery/Seafood: Other Shellfish",
  "Fishery/Seafood: Ready to Eat (RTE) Fishery Products", "Fishery/Seafood: Processed and Other Fishery Products",
  "Food Additives, Generally Recognized as Safe (GRAS) Ingredients, or Other Ingredients Used for Processing", "Food Sweeteners (Nutritive)",
  "Fruit and Fruit Products: Fresh Cut Produce", "Fruit and Fruit Products: Raw Agricultural Commodities", "Fruit and Fruit Products: Other",
  "Fruit or Vegetable Juice, Pulp or Concentrate Products", "Gelatin, Rennet, Pudding Mixes, or Pie Fillings", "Ice Cream and Related Products", "Imitation Milk Products",
  "Macaroni or Noodle Products", "Meat, Meat Products and Poultry (FDA Regulated)", "Milk, Butter, or Dried Milk Products", "Multiple Food Dinners, Gravies, Sauces and Specialties",
  "Nuts and Edible Seed: Nut", "Nuts and Edible Seed: Edible Seed", "Prepared Salad Products", "Shell Egg and Egg Products: Chicken", "Shell Egg and Egg Products: Other",
  "Snack Food Items (Flour, Meal or Vegetable Base)", "Spices, Flavors, and Salts", "Soups", "Soft Drinks and Waters", "Vegetables: Fresh Cut",
  "Vegetables: Raw Agricultural Commodities", "Vegetables: Other", "Vegetable Oils (Includes Olive Oil)", "Vegetable Protein Products (Simulated Meats)",
  "Whole Grains, Miller Grain Products (Flours), or Starch", "Other",
];
export const FDA_ACTIVITIES = [
  "Ambient Food Storage Warehouse/Holding Facility", "Refrigerated Food Storage Warehouse/Holding Facility", "Frozen Food Storage Warehouse/Holding Facility",
  "Acidified Food Processor", "Low-Acid Food Processor", "Interstate Conveyance Caterer/Catering Point", "Contract Sterilizer", "Labeler/Relabeler",
  "Manufacturer/Processor", "Repacker/Packer", "Salvage Operator (Reconditioner)", "Farm", "Mixed-Type Facility", "Other Activity Conducted",
];
const SAME = B("Only if it's different from the facility.", "仅在与设施不同时填写。");
const YES = ["Yes", "No"];

export const FDA_FOOD_FACILITY: FormField[] = [
  F("kind", "Before you start", "A first registration, or the renewal of one FDA already gave you", "首次注册，还是续期已有的注册", ["First registration", "Biennial renewal"]),
  F("reg_number", "Section 1", "FDA registration number (renewals only)", "FDA 注册号（仅续期时填写）", undefined, B("11 digits, on your last FDA confirmation. Never send us the PIN.", "11 位数字，见上次 FDA 确认函。请勿提供 PIN 码。")),
  F("domestic", "Section 1", "Facility Location", "设施所在地", ["Domestic Registration", "Foreign Registration"]),
  F("missed", "Section 1", "Do you want to reregister a facility that has passed the registration renewal deadline?", "是否为已错过续期截止日期的设施重新注册？", YES),
  F("new_owner", "Section 1", "Are you the new owner of a previously registered facility?", "您是否为此前已注册设施的新所有人？", YES),
  F("previous_owner", "Section 1", "Previous owner's name and registration number, if known (optional)", "原所有人姓名及注册号（如知悉，可选）"),
  F("facility_name", "Section 2", "Facility Name", "设施名称"),
  F("facility_suffix", "Section 2", "Facility Name Suffix", "设施名称后缀", undefined, B("The company type at the end of the name, such as LLC or Inc.", "名称末尾的公司类型，如 LLC、Inc.。")),
  F("facility_address", "Section 2", "Facility street address, City, State or Province, ZIP or Postal Code, Country", "设施街道地址、城市、州或省、邮编、国家", undefined, B("The place where the food is made, packed or held, never a P.O. box.", "实际生产、包装或储存食品的地点，不可用邮政信箱。")),
  F("facility_phone", "Section 2", "Facility telephone number", "设施电话"),
  F("facility_fax", "Section 2", "Facility fax number (optional)", "设施传真（可选）"),
  F("facility_email", "Section 2", "Facility E-mail Address", "设施电子邮箱"),
  F("ufi", "Section 2", "Unique Facility Identifier (UFI)", "唯一设施标识号（UFI）", undefined, B("FDA accepts the facility's DUNS number. Dun & Bradstreet gives one for free; its name and address must match the ones above.", "FDA 接受该设施的邓白氏编码（DUNS），可向邓白氏免费申请；其登记的名称和地址须与上方一致。")),
  F("mailing_name", "Section 3", "Preferred mailing name (optional)", "首选通讯名称（可选）", undefined, SAME),
  F("mailing_address", "Section 3", "Preferred mailing address (optional)", "首选通讯地址（可选）", undefined, SAME),
  F("mailing_contact", "Section 3", "Preferred mailing telephone and e-mail (optional)", "首选通讯电话和电子邮箱（可选）", undefined, SAME),
  F("parent_name", "Section 4", "Parent company name (optional)", "母公司名称（可选）"),
  F("parent_address", "Section 4", "Parent company address, telephone and e-mail (optional)", "母公司地址、电话和电子邮箱（可选）"),
  F("emergency_name", "Section 5", "Facility emergency contact: name and job title", "设施紧急联系人：姓名和职务"),
  F("emergency_phone", "Section 5", "Facility emergency contact: telephone number", "设施紧急联系人：电话", undefined, B("Answered day and night. A foreign facility may use its U.S. agent.", "须全天可接通；境外设施可使用美国代理人。")),
  F("emergency_email", "Section 5", "Facility emergency contact: E-mail Address", "设施紧急联系人：电子邮箱"),
  F("trade_names", "Section 6", "Alternate Trade Names the facility uses (optional)", "设施使用的其他商号（可选）", undefined, B("One per line.", "每行一个。")),
  F("us_agent_name", "Section 7", "United States Agent: name (foreign facilities)", "美国代理人：姓名或名称（境外设施必填）", undefined, B("Someone who lives in or has a place of business in the U.S. FDA emails them to confirm before it issues the number.", "须在美国居住或设有营业场所。FDA 会先向其发邮件确认，再签发注册号。")),
  F("us_agent_address", "Section 7", "United States Agent: U.S. address (foreign facilities)", "美国代理人：美国地址（境外设施必填）"),
  F("us_agent_phone", "Section 7", "United States Agent: telephone and emergency telephone (foreign facilities)", "美国代理人：电话及紧急电话（境外设施必填）"),
  F("us_agent_email", "Section 7", "United States Agent: E-mail Address (foreign facilities)", "美国代理人：电子邮箱（境外设施必填）"),
  F("season_1", "Section 8", "Harvest 1: start month and end month (seasonal facilities only)", "第一季：起止月份（仅季节性设施）"),
  F("season_2", "Section 8", "Harvest 2: start month and end month (seasonal facilities only)", "第二季：起止月份（仅季节性设施）"),
  F("food_for", "Section 9", "Food for Human Consumption, Food for Animal Consumption, or both", "供人食用、供动物食用，或两者皆有", ["Food for Human Consumption", "Food for Animal Consumption", "Both"]),
  F("category", "Section 9a", "General Product Category", "食品大类", FDA_FOOD_CATEGORIES, B("The one that fits what you handle most. Tell Odelia about the others.", "选择经手最多的一类，其余类别请告诉 Odelia。")),
  F("category_more", "Section 9a", "Other product categories the facility handles, one per line (optional)", "设施经手的其他食品类别，每行一个（可选）"),
  F("activity", "Section 9a", "Type of activity conducted at the facility for that category", "设施对该类食品开展的活动", FDA_ACTIVITIES),
  F("activity_more", "Section 9a", "Other activities, with the category each is for, one per line (optional)", "其他活动及对应类别，每行一个（可选）"),
  F("animal_category", "Section 9b", "Animal food product categories and the activity for each, one per line (animal food only)", "动物食品类别及对应活动，每行一个（仅动物食品）"),
  F("owner_name", "Section 10", "Owner, Operator, or Agent in Charge: name", "所有人、经营者或负责代理人：姓名或名称"),
  F("owner_address", "Section 10", "Owner, Operator, or Agent in Charge: address", "所有人、经营者或负责代理人：地址"),
  F("owner_contact", "Section 10", "Owner, Operator, or Agent in Charge: telephone and e-mail", "所有人、经营者或负责代理人：电话和电子邮箱"),
];
