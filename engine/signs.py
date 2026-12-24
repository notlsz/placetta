"""Every sign a California restaurant, cafe or bar may have to hang or hand out in 2027.

The food-code signs were found by searching all 242 pages of the 2026 California Retail Food Code (Orange County's copy) for every sign,
poster and notice it asks for: 113725.1, 113953.5, 113978, 114075(c), 114093, 114276(f). It never mentions a choking poster. Bars: the
drink-spiking notice (Business and Professions Code 25624) is repealed on January 1, 2027, by its own last line. If a later law extends
it, add it.

One entry per notice. `need` says who it is for, in the words the shop's questions use:
  staff      at least one employee
  staff5     five or more, state-wide (California Civil Rights rules)
  staff10    ten or more (Proposition 65)
  staff50    fifty or more within 75 miles (federal FMLA)
  chain60    part of a fast food brand with 60 or more places in the US
  chem       uses hazardous chemicals such as oven cleaner, degreaser or lye
  bar21      a bar only people over 21 may enter (an on-sale licence for public premises, such as Type 48)
  alcohol    sells alcohol to drink on the premises
  raw        serves animal foods raw or undercooked
  buffet     guests serve themselves at a buffet or salad bar
  norestroom has seats, no customer restroom, and opened before 2004
  all        every food business
The federal job-discrimination poster binds employers of 15 or more, but the state's own list tells every employer to hang it, so we do.
`files` are the agency's own PDFs, by language. No files: we make the sign, in the words the law gives.
"""
DIR = "https://www.dir.ca.gov"
CRD = "https://calcivilrights.ca.gov/wp-content/uploads/sites/32"
DOL = "https://www.dol.gov/sites/dolgov/files"
EDD = "https://edd.ca.gov/siteassets/files/pdf_pub_ctr"
EEO = "https://www.eeoc.gov/sites/default/files"
OAG = "https://oag.ca.gov/sites/all/files/agweb/pdfs/ht"
KYR = DIR + "/dlse/Know-Your-Rights-Notice/Know-Your-Rights-Notice-"

SIGNS = [
 # ---- where the crew sees it -------------------------------------------------------------------------------------
 dict(id="ca-mw", place="crew", need="staff", agency="California Department of Industrial Relations", law="Labor Code 1183(d)",
      page=DIR + "/wpnodb.html", files=dict(en=DIR + "/IWC/MW-2027.pdf", es=DIR + "/IWC/MW-2027-Spanish.pdf", zh=DIR + "/IWC/MW-2027-Simplified-Chinese.pdf",
        hant=DIR + "/IWC/MW-2027-Traditional-Chinese.pdf", vi=DIR + "/IWC/MW-2027-Vietnamese.pdf", ko=DIR + "/IWC/MW-2027-Korean.pdf", tl=DIR + "/IWC/MW-2027-Tagalog.pdf")),
 dict(id="ca-wo5", place="crew", need="staff", agency="California Department of Industrial Relations", law="Labor Code 1183(d)",
      page=DIR + "/wpnodb.html", files=dict(en=DIR + "/IWC/IWCArticle05.pdf")),
 dict(id="ca-ff", place="crew", need="chain60", agency="California Department of Industrial Relations", law="Labor Code 1183(d)",
      page=DIR + "/dlse/Fast-Food-Minimum-Wage-FAQ.htm", files=dict(en=DIR + "/iwc/MW-2024-FF-SUPPLEMENT.pdf")),
 dict(id="ca-psl", place="crew", need="staff", agency="California Labor Commissioner", law="Labor Code 247",
      page=DIR + "/wpnodb.html", files=dict(
        en=DIR + "/DLSE/Publications/Paid_Sick_Days_Poster_Template_(11_2014).pdf", es=DIR + "/dlse/publications/Spanish-Paid-Sick-Leave-poster.pdf",
        zh=DIR + "/dlse/publications/Chinese-Simplified-Paid-Sick-Leave-poster.pdf", ko=DIR + "/dlse/publications/Korean-Paid-Sick-Leave-poster.pdf",
        tl=DIR + "/dlse/publications/Tagalog-Paid-Sick-Leave-poster.pdf", vi=DIR + "/dlse/publications/Vietnamese_Paid_Sick_Leave%20poster.pdf")),
 dict(id="ca-payday", place="crew", need="staff", agency="California Labor Commissioner", law="Labor Code 207",
      page=DIR + "/wpnodb.html", files=dict(en=DIR + "/dlse/PaydayNotice.pdf")),
 dict(id="ca-safety", place="crew", need="staff", agency="Cal/OSHA", law="Title 8, section 340",
      page=DIR + "/wpnodb.html", files=dict(en=DIR + "/dosh/dosh_publications/shpstreng012000.pdf", es=DIR + "/dosh/dosh_publications/Spanish/shpstrspanish012000.pdf")),
 dict(id="ca-emergency", place="crew", need="staff", agency="Cal/OSHA", law="Title 8, section 1512(e)",
      page=DIR + "/wpnodb.html", files=dict(en=DIR + "/dosh/dosh_publications/s500pstr.pdf")),
 dict(id="ca-chem", place="crew", need="chem", agency="Cal/OSHA", law="Title 8, section 3204",
      page=DIR + "/wpnodb.html", files=dict(en=DIR + "/dosh/dosh_publications/Access_En.pdf", es=DIR + "/dosh/dosh_publications/Access_Sp.pdf")),
 dict(id="ca-injury", place="crew", need="staff", agency="California Division of Workers' Compensation", law="Labor Code 3550",
      page=DIR + "/wpnodb.html", files=dict(en=DIR + "/dwc/NoticePoster.pdf")),
 dict(id="ca-whistle", place="crew", need="staff", agency="California Labor Commissioner", law="Labor Code 1102.8",
      page=DIR + "/wpnodb.html", files=dict(en=DIR + "/dlse/WhistleblowersNotice.pdf", es=DIR + "/dlse/whistleblowersnotice-Spanish.pdf")),
 dict(id="crd-work", place="crew", need="staff", agency="California Civil Rights Department", law="Government Code 12950(a)(1)",
      page="https://calcivilrights.ca.gov/posters/", files=dict(
        en=CRD + "/2023/01/Workplace-Discrimination-Poster_ENG.pdf", es=CRD + "/2023/02/Workplace-Discrimination-Poster_SP.pdf", zh=CRD + "/2024/02/Workplace-Discrimination-Poster-CH.pdf",
        ko=CRD + "/2023/12/Workplace-Discrimination-Poster_KO.pdf", tl=CRD + "/2024/01/Workplace-Discrimination-Poster_TL.pdf", vi=CRD + "/2023/12/Workplace-Discrimination-Poster_VT.pdf")),
 dict(id="crd-trans", place="crew", need="staff", agency="California Civil Rights Department", law="Government Code 12950(a)(2)",
      page="https://calcivilrights.ca.gov/posters/", files={k: CRD + "/" + v for k, v in dict(
        en="2022/11/The-Rights-of-Employees-who-are-Transgender-or-Gender-Nonconforming-Poster_ENG.pdf", es="2023/02/The-Rights-of-Employees-who-are-Transgender-or-Gender-Nonconforming-Poster_SP.pdf",
        zh="2024/04/The-Rights-of-Employees-who-are-Transgender-or-Gender-Nonconforming-Poster_CH.pdf", ko="2024/04/The-Rights-of-Employees-who-are-Transgender-or-Gender-Nonconforming-Poster_KO.pdf",
        tl="2024/04/The-Rights-of-Employees-who-are-Transgender-or-Gender-Nonconforming-Poster_TL.pdf", vi="2024/04/The-Rights-of-Employees-who-are-Transgender-or-Gender-Nonconforming-Poster_VI.pdf").items()}),
 dict(id="crd-leave", place="crew", need="staff5", agency="California Civil Rights Department", law="Title 2, section 11095",
      page="https://calcivilrights.ca.gov/posters/", files={k: CRD + "/" + v for k, v in dict(
        en="2023/01/CFRA-and-Pregnancy-Leave_ENG.pdf", es="2022/09/CFRA-and-Pregnancy-Leave_SP.pdf", zh="2024/03/CFRA-and-Pregnancy-Leave_CH.pdf",
        ko="2024/03/CFRA-and-Pregnancy-Leave_K.pdf", tl="2024/03/CFRA-and-Pregnancy-Leave_TG.pdf", vi="2024/03/CFRA-and-Pregnancy-Leave_VT.pdf").items()}),
 dict(id="crd-preg", place="crew", need="staff5", agency="California Civil Rights Department", law="Title 2, section 11049",
      page="https://calcivilrights.ca.gov/posters/", files={k: CRD + "/" + v for k, v in dict(
        en="2023/01/Your-Rights-and-Obligations-as-a-Pregnant-Employee_ENG.pdf", es="2023/02/Your-Rights-and-Obligations-as-a-Pregnant-Employee_SP.pdf",
        zh="2024/04/Your-Rights-and-Obligations-as-a-Pregnant-Employee_CH.pdf", ko="2024/04/Your-Rights-and-Obligations-as-a-Pregnant-Employee_KO.pdf",
        tl="2024/04/Your-Rights-and-Obligations-as-a-Pregnant-Employee_TG.pdf", vi="2024/04/Your-Rights-and-Obligations-as-a-Pregnant-Employee_VI.pdf").items()}),
 dict(id="edd", place="crew", need="staff", agency="California Employment Development Department", law="Unemployment Insurance Code 1089",
      page=DIR + "/wpnodb.html", files=dict(en=EDD + "/de1857a.pdf", es=EDD + "/de1857as.pdf", vi=EDD + "/de1857av.pdf", ko=EDD + "/de1857ak.pdf", tl=EDD + "/de1857at.pdf")),
 dict(id="us-mw", place="crew", need="staff", agency="US Department of Labor", law="29 CFR 516.4",
      page="https://www.dol.gov/agencies/whd/posters/flsa", files=dict(
        en=DOL + "/WHD/legacy/files/minwagep.pdf", es=DOL + "/WHD/legacy/files/minwagespP.pdf", zh=DOL + "/WHD/legacy/files/minwageChi.pdf",
        ko=DOL + "/WHD/legacy/files/minwageKorean.pdf", vi=DOL + "/WHD/legacy/files/minwageViet.pdf")),
 dict(id="us-lie", place="crew", need="staff", agency="US Department of Labor", law="29 CFR 801.6",
      page="https://www.dol.gov/agencies/whd/posters/employee-polygraph-protection-act", files=dict(en=DOL + "/WHD/legacy/files/eppac.pdf", es=DOL + "/WHD/legacy/files/eppaspan.pdf")),
 dict(id="us-userra", place="crew", need="staff", agency="US Department of Labor", law="38 USC 4334",
      page="https://www.dol.gov/agencies/vets/programs/userra/poster", files=dict(en=DOL + "/VETS/files/USERRA-Poster.pdf", es=DOL + "/VETS/files/USERRA-Poster-Spanish-Language.pdf")),
 dict(id="us-eeoc", place="crew", need="staff", agency="US Equal Employment Opportunity Commission", law="29 CFR 1601.30",
      page="https://www.eeoc.gov/poster", files=dict(
        en=EEO + "/2023-06/22-088_EEOC_KnowYourRights6.12.pdf", es=EEO + "/2023-06/22-088_EEOC_KnowYourRightsSp6.12.pdf",
        zh=EEO + "/2023-09/22-088_EEOC_KnowYourRights%20-%20Simplified%20Chinese.pdf", hant=EEO + "/2023-09/22-088_EEOC_KnowYourRights6.27%20-%20Chinese%20Traditional.pdf",
        ko=EEO + "/2023-09/22-088_EEOC_KnowYourRights6.12%20-%20Korean.pdf", tl=EEO + "/2023-09/22-088_EEOC_KnowYourRights%20-%20Tagalog.pdf",
        vi=EEO + "/2023-09/22-088_EEOC_KnowYourRights6.12%20-%20Vietnamese.pdf")),
 dict(id="us-fmla", place="crew", need="staff50", agency="US Department of Labor", law="29 CFR 825.300",
      page="https://www.dol.gov/agencies/whd/posters/fmla", files=dict(en=DOL + "/WHD/legacy/files/fmlaen.pdf", es=DOL + "/WHD/legacy/files/fmlasp.pdf")),
 # ---- every hand sink ---------------------------------------------------------------------------------------------
 dict(id="wash", place="sink", need="all", agency="California Retail Food Code", law="Health and Safety Code 113953.5",
      page="https://california.public.law/codes/health_and_safety_code_section_113953.5", files={}),
 # ---- the kitchen -------------------------------------------------------------------------------------------------
 dict(id="smoke-back", place="kitchen", need="all", agency="California Retail Food Code", law="Health and Safety Code 113978",
      page="https://california.public.law/codes/health_and_safety_code_section_113978", files={}),
 # ---- where guests come in ----------------------------------------------------------------------------------------
 dict(id="smoke", place="door", need="all", agency="California Labor Code", law="Labor Code 6404.5(d)(1)(A)",
      page="https://california.public.law/codes/labor_code_section_6404.5", files={}),
 dict(id="report", place="guest", need="all", agency="California Retail Food Code", law="Health and Safety Code 113725.1",
      page="https://california.public.law/codes/health_and_safety_code_section_113725.1", files={}),
 dict(id="p65-food", place="door", need="staff10", agency="California Office of Environmental Health Hazard Assessment", law="Title 27, sections 25607.5 and 25607.6",
      page="https://www.law.cornell.edu/regulations/california/27-CCR-25607.6", files={}),
 dict(id="raw", place="guest", need="raw", agency="California Retail Food Code", law="Health and Safety Code 114093",
      page="https://california.public.law/codes/health_and_safety_code_section_114093", files={}),
 dict(id="buffet", place="guest", need="buffet", agency="California Retail Food Code", law="Health and Safety Code 114075(c)",
      page="https://california.public.law/codes/health_and_safety_code_section_114075", files={}),
 dict(id="norestroom", place="guest", need="norestroom", agency="California Retail Food Code", law="Health and Safety Code 114276(f)",
      page="https://california.public.law/codes/health_and_safety_code_section_114276", files={}),
 # ---- the bar -----------------------------------------------------------------------------------------------------
 dict(id="p65-drink", place="bar", need="alcohol+staff10", agency="California Office of Environmental Health Hazard Assessment", law="Title 27, sections 25607.3 and 25607.4",
      page="https://www.law.cornell.edu/regulations/california/27-CCR-25607.4", files={}),
 dict(id="under21", place="bar", need="bar21", agency="California Department of Alcoholic Beverage Control", law="Title 4, section 107",
      page="https://www.law.cornell.edu/regulations/california/4-CCR-107", files={}),
 dict(id="traffick", place="bar", need="bar21", agency="California Department of Justice", law="Civil Code 52.6",
      page="https://oag.ca.gov/human-trafficking/model-notice", files=dict(
        en=OAG + "/HTPoster_ENG.pdf", es=OAG + "/HTPoster_SP.pdf", zh=OAG + "/HTPoster_SCH.pdf", hant=OAG + "/HTPoster_TCH.pdf", ko=OAG + "/HTPoster_KO.pdf", tl=OAG + "/HTPoster_TAG.pdf", vi=OAG + "/HTPoster_VT.pdf")),
 # ---- not on the wall: one copy for each worker -------------------------------------------------------------------
 dict(id="rights", place="hand", need="staff", agency="California Labor Commissioner", law="Labor Code 1553",
      page=DIR + "/wpnodb.html", files=dict(en=KYR + "English.pdf", es=KYR + "Spanish.pdf", zh=KYR + "Chinese-simple.pdf", hant=KYR + "Chinese-Trad.pdf",
        ko=KYR + "Korean.pdf", tl=KYR + "Tagalog.pdf", vi=KYR + "Vietnamese.pdf")),
 dict(id="harass", place="hand", need="staff", agency="California Civil Rights Department", law="Government Code 12950(b)",
      page="https://calcivilrights.ca.gov/posters/", files={k: CRD + "/" + v for k, v in dict(
        en="2022/12/Sexual-Harassment-Poster_ENG.pdf", es="2022/12/Sexual-Harassment-Poster_SP.pdf", zh="2022/12/Sexual-Harassment-Poster_CH.pdf",
        ko="2022/12/Sexual-Harassment-Poster_K.pdf", tl="2022/12/Sexual-Harassment-Poster_TG.pdf", vi="2022/12/Sexual-Harassment-Poster_VT.pdf").items()}),
 dict(id="survivor", place="hand", need="staff", agency="California Civil Rights Department", law="Government Code 12945.8",
      page="https://calcivilrights.ca.gov/posters/", files={k: CRD + "/2025/07/Survivors-Right-to-Time-Off_" + v + "-B.pdf" for k, v in dict(
        en="English", es="Spanish", zh="Chinese", ko="Korean", tl="Tagalog", vi="Vietnamese").items()}),
]
LANGS = dict(en="English", es="Español", zh="简体中文", hant="繁體中文", vi="Tiếng Việt", ko="한국어", tl="Tagalog")
