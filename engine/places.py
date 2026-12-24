"""California cities and counties with a minimum wage of their own, and the official notice each one gives employers.

Rates: UC Berkeley Labor Center, Inventory of US City and County Minimum Wage Ordinances, read December 23, 2026, and checked against
each city's own notice where we have it (library.py looks for the rate inside the file). `files` keys are language codes; `multi` is one
file that already carries several languages. `more` holds the city's other required notices, each with its own `need`. No files: the city's site refuses downloads by a program, so the pack prints a page with the
rate, a QR code and the address of the city's own notice.
"""
LA = "https://wagesla.lacity.gov/sites/g/files/wph1941/files/2026-04"
SM = "https://www.santamonica.gov/media/Minimum_Wage/Notifications/26-27%20Notices/2026-27_Notification_"
AL = "https://www.alamedaca.gov/files/assets/public/v/1/departments/alameda/econ-dev-amp-comm-services/business/minimum-wage/2026-min-wage/2026-notice-"
CU = "https://www.cupertino.gov/files/assets/city/v/2/departments/documents/economic-development/official-notice-"
OK = "https://www.oaklandca.gov/files/assets/city/v/1/workplace-employment-standards/documents/download-posters/"
SS = "https://www.ssfca.gov/files/assets/public/v/1/city-manager/documents/local-minimum-wage/"
MI = "https://www.milpitas.gov/DocumentCenter/View/"
EC = "http://www.elcerrito.gov/DocumentCenter/View/"
DC = "https://www.dalycity.org/DocumentCenter/View/"

SF = "https://media.api.sf.gov/documents/"
SD = "https://www.sandiego.gov/sites/default/files/"
SC = "https://www.cityofsancarlos.org/Document%20Center/Business/Minimum%20Wage/2027_Official%20Notice"
FC = "https://bca.lacity.gov/"
LC = "https://dcba.lacounty.gov/wp-content/uploads/"
EM = "https://www.emeryville.org/files/assets/city/v/1/"
EW = EM + "development/documents/"
BK = "https://berkeleyca.gov/sites/default/files/documents/Fair%20Workweek%20Public%20Notice_City%20of%20"

# "Chinese" files are filed by the script they are really printed in, checked character by character: zh Simplified, hant Traditional.
PLACES = [
 dict(id="alameda", name="Alameda", rate="17.76", since="2026-07-01", page="https://www.alamedaca.gov/Departments/Community-Development/Minimum-Wage",
      find=dict(index="https://www.alamedaca.gov/Departments/Community-Development/Minimum-Wage", en=r"^2026 English", zh=r"^2026 Chinese", ko=r"^2026 Korean", es=r"^2026 Spanish", tl=r"^2026 Tagalog", vi=r"^2026 Vietnamese")),
 dict(id="belmont", name="Belmont", rate="19.60", since="2027-01-01", page="https://www.belmont.gov/our-city/frequently-asked-questions/mmwage"),
 dict(id="berkeley", name="Berkeley", rate="19.61", since="2026-07-01", page="https://berkeleyca.gov/doing-business/operating-berkeley/workforce-standards-and-enforcement",
      files=dict(en="https://berkeleyca.gov/sites/default/files/2026-04/MinimumWagePublicNotice-July2026-English-ADA_0.pdf", zh="https://berkeleyca.gov/sites/default/files/2026-04/MinimumWagePublicNotice-July2026-SimplifiedChinese-ADA_0.pdf", es="https://berkeleyca.gov/sites/default/files/2026-04/MinimumWagePublicNotice-July2026-Spanish-ADA_0.pdf"),
      more=[dict(id="berkeley-hours", need="berkeley-group", law="Berkeley Municipal Code 13.102", files=dict(en=BK + "Berkeley_January%202024%20%28English%29.pdf", hant=BK + "Berkeley_January%202024%20%28Simplified%20Chinese%29.pdf", es=BK + "Berkleey_January%202024%20%28Spanish%29.pdf"))]),
 dict(id="burlingame", name="Burlingame", rate="18.47", since="2027-01-01", page="https://burlingame.org/307/Minimum-Wage-Information", files=dict(multi="https://burlingame.org/DocumentCenter/View/10316")),
 dict(id="cupertino", name="Cupertino", rate="19.25", since="2027-01-01", page="https://www.cupertino.gov/", files=dict(en=CU + "english-2027-final.pdf", hant=CU + "chinese-2027-final.pdf", es=CU + "spanish-2027-final.pdf")),
 dict(id="daly-city", name="Daly City", rate="18.10", since="2027-01-01", page="https://www.dalycity.org/388/Minimum-Wage",
      files=dict(en=DC + "13889/2027-Minimum-Wage-Poster_English", es=DC + "13890/2027-Minimum-Wage-Poster_Spanish", tl=DC + "13891/2027-Minimum-Wage-Poster_Tagalog", zh=DC + "13888/2027-Minimum-Wage-Poster_Chinese")),
 dict(id="east-palo-alto", name="East Palo Alto", rate="18.50", since="2027-01-01", page="https://www.cityofepa.org/econdev/page/local-minimum-wage",
      files=dict(en="https://www.cityofepa.org/sites/default/files/fileattachments/community_amp_economic_development/page/13291/local_minimum_wage_notice_-_2027.pdf")),
 dict(id="el-cerrito", name="El Cerrito", rate="19.36", since="2027-01-01", page="http://www.elcerrito.gov/940/Minimum-Wage-Ordinance",
      files=dict(en=EC + "24099/2027-EC---Minimum-Wage-Notice---English", zh=EC + "24100/2027-EC---Minimum-Wage-Notice---Simp-Chinese", hant=EC + "24097/2027-EC---Minimum-Wage-Notice---Trad-CHINESE", es=EC + "24096/2027-EC---Minimum-Wage-Notice---Spanish")),
 dict(id="emeryville", name="Emeryville", rate="20.34", since="2026-07-01", page="https://www.emeryville.org/Services/Business/Labor-Standards/Minimum-Wage-Ordinance",
      files=dict(en=EM + "2026-mwo-psl-workplace-poster-2025-english-11x17.pdf", zh=EM + "2026-mwo-psl-workplace-poster-2026-english-11x17_ch.pdf", es=EM + "2026-mwo-psl-workplace-poster-2026-english-11x17_es.pdf"),
      more=[dict(id="emeryville-service", need="staff", law="Emeryville Municipal Code 5-37.04", files=dict(en=EW + "notices-and-posters/mandatory-bulletins/service-charge-poster-rev-061915-english_201506221256406941.pdf",
                   zh=EW + "notices-and-posters/mandatory-bulletins/workplace-hospitality-poster-chinese-service-charge.pdf", es=EW + "notices-and-posters/mandatory-bulletins/workplace-hospitality-poster-spanish-062415.pdf")),
            dict(id="emeryville-hours", need="emeryville-fastfood", law="Emeryville Fair Workweek Ordinance", files=dict(en=EW + "fair-workweek-ordinance/fair-work-week-poster.pdf", zh=EW + "fair-workweek-ordinance/2017-fww-poster-mandarin_final.pdf", es=EW + "fair-workweek-ordinance/2017-fww-poster-spanish_final.pdf")),
            dict(id="emeryville-notice", need="staff", place="hand", law="Emeryville Municipal Code 5-37", files=dict(en=EM + "2026-business-official-notice-english.pdf", zh=EM + "2026-business-official-notice-english_ch.pdf", es=EM + "2026-business-official-notice-english_es.pdf"))]),
 dict(id="foster-city", name="Foster City", rate="18.36", since="2027-01-01", page="https://www.fostercity.org/citymanager/page/city-foster-city-minimum-wage-ordinance",
      files=dict(multi="https://www.fostercity.org/DocumentCenter/View/5655/City-of-Foster-City---Minimum-Wage---Official-Notice-English-Spanish-Chinese-and-Tagalogpdf")),
 dict(id="fremont", name="Fremont", rate="18.05", since="2026-07-01", page="https://www.fremont.gov/business/minimum-wage"),
 dict(id="half-moon-bay", name="Half Moon Bay", rate="18.51", since="2027-01-01", page="https://www.halfmoonbay.gov/659/Minimum-Wage", files=dict(en="https://www.halfmoonbay.gov/DocumentCenter/View/8167")),
 dict(id="hayward", name="Hayward", rate="18.39", small="17.40", since="2027-01-01", page="https://www.hayward-ca.gov/local-minimum-wage",
      files=dict(en="https://www.hayward-ca.gov/sites/default/files/2026-10/CMO-ED-Official-bulletin-English-2701.pdf", zh="https://www.hayward-ca.gov/sites/default/files/2026-10/CMO-ED-Official-bulletin-Chinese-2701.pdf", es="https://www.hayward-ca.gov/sites/default/files/2026-10/CMO-ED-Official-bulletin-Spanish-2701.pdf")),
 dict(id="los-altos", name="Los Altos", rate="19.25", since="2027-01-01", page="https://www.losaltosca.gov/511/Minimum-Wage"),
 dict(id="los-angeles", name="Los Angeles", rate="18.42", since="2026-07-01", page="https://wagesla.lacity.gov/",
      files=dict(en=LA + "/MWO-Notice-2026%208x11%20-%20English%20ADA260304.pdf", es=LA + "/MWO-Poster-2026%208x11%20-%20Spanish_ADA.pdf", zh=LA + "/MWO%20Notice%202026%208x11%20-%20Chinese%20%28S%29%20ADA_0.pdf", hant=LA + "/MWO%20Notice%202026%208x11%20-%20Chinese%20%28T%29%20ADA_0.pdf",
                 vi=LA + "/MWO%20Notice%202026%208x11%20-%20Vietnamese%20ADA.pdf", tl=LA + "/MWO%20Notice%202026%208x11%20-%20Tagalog%20ADA.pdf", ko=LA + "/MWO%20Notice%202026%208x11%20-%20Korean%20ADA_0.pdf"),
      more=[dict(id="la-chance", need="staff10", law="Los Angeles Municipal Code 189", files=dict(en=FC + "Uploads/fciho/FCIHO%20Notice%20to%20Applicants%20for%20Private%20Employers%20-%20English%20ADA%20Final.pdf",
                   es=FC + "Uploads/fciho/FCIHO%20Notice%20to%20Applicants%20for%20Private%20Employers%20-%20Spanish%20ADA%20Final.pdf", zh=FC + "sites/default/files/basic_page/fciho-notice-to-applicants-01.23.24-chinese-sim-ada.pdf",
                   hant=FC + "sites/default/files/basic_page/fciho-notice-to-applicants-01.23.24-chinese-tra_ada.pdf", ko=FC + "sites/default/files/basic_page/fciho-notice-to-applicants-01.23.24-korean_ada.pdf", tl=FC + "sites/default/files/basic_page/fciho-notice-to-applicants-01.23.24-tagalog_ada.pdf"))]),
 dict(id="la-county", name="Los Angeles County, outside any city", rate="18.47", since="2026-07-01", page="https://dcba.lacounty.gov/minimum-wage/",
      files=dict(en="https://dcba.lacounty.gov/wp-content/uploads/2026/06/DCBA_Minimum-Wage-Poster_July-1-2026_June-30-2027_English.pdf"),
      more=[dict(id="la-county-chance", need="staff5", law="Los Angeles County Code 8.300", files=dict(en=LC + "2024/08/FCOE-Official-Notice-Eng-Final-8.30.2024.pdf", es=LC + "2024/12/2024-12-Fair-Chance-Ordinance-Posting-SPANISH.pdf"))]),
 dict(id="malibu", name="Malibu", rate="17.91", since="2026-07-01", page="https://www.malibucity.org/793/Minimum-Wage", files=dict(en="https://www.malibucity.org/DocumentCenter/View/37066/2026-Minimum-Wage-Poster")),
 dict(id="menlo-park", name="Menlo Park", rate="18.05", since="2027-01-01", page="https://menlopark.gov/Government/Departments/City-Managers-Office/Economic-development",
      files=dict(en="https://www.menlopark.gov/files/sharedassets/public/v/1/city-managers-office/documents/2027-local-minimum-wage-notice-for-employers-to-post.pdf")),
 dict(id="milpitas", name="Milpitas", rate="18.50", since="2026-07-01", page="https://www.milpitas.gov/688/Minimum-Wage",
      files=dict(en=MI + "9903/02-OfficialNotice---July-2026-English", zh=MI + "9904/02CH-OfficialNotice---July-2026-Chinese", ko=MI + "9905/02KR-OfficIalNotice---July-2026-Korean", es=MI + "9900/02SP-OfficialNotice---July-2026-Spanish",
                 tl=MI + "9901/02TA-OfficialNotice---July-2026-Tagalog", vi=MI + "9902/02VI-OfficialNotice---July-2026-Vietnamese")),
 dict(id="mountain-view", name="Mountain View", rate="20.25", since="2027-01-01", page="https://econdev.mountainview.gov/resources/city-minimum-wage"),
 dict(id="novato", name="Novato", rate="17.97", small="17.40", since="2027-01-01", page="https://www.novato.org/business/novato-minimum-wage"),
 dict(id="oakland", name="Oakland", rate="17.85", since="2027-01-01", page="https://www.oaklandca.gov/Government/Departments/Workplace-Employment-Standards/Download-Minimum-Wage-and-Hotel-Wage-Posters",
      files=dict(en=OK + "minwage_measureff_english_posterset_2027.pdf", es=OK + "city-of-oakland-minimum-wage-ordinance_es.pdf", hant=OK + "city-of-oakland-minimum-wage-ordinance_ch.pdf", vi=OK + "city-of-oakland-minimum-wage-ordinance-_-vm.pdf")),
 dict(id="palo-alto", name="Palo Alto", rate="19.25", since="2027-01-01", page="https://www.paloalto.gov/Business/Minimum-Wage",
      files=dict(en="https://www.paloalto.gov/files/assets/public/v/1/administrative-services/minimum-wage/2027/minimum-wage-notice-and-flyer.pdf", es="https://www.paloalto.gov/files/assets/public/v/1/administrative-services/minimum-wage/2027/minimum-wage-notice-and-flyer_spanish.pdf")),
 dict(id="pasadena", name="Pasadena", rate="18.57", since="2026-07-01", page="https://www.cityofpasadena.net/planning/code-compliance/minimum-wage-ordinance/",
      files=dict(en="https://www.cityofpasadena.net/planning/wp-content/uploads/sites/30/OFFICIAL-NOTICE-EFFECTIVE-JULY-1-2026-ENGLISH.pdf", es="https://www.cityofpasadena.net/planning/wp-content/uploads/sites/30/OFFICIAL-NOTICE-EFFECTIVE-JULY-1-2026-SPANISH.pdf")),
 dict(id="petaluma", name="Petaluma", rate="18.93", since="2027-01-01", page="https://cityofpetaluma.org/minimum-wage/"),
 dict(id="redwood-city", name="Redwood City", rate="19.30", since="2027-01-01", page="https://www.redwoodcity.org/departments/city-manager/city-manager-s-initiatives/local-minimum-wage-ordinance"),
 dict(id="richmond", name="Richmond", rate="19.61", since="2027-01-01", page="https://www.ci.richmond.ca.us/2615/Minimum-Wage-Ordinance", files=dict(en="https://www.ci.richmond.ca.us/DocumentCenter/View/82116", es="https://www.ci.richmond.ca.us/DocumentCenter/View/82117")),
 dict(id="san-carlos", name="San Carlos", rate="18.35", since="2027-01-01", page="https://www.cityofsancarlos.org/business/minimum_wage.php", files=dict(en=SC + ".pdf", es=SC + "_Spanish.pdf", hant=SC + "_Traditional%20Chinese.pdf")),
 dict(id="san-diego", name="San Diego", rate="18.35", since="2027-01-01", page="https://www.sandiego.gov/olse/minimum-wage/earned-sick-leave", files=dict(multi=SD + "2026-09/2027-minimum-wage-notice-5-languages-sept-2026.pdf"),
      more=[dict(id="san-diego-sick", need="staff", law="San Diego Municipal Code, Chapter 3, Article 9, Division 1", files=dict(en=SD + "esl_notice_english.pdf", es=SD + "esl_notice_spanish.pdf", hant=SD + "esl_notice_chinese.pdf", vi=SD + "esl_notice_vietnamese.pdf", tl=SD + "esl_notice_tagalog.pdf"))]),
 dict(id="san-francisco", name="San Francisco", rate="19.61", since="2026-07-01", page="https://www.sf.gov/labor-law-posters/", files=dict(multi=SF + "2025_MWO_poster_June2025_DLZ5u8Y.pdf"),
      more=[dict(id="sf-sick", need="staff", law="San Francisco Paid Sick Leave Ordinance", files=dict(multi=SF + "2025_Paid_Sick_Leave_poster_June2025.pdf")),
            dict(id="sf-parity", need="staff", law="San Francisco Parity in Pay Ordinance", files=dict(multi=SF + "Parity_in_Pay_Poster_November2025.pdf")),
            dict(id="sf-chance", need="staff5", law="San Francisco Fair Chance Ordinance", files=dict(multi=SF + "FCO_Poster_2026_Aug2026_WrkIPhX.pdf")),
            dict(id="sf-health", need="staff20", law="San Francisco Health Care Security Ordinance", files=dict(multi=SF + "2027_HCSO_Poster_Dec2026_x023guz.pdf")),
            dict(id="sf-parent", need="staff20", law="San Francisco Paid Parental Leave Ordinance", files=dict(multi=SF + "PPLO_poster_Jan2027_ch0H649.pdf")),
            dict(id="sf-family", need="staff20", law="San Francisco Family Friendly Workplace Ordinance", files=dict(multi=SF + "Family_Friendly_Workplace_Poster_Jan_2026_dqFw3rH.pdf")),
            dict(id="sf-military", need="staff100", law="San Francisco Military Leave Pay Protection Act", files=dict(en=SF + "MLPPA_Poster_May2023_0_tC3NokE.pdf")),
            dict(id="sf-emergency", need="staff100", law="San Francisco Public Health Emergency Leave Ordinance", files=dict(multi=SF + "Public20Health20Emergency20Leave20Poster207.2022_2Co7f4Y.pdf")),
            dict(id="sf-chain", need="sf-chain", law="San Francisco Formula Retail Employee Rights Ordinances", files=dict(multi=SF + "FRERO_Poster_2016_04_06_O5E4bRd.pdf"))]),
 dict(id="san-jose", name="San Jose", rate="19.00", since="2027-01-01", page="https://www.sanjoseca.gov/your-government/departments-offices/public-works/labor-compliance/minimum-wage-ordinance"),
 dict(id="san-mateo", name="San Mateo", rate="19.25", since="2027-01-01", page="https://www.cityofsanmateo.org/3278/Minimum-Wage", files=dict(multi="https://www.cityofsanmateo.org/DocumentCenter/View/107359")),
 dict(id="san-mateo-county", name="San Mateo County, outside any city", rate="18.58", since="2027-01-01", page="https://www.smcgov.org/ceo/unincorporated-minimum-wage", files=dict(multi="https://www.smcgov.org/sites/default/files/2026-10/2027%20County%20Minimum%20Wage%20Notice_All%20Languages.pdf")),
 dict(id="santa-clara", name="Santa Clara", rate="19.25", since="2027-01-01", page="https://www.santaclaraca.gov/our-city/government/governance/city-initiatives/minimum-wage-ordinance"),
 dict(id="santa-monica", name="Santa Monica", rate="18.47", since="2026-07-01", page="https://www.santamonica.gov/minimum-wage",
      files=dict(en=SM + "English%202026-06-09.pdf", es=SM + "Spanish%202026-06-09.pdf", zh=SM + "Simplified_Chinese.pdf", hant=SM + "Traditional_Chinese.pdf", tl=SM + "Tagalog.pdf", ko=SM + "Korean.pdf", vi=SM + "Vietnamese.pdf")),
 dict(id="santa-rosa", name="Santa Rosa", rate="18.83", since="2027-01-01", page="https://srcity.org/3164/Minimum-Wage"),
 dict(id="south-san-francisco", name="South San Francisco", rate="18.75", since="2027-01-01", page="https://www.ssfca.gov/Departments/City-Manager/Local-Minimum-Wage",
      files=dict(en=SS + "8.5_-x-11_-english.pdf", es=SS + "8.5-x-11-spanish.pdf", hant=SS + "8.5_-x-11_-chi.pdf", tl=SS + "8.5_-x-11_-tagolog.pdf")),
 dict(id="sonoma", name="Sonoma", rate="19.10", small="17.97", since="2027-01-01", page="https://www.sonomacity.org/wages/",
      find=dict(index="https://www.sonomacity.org/documents/2027-minimum-wage-poster-english/", en=r"^Download", index_es="https://www.sonomacity.org/documents/2027-minimum-wage-poster-spanish/", es=r"^Download")),
 dict(id="sunnyvale", name="Sunnyvale", rate="20.05", since="2027-01-01", page="https://www.sunnyvale.ca.gov/business-and-development/your-business-center/minimum-wage"),
 dict(id="west-hollywood", name="West Hollywood", rate="20.94", since="2027-01-01", page="https://www.weho.org/business/operate-your-business/minimum-wage"),
]
