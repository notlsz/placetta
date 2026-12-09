/* The papers an agency says go with a filing, as the filer's "What goes with it" sheet prints them
   (supabase/functions/file/destinations.ts, each row's attach, read from the agency's own page), in both languages.
   Until 2026-12-08 they reached only that sheet: the app's checklist, the plan's preview and the attachment check read
   the form's own list, so a client was first asked for New York's licensing certificate or DC's Certificate of
   Occupancy when the filing was already going out. The registry adds each paper to the form's own list
   (src/forms/registry.ts), and test:lessons checks that every paper on a sheet is on its form's list. */
import { B, type Bi } from "../bi";

export const SHEET_PAPERS: Record<string, Bi[]> = {
  "oc-plan-check": [B("Menu", "菜单"), B("Equipment specification sheets", "设备规格表")],
  "orl-business-tax": [B("Sunbiz registration", "Sunbiz 公司登记记录"), B("State license or certification, if any", "州执照或资格证书（如有）")],
  "ocfl-business-tax": [B("City or town Business Tax Receipt", "市或镇营业税收据"), B("Sunbiz registration", "Sunbiz 公司登记记录"), B("Any applicable state licenses", "适用的州执照")],
  "fl-dbpr-plan": [B("Plan with labeled equipment", "标明设备的平面图"), B("Sample menu", "菜单样本")],
  "phl-food-license": [B("Commercial Activity License", "商业活动执照"), B("Proof of occupancy (zoning approval)", "场所使用证明（分区批准）"),
    B("License Eligibility Report dated within 30 days", "30 天内出具的执照资格报告")],
  "phl-food-safety": [B("The training provider's certificate", "培训机构出具的证书")],
  "snhd-plan-review": [B("Signed Instructions for Submission of Plans for Review", "已签署的《图纸审查提交须知》")],
  "nj-foreign-registration": [B("Good Standing Certificate from your home state", "注册地州出具的良好存续证明")],
  "nj-corp-qualify": [B("Good Standing Certificate from your home state", "注册地州出具的良好存续证明")],
  "ca-corp-qualify": [B("Certificate of good standing from the jurisdiction where the corporation is incorporated", "公司注册地出具的良好存续证明")],
  "wa-sos-foreign": [B("A Certificate of Existence/Good Standing or document of similar import from the home jurisdiction issued no more than 60 days before the date of submission",
    "注册地出具的存续/良好存续证明或类似文件，签发日期距提交日不超过 60 天")],
  "arl-plan-review": [B("Building plans", "建筑图纸"), B("Site plan", "场地平面图"), B("Equipment schedule", "设备清单"),
    B("Certified food protection manager certificate", "食品安全经理认证证书")],
  "dc-otr": [B("Articles of Organization (LLC) or Articles of Incorporation", "LLC 组织章程或公司章程"), B("Certificate of Trade Name Registration, if any", "商号登记证书（如有）")],
  "dc-food": [B("Certificate of Occupancy", "场所使用许可证（Certificate of Occupancy）"), B("Approved DC Health inspection report", "已通过的华盛顿特区卫生局检查报告"),
    B("DC Health food manager's certificate", "华盛顿特区卫生局食品经理证书")],
  "dc-food-manager": [B("Copy of the national certificate with the test score", "附考试成绩的全国认证证书副本")],
  "den-zoning": [B("Floor plan", "楼层平面图"), B("Site plan", "场地平面图"), B("Written narrative of the project", "项目书面说明")],
  "den-food-license": [B("Zoning use permit", "分区用途许可"), B("Denver sales tax license", "丹佛销售税执照")],
  "nyc-dcwp-license": [B("Granting Authority to Act Affirmation, when someone else prepares or submits it", "由他人准备或提交申请时，需附《授权代理确认书》（Granting Authority to Act Affirmation）")],
  "bos-site": [B("Maintenance plan and schedule", "维护计划与时间表"),
    B("Solid waste proposal with the waste disposal contract (a current invoice if it is over a year old)", "固体废物处理方案及废物清运合同（合同已满一年的，附当期发票）"),
    B("Public Works license, if the dumpster is on a public way", "垃圾箱位于公共道路上时，需附公共工程执照")],
  "ca-abc": [B("A signed and notarized Application Signature Sheet (ABC-211-SIG) for each applicant", "每位申请人签名并经公证的申请签名页（ABC-211-SIG）"),
    B("A notarized Individual Personal Affidavit (ABC-208-A) for each person and spouse listed", "所列每人及其配偶经公证的个人宣誓书（ABC-208-A）"),
    B("A notarized Individual Financial Affidavit (ABC-208-B) for each person making a financial contribution", "每位出资人经公证的个人财务宣誓书（ABC-208-B）")],
  "tx-tabc": [B("The public notice, publisher's affidavit and all city, county and state certificates", "公告、刊登者宣誓书，以及所有市、县和州的证明")],
  "tx-tabc-mb": [B("The public notice, publisher's affidavit and all city, county and state certificates", "公告、刊登者宣誓书，以及所有市、县和州的证明")],
  "al-adph-mfp": [B("Equipment Layout Drawing", "设备布局图"), B("Descriptions of Foods Produced", "所生产食品的说明"), B("Process Flow", "工艺流程"), B("Food Safety Plan", "食品安全计划")],
};
