# Brand-wall logos: where each came from

Every logo on the Customers page's brand wall (`BR` in site/customers.html) has a row here, and so does every logo it
added to the Partners wall (`PT`) and the government lists (`GW`, `GH`). `npm run test:seo` fails a wall logo
without one. The rule (docs/LESSONS.md, 2026-12-04 and 2026-12-06): a wall logo comes from the brand's own current site, its
header file or the mark inside the page, fetched in the browser and checked by SHA-256 against the page's own copy at copy time.
Wikimedia Commons only when the brand's site has none we can reach or none usable, and then checked against what the brand
shows today; the row says which. Each wall file embeds its source unchanged and names it in a comment; where white parts
sit inside a shape, an SVG filter knocks them out so the wall's one-ink filter keeps them.

## Recorded (2026-12-06)

| File | Brand | Source | SHA-256 of the source | How |
| --- | --- | --- | --- | --- |
| `/logos/brands/asml.svg` | ASML | https://www.asml.com/images/icons/asml-logo.svg (symbol #logo) | `8f0586bb792efce6e216d913fd8e9b8bf69f549d0c929555bf08b7b59c9ce44d` | brand site |
| `/logos/brands/sap.svg` | SAP | https://www.sap.com/dam/application/shared/logos/sap-logo-svg.svg/sap-logo-svg.svg | `f1d179ede6a6293481f6276b8ea23bb4387a0f348750a6415cf7da089085bb18` | brand site; redrawn from it on 2026-12-26 with the white letters cut out of the shape instead of by a filter, its own gradient kept |
| `/logos/brands/dole.png` | Dole | https://www.dole.com/themes/custom/circle_dot/src/img/logo@2x.webp (one ink derived: colour and solid dark are ink, white and the drop shadow are not) | `3fb4f13ee85ad44a92ad6af35d9b3934e4fb59eb38d17ca3cd811f366dbbd382` | brand site, derived |
| `/logos/brands/itau-unibanco.svg` | Itaú Unibanco | https://www.itau.com.br/media/dam/m/59ca6000bfbf59d6/original/ITAU_LOGO_HEX_48X48.png (600 x 600) | `0fb00a532cc5a13996d70e221efb7e158157c7f202d62f9dc37ac1a0dda46eaf` | brand site |
| `/logos/brands/ambev.svg` | Ambev | https://www.ambev.com.br/sites/g/files/wnfebl12286/files/styles/webp/public/2025-01/logo-grid2.png.webp?itok=7WEcJSVi (ambev.com.br's age gate; white, drawn dark by the wall) | `2a403ed250e4dfe160da0e352ef65289ab620032b9b8503020d875334c81fabd` | brand site |
| `/logos/brands/bnp-paribas.svg` | BNP Paribas | https://cdn-group.bnpparibas.com/build/images/logo-bnp.svg | `ee5906a33a8cc2b8e11f95b29fe45ea9d19d7c8744012ec292d527abc2e62e1f` | brand site |
| `/logos/brands/santander.svg` | Banco Santander | https://www.santander.com/content/dam/santander-com/images/Santander_Logo.svg (footer, white lockup) | `8049a2e59856f2c2d4680e725e82e25871dd55a0d5be0f39433c36e90cd1e641` | brand site |
| `/logos/brands/credit-agricole.svg` | Crédit Agricole | https://www.credit-agricole.com/var/ca/storage/images/_aliases/logo/1406826-1542-eng-GB/5c28b6a096ba-home.png (credit-agricole.com header; the white artwork is the ink, its green tab left out) | `1f167567ef20dffda8b9766fd5ee7ff54ffc7e8e3e5652ba2446adb7f12a441d` | brand site |
| `/logos/brands/barclays.svg` | Barclays | https://home.barclays/content/dam/home-barclays/images/generic/barclays-eagle.svg + https://home.barclays/content/dam/home-barclays/images/generic/barclays-wordmark.svg (spaced as the header sets them) | `61673d334084eaa0330fe3b6de854eb540807abe486e4e4ceb1d7b3260edd4cd / de55c73ccb06aa67dd492db27c225dcd68f15571a02d1ba36cb44be2681bf6ae` | brand site |
| `/logos/brands/groupe-bpce.svg` | Groupe BPCE | https://www.groupebpce.com/app/uploads/2023/07/Logo-groupe-bpce-1-e1690364459275.png | `e2d6112d23374d8ff0866465f36232155a91daf5eb1386f201d2a2372585f647` | brand site |
| `/logos/brands/societe-generale.svg` | Société Générale | https://www.societegenerale.com/sites/default/files/image/logo/soc103-1.svg | `a1f48c1f699734baaf7d1f2d8d52a20d0f7b3b9e8c8e691bcf02f28a895a3c9d` | brand site |
| `/logos/brands/deutsche-bank.svg` | Deutsche Bank | https://www.db.com/application/project/images/logos/identifier_RETINA.png + https://www.db.com/ #svgsymbol-logo (set as the bank's lockup) | `67693f66a124fd36327d7707d9186eca9369ad0fe196357158f548bd61776a57 / 4e2684b9313c14d424e698dcb5eef555eac41aae66b36ecf09ec00e99f19ef31` | brand site |
| `/logos/brands/ubs.svg` | UBS | https://www.ubs.com/etc.clientlibs/ubs/fit/design/resources/icons/icons-library/ubs-com-specific/ubs-logo-type-logo-and-name/ubs-logo-type-logo-and-name.xlc-12.3.11-xlc.svg (symbol #size-responsive) | `b062c9c5707c522df8895c11c0069968246237848d6886866d25faa64d810693` | brand site |
| `/logos/brands/harrods.svg` | Harrods | Wikimedia Commons, Harrods.svg; harrods.com answered the browser 403 Access Denied on 2026-12-06 | `3fcdc33de5e5d32b6c68aaafa3d0af05bf1302ba77cfc5260163b3cb87991062` | Commons, site refused |
| `/logos/brands/bergdorf-goodman.svg` | Bergdorf Goodman | https://www.bergdorfgoodman.com/ header mark (inline SVG) | `e64639bcc50ad95933497f416466cbc3f2ebcc6153d038e1cbc19aecb3fb9308` | brand site |
| `/logos/brands/mediatek.svg` | MediaTek | https://www.mediatek.com/hubfs/raw_assets/public/MediaTek_Mar_2024/images/mediatek-logo.svg (mediatek.com header) | `2a933765fe990cf3fa1ffbcb06aaa63988b460116620d51094312d0a1cb4c342` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/ase.svg` | ASE Holdings | https://cdn.prod.website-files.com/6a4c7cf038139cd8999ff317/6a4c7cf038139cd8999ff59c_ASEH-LOGOTYPE-Horizontal.png (aseglobal.com header) | `e53ca9c116366cb981da646b9636c717bcb885647cf22a963f604b4310de9478` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/delta-electronics.svg` | Delta Electronics | https://www.deltaww.com/images/delta_logo.png (deltaww.com header) | `105bfdbd4feb6f2d42ef10dc1885f89c0df61bcdf765f9c5f15de31f1118a47c` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/fubon.svg` | Fubon Financial | https://www.fubon.com/financialholdings/Content/img/home/logo_en.svg (fubon.com English header) | `c643ab206b78f30cf0f4c6be01e8a7bb1ad575daa521f1f098158f58b9e3c62c` | brand site, fetched with curl on 2026-12-06; the file itself |
| `/logos/brands/cathay-financial.svg` | Cathay Financial Holdings | https://www.cathayholdings.com/holdings/-/media/aecbe706c11e499a8d7123f6bc3a15d4.svg (cathayholdings.com header; the site has no English logo) | `9dd746ace859daf08b4197aa2e32cd797d336dccebbcadfd66004cf02599d504` | brand site, fetched with curl on 2026-12-06; the file itself |
| `/logos/brands/nan-ya-plastics.svg` | Nan Ya Plastics | https://www.npc.com.tw/j2npc/images/templatemo_logo.png (npc.com.tw header) | `2349a6eb7f8d5e272f53ea9ff16d0d8a311ef52075d4c9177e9cf787820f4fc1` | brand site, fetched with curl on 2026-12-06; knockout of its white ground |
| `/logos/brands/ccfa.svg` | CCFA | http://www.ccfa.org.cn/portal/images/logo1.png | `834921bb0570fb64ad386665bbab2c23bfba9bffad2df07d17c492fce19759c4` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/cgcc.svg` | CGCC | https://www.cgccusa.org/hubfs/website_assets/img/CGCC-logo.png | `1f6c43676051588a176d36ed2c1f13bbda0104e2be1222feb31dde8fafd4c27e` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/menusifu.png` | MenuSifu | https://cdn.prod.website-files.com/69366fbc0f086e839c80b396/6978ecb4c5bacd70e104f003_Menusifu_New%20Logo_Final_White_Horizonal.png (menusifu.com) | `bf0cac29e62d7dc65bf69683a4e9752a2b1f8a7de3f9ffcb31f362f9d42a54b6` | brand site, fetched with curl on 2026-12-06; one ink derived (the white name is ink; the yellow tile is ink with its white symbol cut out), so it stays sharp at wall size |
| `/logos/brands/ucra.png` | UCRA | https://u-cra.com/wp-content/uploads/2020/05/logo-e1590970345177.png (the site's only logo, 150 px) | `ae8f49d0de84d0a5ac3bb794acb811aea825a8c4ebf96457f0e45a338c05b7f9` | brand site, fetched with curl on 2026-12-06; one ink derived (its gold and white artwork is the ink, the red and blue fields drop out), since the seal turns solid under either filter |
| `/logos/brands/chowbus.svg` | Chowbus | https://cdn.prod.website-files.com/6779a2f99727a85f07c60031/6820433f65a36dfb5f461788_ChowbusLogo.png (chowbus.com header) | `144073ab6eb84f61fc6254d5282dc01872832a531c8e4e2a72efffbf8c8d5381` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/hungrypanda.svg` | HungryPanda | https://www.hungrypanda.co/assets/images/logo-400.png | `cb293b7653e8710c4e9e8b80d619dc15c5899a56680932ec5f5d68ad9c71ece3` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/fantuan.svg` | Fantuan | https://cdn-static-web.fantuan.ca/_next/static/public/1a36339668623b45/images/brand/fantuan-logo-primary-header-252.webp | `d5ed18f0da79ce907f705dc937b40cd72fdfcfc6a540ac1e238f9a1742c574c1` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/richful.svg` | RICHFUL | http://www.rfdy.com/images/richful_logo.svg | `dc05d0074d0bb1bf2ed76b5cedf99f4cbb258916e388439bd6077041416e93f8` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/jintu.svg` | Jintu International (金兔国际) | https://www.jintuguoji.com/img/hklogo.png (the mark) and the name 金兔国际 set as the header sets it beside the mark (48 px mark, 8 px gap, 24 px bold), outlined in Noto Sans CJK SC Bold | `7d01d9cc8fa11cea1ebe1eb89109748d3807e2906d919179800ef9c0b6f7bd8d` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/qiwuyou.svg` | Qiwuyou (企无忧) | https://www.qwyjt.com/_astro/qiyouwuyou-logo-trimmed.BDzCn5Rf_1avudY.webp | `7ab369221f06076172df278f91411381731bf3d55f68dc51cc0ffee6e1bb82ac` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/cheng-cohen.svg` | Cheng Cohen | https://www.chengcohen.com/logo-blue.svg | `a9925a0433211765f2aacd9ca035aefae063a98c2cc40382e4a94dead4c4021c` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/lathrop-gpm.svg` | Lathrop GPM | https://www.lathropgpm.com/ header, inline svg#logo-dark | `b469032169183aedac1fcbc2e85442be2b04138917889c0efb9979fee7eb8e77` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/nixon-peabody.svg` | Nixon Peabody | https://www.nixonpeabody.com/-/media/homepage/logo.svg | `b72fe457843cd79947333cd002a40e476cda074698fd38fb4ba32bd18e41b405` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/arentfox-schiff.svg` | ArentFox Schiff | https://www.afslaw.com/ header, the inline logo svg | `6192a97341317b801917f59fdc9744e83f66ca2f45617251fc065fa2098d5356` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/jeffer-mangels.svg` | Jeffer Mangels & Mitchell | https://www.jeffer.com/images/redesign-jmbm-com.png | `d49f1c2f104d3ad7dbdcf668836c02ce030b68b242966a10dd268bcd2208d0a3` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/marcum-asia.svg` | Marcum Asia | https://www.marcumasia.com/images/logo.png | `e045e1ce6191fdc2661bd24b5395d2c5877c619f7f17f7a8fea21dd2278f81b7` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/carsa.svg` | CARSA | https://carsa2012.org/wp-content/uploads/2021/06/logo7s-scaled-e1622753747429.jpg | `51cafa7d73d7c79c8755d7018c9194f0e7bf506a36b18f0a6633bdfa1c642855` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/accf.svg` | ACCF | http://www.usaccf.com/images/upfile/202413118311982859.jpg (the site's header banner; the view is cropped to the name, which leaves out the polygon ground and the seal) | `13c14025a88987294fc8834ac2d75e7359a74add60fb1ec5a971676e31d0fa5b` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/36kr-chuhai.svg` | 36Kr Chuhai (36氪出海) | https://static.letschuhai.com/static/images/logo.png | `cdb320b7b95d4ed624cda52752205d31851f7bbb7d9fb464f80985d8a097f456` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/equalocean.svg` | EqualOcean | https://www.equalocean.com/dist/src/assets/imgs/footer-logo.svg | `14e27b6eea251ea860b3d6cd02fca914019b62963dbdf883c84c292973e4d14f` | brand site, fetched with curl on 2026-12-06; white artwork as the ink |
| `/logos/brands/qianhai.png` | Qianhai (前海, for 出海e站通) | http://qh.sz.gov.cn/hreaderimg/qh_logo.png | `1888b5f67c611a2d63a5b43fd5b55ca709fa7d79b691c088d2ce578c011b4ded` | brand site, fetched with curl on 2026-12-06; one ink derived (the solid white type and mark; the white halo made for a dark header drops out) |
| `/logos/brands/shenzhen-gov.png` | Shenzhen Government Online (for Shenzhen's district outbound hubs) | http://www.sz.gov.cn/index/gh_logo20250123.png (cropped to the Shenzhen mark) | `310be06216f39bd795f69a04ccce673c87b911b954c813a57721028aa1ed5898` | brand site, fetched with curl on 2026-12-06; the national emblem beside it is left out; one ink derived (ribbon and lettering; the white halo drops out) |
| `/logos/brands/nanshan.svg` | Nanshan District, Shenzhen | http://www.szns.gov.cn/2021newindex/n_logo.png | `77576e8bfbc9b9cf9fed82341e86ff35a511f9d91ae88cd2774f560e5c93b272` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/shanghai-gov.png` | Shanghai Municipal Government | https://www.shanghai.gov.cn/assets2026/img/logowhite.png (cropped to the name) | `8fa2d3129024ed4185ca5996d1a4f120cb02c8907dc060cbfa8bf103f30070e5` | brand site, fetched with curl on 2026-12-06; the national emblem beside it is left out; one ink derived (the white type; its glow drops out) |
| `/logos/brands/jingan.svg` | Jing'an District, Shanghai | https://www.jingan.gov.cn/newwz/images/logo.png (the view cropped to the name) | `15170bfe756db52ec07d177df12b6fa89b3eb808fd1cb5008144e00f191f7d77` | brand site, fetched with curl on 2026-12-06; the national emblem beside it is left out; white artwork as the ink |
| `/logos/brands/ccpit.svg` | CCPIT | https://www.ccpit.org/_web/images/logo-2020.png | `e0fc386334c57c596cb651cd41acf9c6d67580c413dc2cae3903b7e30eeba620` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/selectusa.svg` | SelectUSA | https://www.trade.gov/themes/custom/ita_selectusa/logo.png (SelectUSA's own wordmark, not the Commerce seal) | `6db546a6407043eec7d1e04b8c9d397f6c731aca12ea9b38f5e10ffecb7377d5` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/ofo.png` | ofo | The founder's file (2026-12-06); ofo.com answers 503 and ofo.so now redirects elsewhere | `cb2e35ee238543134c45b100b0df879243ae87eecdaa5af7e3f44b3b0853d69b` | supplied by the founder; one ink derived (the yellow is the ink, the white ground drops out) |
| `/logos/brands/parke.svg` | Parke | https://parkeofficial.com/ header, the inline logo svg | `e3fe268694fb4d69f72537f3c1644a117ef11f877fdb730bbf2ca0feb9d7613c` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/arcteryx.svg` | Arc'teryx | https://arcteryx.com/us/en, the inline bird and wordmark svg (viewBox 0 0 153 92) | `a222daa56b0616a9a80ede465b5161abaf4b24e189e5ff6fc0529a1335e30833` | brand site, fetched with curl on 2026-12-06; its page colour variable (`--colour-black`) written in as #000, since outside the page it draws nothing; nothing else changed |
| `/logos/brands/patagonia.svg` | Patagonia | https://cl.patagonia.com/cdn/shop/files/Logo_-_Patagonia.png (Patagonia Chile; patagonia.com served a bot check) | `d42e5cca01124aa6ed15822ee5a55f2bef9c013a95d6236b82a56c3e9637217f` | brand site, fetched with curl on 2026-12-06; as is |
| `/logos/brands/levis.svg` | Levi's | https://levi.com.hk/cdn/shop/files/levis-logo-new-colour.svg (Levi's Hong Kong; levi.com answered 403) | `9a5584fd539de0f28c9ae1f839e3ce1a3d275348fdb847f8c2084c35024c851f` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/ralph-lauren.svg` | Ralph Lauren | https://corporate.ralphlauren.com/ header, Ralph-Lauren-Corporate-Logo-2024-2x.png (ralphlauren.com served a bot check) | `edf4db61f1c38e8a580f6df99c9ca5607959bc089d5afdd1eedd1654b02606d4` | brand site, fetched with curl on 2026-12-06; as is; the view is cropped to RALPH LAUREN, leaving out CORPORATION |
| `/logos/brands/abercrombie.svg` | Abercrombie & Fitch | https://corporate.abercrombie.com/wp-content/uploads/2022/11/ANF-vertical.svg (the brand's mark on the company's site; abercrombie.com served a bot check) | `00801811d9fedd31d3ef59bcc587e4065c5ba1f4e154121d7f7c88abd9c73d12` | brand site, fetched with curl on 2026-12-06; white artwork as the ink |
| `/logos/brands/yili.svg` | Yili | https://www.yili.com/static/images/logo_w.a1ce67ca.png (its header's logo, white) | `556ea488323cb9ffe9511d29893435ffcbad0107ab091925f435b1482047631d` | brand site, fetched with curl on 2026-12-06; white artwork as the ink |
| `/logos/brands/mengniu.svg` | Mengniu | https://img.mengniu.com.cn/Uploads/Mnnew/Picture/2023/11/23/s655e8d841c76d.png (mengniu.com.cn header) | `b908c83e415329d92f86465989c0a65abc2a273f1e2cde2925d4675ffff3768c` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/three-squirrels.svg` | Three Squirrels | http://imgs.ssyl.3songshu.com/about/logo.png (3songshu.com) | `5c14bfbb4b1c8d4c2a8db19e640a14cccc96de707aab8e4bcde0ca80511a074a` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/weilong.svg` | Weilong | https://www.weilongshipin.com/Uploads/image/20221208/4beb9e9fd592a73770f2b7f44de19d39.png (header) | `f2d9a96986ca21cc7e56c6250c283b09da87913ba2471f146556ad8ddfd5a87b` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/zhouheiya.svg` | Zhou Hei Ya | https://www.zhouheiya.cn/theme/default/images/logo.svg (header) | `edc1181376cdb41795c33d36f1c300aa1d9dee1202cbe4929ca49f28e555158a` | brand site, fetched with curl on 2026-12-06; knockout |
| `/logos/brands/white-rabbit.svg` | White Rabbit (大白兔) | https://www.brightfood.com/UploadFiles/image/201271214414769D790400lD790400D.jpg (Bright Food, the group that owns Guan Sheng Yuan and White Rabbit; Guan Sheng Yuan's sites didn't answer) | `849f43e5896ebb4083f9477b217d168aebec11c3e6c0871310f00b827d6c965f` | brand site, fetched with curl on 2026-12-06; knockout of its white ground |
| `/logos/brands/harvard.svg` | Harvard University | https://www.harvard.edu/ header mark (a.logo__wrap background, data URI); knockout on the shield only | `35d77c0b30f7c7a7575279e7a265c665d48bbd561123b47b9b295fba571d3ebf` | brand site |
| `/logos/brands/yale.svg` | Yale University | https://www.yale.edu/sites/all/themes/yale_blue/images/icons.svg (the 0 0 169 76 tile) | `1bfa0899ca92324e0bd6575543e509fd50298360f46c828590776ed8df8a2f96` | brand site |
| `/logos/ink/stanford.svg` | Stanford University | stanford.edu sets its name as live text in its own "stanford" font (no file); this file's letterforms match it | `06ed022c711777a81872d2badf0b2b6a9ccb876c0bd23a7f94caed51c5d3ce80` | checked against the site |
| `/logos/brands/mit.svg` | MIT | https://www.mit.edu/ header mark (svg.mit-logo) | `631fee2e68273dfaf825559e1cc76ba0152a4a26941f27a56d3adf33d0da7f50` | brand site |
| `/logos/brands/princeton.svg` | Princeton University | https://www.princeton.edu/themes/custom/hobbes/logo.svg (inner pages; the home page uses a white variant) | `4bc7c6d777446c1c179a866cc0c0bb3db9baa37b5b255af4d402b4c6836a7115` | brand site |
| `/logos/brands/penn.svg` | University of Pennsylvania | https://www.upenn.edu/ header mark (a.header__logo svg) | `38d6454167366410736fb1549874638c4be59fdb6f7166ac621b1ae9f99baec6` | brand site |

## Recorded (2026-12-07)

Wordmarks that the brand's site sets as text in its own webfont were rendered in the browser from that header, at a
large size, and the screenshot is the source; the hash is of that capture.

| File | Brand | Source | SHA-256 of the source | How |
| --- | --- | --- | --- | --- |
| `/logos/brands/cognition.png` | Cognition | https://cognition.ai/ (header logo, inline SVG) | `4701469048f75898287fe2ff46cb339db3efbb9892fd554fa77a584c7abc0901` | brand site, one ink |
| `/logos/brands/thinking-machines.png` | Thinking Machines Lab | https://thinkingmachines.ai/images/home.png | `910a8560f363d7051adf8d1a8c9c32212f973ac98b99161d5e4a7eb10f6b5fb6` | brand site, one ink |
| `/logos/brands/discovery-loop.png` | Discovery Loop | https://www.discoveryloop.com/ (header: DISCOVERY in Jost and assets/infinity.svg) | `3e8873234ccd384c8a495278005445579b5666b9ff5ac923ff02a07e2f04747d` | brand site, rendered from the header |
| `/logos/brands/mirendil.png` | Mirendil | https://mirendil.com/assets/logo-hero.png?v=3 | `eb525d7615012fbd22c42050fdcf47e28373cda1b1b5c2084275715062397173` | brand site, one ink |
| `/logos/brands/mercor.png` | Mercor | https://www.mercor.com/mercor-logo-white.png (opened in the browser) | `774d4c4ee2a7e4fee1531d9ab3b17fc47344c87a961c78c58e320f3f5039bc13` | brand site, captured in the browser, one ink |
| `/logos/brands/baseten.png` | Baseten | https://www.baseten.co/ (header logo, inline SVG) | `189eb990911298b36adc7e22bba7eadd05277d573b5526a121907f1a5f8aced9` | brand site, one ink |
| `/logos/brands/fal.png` | fal | https://fal.ai/ (header logo, inline SVG) | `82ba6180199b4821518008b5ef8fa92332ed9f4aabf68872c1c1057f11240d86` | brand site, one ink |
| `/logos/brands/physical-intelligence.png` | Physical Intelligence | https://www.pi.website/ (header wordmark, text in its serif font) | `1f6197fcc1cdbf9c9d14e40d36d1c63ed4e23ee35dc58f8fc180aa0c71e56201` | brand site, rendered from the header |
| `/logos/brands/zipline.png` | Zipline | https://www.flyzipline.com/ (header logo, inline SVG) | `0a471988d0570e173ea8ddb7e87e33d68a7a922b0aa1a58b3900c4f9e55a2e82` | brand site, one ink |
| `/logos/brands/fireworks.png` | Fireworks AI | https://fireworks.ai/ (header wordmark, inline SVG) | `eded7c967cb8072f1334b28d7403fb335b142b608ffeb2fa8ce5de3d11ae1882` | brand site, one ink |
| `/logos/brands/together.png` | Together AI | https://www.together.ai/ (header logo, inline SVG) | `74bf87c243e8f8520372bd9db8bf282e3dac290dd43eb54c842c5300cf1b587e` | brand site, one ink |
| `/logos/brands/inferact.png` | Inferact | https://inferact.ai/ (header: inline mark and "Inferact" in its own font) | `bdcecdba5054a9374964d996346c9c5186be2e0186140a9c104e1ef888f63061` | brand site, rendered from the header |
| `/logos/brands/matx.png` | MatX | https://matx.com/images/logo-site.svg | `87f52dcf4d74bcb55014fc7f9b8b0431a9033bc44de72b3b45d8288f36f42f13` | brand site, one ink |
| `/logos/brands/unconventional-ai.png` | Unconventional AI | https://unconv.ai/wp-content/uploads/2026/11/Primary-Logo-Retina-1.png | `96d7dca034eeeea7200d0774e6831a5427022f12491510b112505d5860dd79ee` | brand site, one ink |
| `/logos/brands/ricursive.png` | Ricursive Intelligence | https://www.ricursive.com/ (header logo, inline SVG symbol #svg-941309072_14714) | `bef968f22a6ecb7d7a620b4ae0e25f8cbb7d36344334591dfaff9eb9d380fd55` | brand site, one ink |
| `/logos/brands/cerebras.png` | Cerebras | https://www.cerebras.ai/ (header logo, inline SVG) | `01ef16582b19c3c3bb162b7bad6169fa4077fc79378ddbda76c8c09bc5e7ecc4` | brand site, one ink |
| `/logos/brands/nexthop.png` | Nexthop AI | https://nexthop.ai/wp-content/uploads/2025/02/logo-color.svg | `c87076ee265ad0287f5b8ce3d7ba5d98b99ef2e9500a0c32abc709759780f118` | brand site, one ink |
| `/logos/brands/ayar-labs.png` | Ayar Labs | https://ayarlabs.com/wp-content/uploads/2025/03/AyarLabs-logo-solid.svg | `450bff766a30aafc6f788aa691350cc3470844ae3c2760e9fe245ea45324e0d6` | brand site, one ink |
| `/logos/brands/upscale-ai.png` | Upscale AI | https://cdn.prod.website-files.com/69f204126eaf7be374423cb7/69ff028e4e9ae1721c7becd0_upscale%20ai%20black.webp (upscale.com header) | `c86dedd5aab37806f0c285a8da457e0d1d9519e5b68d6ccf7d2936b796487b8c` | brand site, one ink |
| `/logos/brands/lambda.png` | Lambda | https://lambda.com/hubfs/raw_assets/Lambda%20Marketing%20Website/158/js_client_assets/assets/logo-white-amFAN7ru.svg | `99e4620fbd842d977cac8ce82a58506da7aa4527764c4502e85634d9a6161c2c` | brand site; white, drawn dark by the wall |
| `/logos/brands/periodic-labs.png` | Periodic Labs | https://framerusercontent.com/images/QGUbwjv4ucPzN9Ug5qIsD2La2dg.svg (periodic.com header) | `241f6d1ca45f4ea5884a44929291b1d67e5ebde84394897616dc273b7b0190d0` | brand site, one ink |

## Advised-by row (landing.js `BK`, 2026-12-07)

Marks for the "Advised by operators from" row, each from the company's own site. Safe Superintelligence has no logo
(ssi.inc is plain text), so it is listed by name only.

| File | Company | Source | SHA-256 of the source | How |
| --- | --- | --- | --- | --- |
| `/logos/backers/cognition.png` | Cognition | https://cognition.ai/ (header mark, inline SVG) | `423f1227a73c9acb5d2be3725077de1d97dd69e584d4c9a707160c1763a84fa1` | brand site, one ink |
| `/logos/backers/sierra.png` | Sierra | https://sierra.ai/ (header logo, inline SVG; the mark alone) | `fe68547af6b1e1d1f52cdc8e4bc7777b6b8cabdf3433b00929946a319a2ba857` | brand site, one ink |
| `/logos/backers/etched.png` | Etched | https://www.etched.com/ (header mark, inline SVG) | `8ce362e89a24e53be5239a54be3e5ce172c3d957874784c241525e5fd210b500` | brand site, one ink |
| `/logos/backers/baseten.png` | Baseten | https://www.baseten.co/ (header logo, inline SVG; the mark alone) | `189eb990911298b36adc7e22bba7eadd05277d573b5526a121907f1a5f8aced9` | brand site, one ink |
| `/logos/backers/appliedintuition.png` | Applied Intuition | https://www.appliedintuition.com/ (header mark, inline SVG) | `70bdca6cd50d79c485d4114a7e16640b0181470a033ce239e3cf8e5d430e6228` | brand site, one ink |
| `/logos/backers/nscale.png` | Nscale | https://www.nscale.com/ (header logo, inline SVG) | `5c4ed86bc5393e5571821ac2c4bc86508be7cb8a7b7b9fb5f139848f6df1fcf8` | brand site, one ink |
| `/logos/backers/isomorphic.png` | Isomorphic Labs | https://cdn.prod.website-files.com/683d9417ea8f9b604314bfb1/684c2486848114293ac1ebac_Vector.svg (isomorphiclabs.com header) | `8926f67e3aaff39aa121c5d2a9983369455c1ca09451771b0c303b265bc25cf1` | brand site, one ink |
| `/logos/backers/prometheus.png` | Prometheus | https://www.prometheus.co/ (wordmark, inline SVG, copied from the page in the browser with its colour set to black) | `96562d1fce1150355ecc7994fb294b497bb9d3c2df387a4b4ca4271f7d7c7235` | brand site, one ink |
| `/logos/backers/figure.png` | Figure | https://www.figure.ai/ (header mark, inline SVG) | `e307909155e918261f152913b2d9736c2fc5104e3d122c0cee52c0092d5a32e2` | brand site, one ink |

## Recorded (2026-12-19)

Alpine, ski and outdoor brands the founder named (2026-12-19), each from the brand's own site, read that day. Inline
header marks were cut out whole; the hash is of the file as kept.

| File | Brand | Source | SHA-256 of the source | How |
| --- | --- | --- | --- | --- |
| `/logos/brands/amazon-word.svg` | Amazon | https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg (Amazon's wordmark, read 2026-12-20; a viewBox added so it scales) | `3e499eed099aec3b9c24c4e6eb8d076b2414cf43fd7f293b199eccd40e06162f` | Wikimedia Commons, partners page (founder named Amazon a partner, 2026-12-20) |
| `/logos/brands/nvidia-word.png` | NVIDIA | `/logos/investors/nvidia.png`, its eye's 44% opacity raised to solid so it inks as one black mark | `c028ff326e3a8af03fe5adbec09cfbc288a5af81c81cac78a4fe2359c8d04cab` | derived from the file on record |
| `/logos/brands/norrona-mark.svg` | Norrøna | https://www.norrona.com/ (header, svg.brand-logo-desktop; fill set to black, cropped to the mark so it centres; a new name so the edge cache serves the new file) | `0ad990ffbc106eae0420c1af8dd4707b7bd403f3b74236743089a9b6f4ad4744` | brand site |
| `/logos/brands/mammut.svg` | Mammut | https://www.mammut.com/us/en (header logo, symbol #svg-logo) | `66e720d9e56774a4309a4a21801364f97ff91ae1f76eaa33895c8f15e78be123` | brand site |
| `/logos/brands/rab.svg` | Rab | https://rab.equipment/us/ (header, inline svg viewBox 0 0 289 77; size attributes removed) | `e011c94baf2a1566d147bae43323841df49cd758cafd32df1b71cc01a350a141` | brand site |
| `/logos/brands/klattermusen.svg` | Klättermusen | https://www.klattermusen.com/en-us/ (header, inline svg viewBox 0 0 288 56) | `9f4b8f6756eb8a44c41d496fada363835038a736d64f8cd571bc1a739fdcd87d` | brand site |
| `/logos/brands/andwander.svg` | and wander | https://www.andwander.com/on/demandware.static/Sites-ANDWANDER-Site/-/default/images/logo.svg | `a909cc6c902e8325461a37b5b585c396f44d4beed4b7cad20baf501d2a0979d0` | brand site |
| `/logos/brands/goldwin.svg` | Goldwin | https://us.goldwin.global/cdn/shop/files/goldwin-logo-horizon-black.svg | `be4966c615aa7eaf457d134d56f2c0526a0e39cc45c2bc630bdcf7071ce43aa8` | brand site |
| `/logos/brands/snowpeak.svg` | Snow Peak | https://www.snowpeak.co.jp/assets/images/common/header_logo.svg | `31715459376233998ae2805e49f847dbf59a4d5a36c1f308b84bebc26a7439c2` | brand site |
| `/logos/brands/bogner.svg` | Bogner | https://www.bogner.com/en-us/ (header, svg.icon-logoBogner1) | `a4fa2297751dea5daec198353eec6058d7d5190f153f42b7dd5cc61543aa3a31` | brand site |
| `/logos/brands/fusalp.svg` | Fusalp | https://fusalp.com/en-us (header, inline svg viewBox 0 0 180.96 60.66) | `28828e7b65a46a07dd17e9234034af3e978cdc81ef23db894adba69b075749fb` | brand site |
| `/logos/brands/tonisailer.png` | Toni Sailer | https://www.tonisailer.com/cdn/shop/files/Toni-Sailer_Logo_Web_FP_pos_glow.png (width=600) | `e10f5ac87a617ff741af304ee15548dfd7d35b2a70ee3b7264c23f7410ede0ae` | brand site |
| `/logos/brands/goldbergh.svg` | Goldbergh | https://goldbergh.com/ (header, inline svg viewBox 0 0 124 22) | `0c538741b861e447ecd1b41541d8470cde1519479995b80f1ab98cd7875db09d` | brand site |
| `/logos/brands/kastle.svg` | Kästle | https://kaestle.com/cdn/shop/files/black-kaestle-logo.svg | `f8ce14cc1f8ee124fb407b2a5a81684a85672bd7dd8546a8c41f4a43754cfb6f` | brand site |
| `/logos/brands/stockli.svg` | Stöckli | https://www.stoeckli.ch/ (symbol #sto-logo) | `d09977e1ea3522ab40351f5133c5f6828ea019c9e813126440f66821e1b38e22` | brand site |
| `/logos/brands/faction.svg` | Faction | https://factionskis.com/en-us (header, inline svg viewBox 0 0 142 36) | `b884be7cd59d17a1da960153b23594f90b7b3fcc980ca65283f7e6bb590ba433` | brand site |
| `/logos/brands/blackcrows.svg` | Black Crows | https://www.black-crows.com/ (header, svg alt Blackcrows Logo) | `7a76ef6359f335a47f4a55e9b915e797c80c56e05f4f9eca1aab6cbd8d84b1c7` | brand site |
| `/logos/brands/jottnar.png` | Jöttnar | https://www.jottnar.com/cdn/shop/files/Jottnar_Logo_-_Black_8ef44d7c-dd29-4ea6-891f-01091a504eca.png (width=800) | `ec00bc149ff033a392ece9c7d0b5a8104668238bdaf7a66620ca2b9868969f7e` | brand site |
| `/logos/brands/filson.svg` | Filson | https://www.filson.com/ (header, inline svg viewBox 0 0 134 32) | `4fa5f3f724531934d4f210780d5d1fac55ba36fcee6a4d4676f9a7dd07d0e8f3` | brand site |
| `/logos/brands/hilleberg.svg` | Hilleberg | https://hilleberg.com/_nuxt/HillebergLogo-Red-Grn.DIr8HtlL.svg | `cc5e4e31c31895fabd303953d072e8d7b7d4641dc63de395fb4e8dfc345d498e` | brand site |
| `/logos/brands/msr.svg` | MSR | https://cascadedesigns.com/cdn/shop/files/logo-header-msr.svg (MSR's page on cascadedesigns.com) | `8153b482885b228f70f8081b22adade80a8dd9069d0bec2b6752794fb590f256` | brand site |
| `/logos/brands/asnes.svg` | Åsnes | https://www.asnes.com/wp-content/uploads/2016/11/logo.svg | `809fb1a7666b4663b1be308deeebd09cd1aa831c3813369623ac18e98e1a3a81` | brand site |
| `/logos/brands/mountainequipment.png` | Mountain Equipment | https://us.mountain-equipment.com/cdn/shop/files/logo-dark.png (width=600) | `1706de91a21491261a7f5d3aa8b4d3893fccd25d4a2f2678f978f882db8c182f` | brand site |
| `/logos/brands/scarpa.png` | Scarpa | https://cdn.shopify.com/s/files/1/0900/8827/6350/files/trasparente_marta_bk_R_41912428-3a7b-47f9-abb0-b7ddeb14499b.png (scarpa.com header, width=560) | `3b6f7218417fd2bb162147675ff8f53956170021c9c7d21f42892c379b76c712` | brand site |
| `/logos/brands/petzl.svg` | Petzl | https://www.petzl.com/on/demandware.static/Sites-Petzl_NA-Site/-/default/dwb365abff/images/logo-baseline.svg | `c493fa0663d49cf65b602fb0bd33b45a960138a4a3c22159b1c57b7fe631cbf2` | brand site |
| `/logos/brands/grivel.svg` | Grivel | https://grivel.com/ (header, inline svg viewBox 0 0 159 33) | `9385280c54dadeccf0a5151a9c18c2cb3e27adc9f4de4c422bcff6f80ba9d897` | brand site |
| `/logos/brands/blackdiamond.png` | Black Diamond | https://cdn.shopify.com/s/files/1/0880/2195/8973/files/bdlogo_200x60@2x.png (blackdiamondequipment.com header) | `8174e5998e51d5ce6961b857bb0dfdabadc0af0e077168361506eee7e871e773` | brand site |
| `/logos/brands/bca.svg` | Backcountry Access | https://backcountryaccess.com/ (header, inline svg viewBox 0 0 455.79 159.79; its white fill removed) | `7b9bf542e80fd6a902eef7baae757e71d490058f99d6d2527c445b8d0e8ee6ca` | brand site |
| `/logos/brands/ortovox.svg` | Ortovox | https://www.ortovox.com/media/ce/8e/65/1748586330/ortovox-logo.svg | `0460eaf4d2f7ef3a230af6c12988c771ee24da1638039f1a65d8e64f41b2de11` | brand site |
| `/logos/brands/atomic.svg` | Atomic | https://www.atomic.com/en-us/ (inline svg aria-label Atomic) | `377a9b434c93f850453aa86ae56de687f92a3731aa07ae57272804686f20e2f5` | brand site |
| `/logos/brands/rossignol.svg` | Rossignol | https://www.rossignol.com/on/demandware.static/Sites-ross-us-Site/-/default/dw95813b82/images/logo.svg | `bc7f647110db4cd4e77472cf222dc801a2597b4ac72ea46ea22da79e645bba55` | brand site |
| `/logos/brands/fischer.svg` | Fischer | https://www.fischersports.com/ (header, inline svg viewBox 0 0 160 160; its yellow square left out, cropped to the mark) | `61f9f0a8c6ffececbd08b9949be5c8cbbe61aec2d7270f4dd7893a587e9a06c5` | brand site |
| `/logos/brands/armada.svg` | Armada | https://www.armadasnow.com/cdn/shop/files/Logo.svg | `0821d95a6832220e48a4738128396cddfe9b99eb0df92f518df932c26c2f0421` | brand site |
| `/logos/brands/k2.svg` | K2 | https://k2snow.com/en-us/ (header, inline svg viewBox 0 0 67 40) | `ce2a7b5741c6f266e1e85fceebb1f6960b6a1b1b1bcc84a362e1d12fdd799b76` | brand site |
| `/logos/brands/dynastar.svg` | Dynastar | https://www.dynastar-lange.com/on/demandware.static/Sites-dyn-lang-us-Site/-/default/dw11f21282/images/dynastar.svg | `b63b22a5562d47bb135a5d75a8b24cd044d87a1562cda3ac15662ba6e03f8f7b` | brand site |
| `/logos/brands/atk.png` | ATK | https://atkbindings.com/cdn/shop/files/logo-atk-pr.png (width=800) | `4f1c2a567d105985004b9a5534dd7dc224ef66290aa813980fff351e1d2c8ed2` | brand site |
| `/logos/brands/dynafit.svg` | Dynafit | https://www.dynafit.com/en-us (header, inline svg viewBox 0 0 60 46; size attributes removed) | `a2523d84403eb877c760cfa092968669af5dbbc255f7cb54a31b92386ca38f40` | brand site |
| `/logos/brands/unparallel.png` | Unparallel | https://www.unparallelsports.com/wp-content/themes/unparallel-sports/img/header/UP-logo.png (white, inverted on the wall) | `6a5b62bdfe671f100a8a9b89842231879e771a718b93d8d35269e3d1aa97bd8a` | brand site |
| `/logos/brands/totem.png` | Totem | https://www.totemmt.com/wp-content/uploads/2018/05/TotemLogo.png (white, inverted on the wall) | `ff919743b165e456dab91b563b1034d1426f0a5ecdfeaac42743ed96a94c2f65` | brand site |
| `/logos/brands/dmm.svg` | DMM | https://dmmwales.com/cdn/shop/files/DMM-Red-Logo-RTM_500x.svg (cropped to the mark) | `25a1c39f92a465953356acf0cec192437e04098c47b157f00e95c02d5a63f908` | brand site |
| `/logos/brands/aerodyne.png` | Aerodyne Research | https://www.flyaerodyne.com/images/logo.png | `4ec43f5953cfb1db3ea6ba31e7a44a538600c095a363bd26c442176dc5cb397a` | brand site |
| `/logos/brands/alfa.svg` | Alfa | https://www.alfaoutdoor.com/ (header, inline svg) | `55a5beedac905a8593a705c77025b8b3a918bfea7bfa06ba28f4fcde7a358775` | brand site |
| `/logos/brands/arva.svg` | Arva | http://www.arva-equipment.com/themes/arva/assets/images/logo-arva-response.svg | `2cd5964d3f3d60f7d3edcb6272729cbfc6716063265697002979aeb050511d45` | brand site |
| `/logos/brands/baffin.png` | Baffin | https://www.baffin.com/cdn/shop/files/Baffin_logo_DIGITAL-standard.svg?format=png&v=1723667638 | `91a99404878ff699af8ff3e5968d68699c48f436e4b39a29d4d0fa007aec88ea` | brand site |
| `/logos/brands/blizzard.svg` | Blizzard Tecnica | https://www.blizzard-tecnica.com/assets/blizzard-tecnica/images/bt-logo.svg | `f2a0041fcad3a7318f8f25fc3f29b831faf0c7116a79db9bde50d09f6336f2ff` | brand site |
| `/logos/brands/blueice.svg` | Blue Ice | https://www.blueice.com/cdn/shop/files/logo-blue-ice-white.svg?height=30&v=1712589042 | `3ee1e4b298a59a448e2801b5f77bcb3d79212432c031426a864a7d83a8c836e4` | brand site |
| `/logos/brands/bomberski.svg` | Bomber Ski | https://bomberski.com/cdn/shop/files/bomber-logo_380x.svg?v=1703176079 | `140c672ac40327560057e9ffdff1ddbf283e3540c7a98bcf1aa225dfc1870e04` | brand site |
| `/logos/brands/brynje.png` | Brynje | https://www.brynje.com/Files/Images/Brynje/Logos/Brynje logo_sort.png | `ffb697df366453449107f10e21b15cea9bd74ec28eefd1db4985b4dff471c460` | brand site |
| `/logos/brands/coldcoldworld.jpg` | Cold Cold World | https://images.squarespace-cdn.com/content/v1/66e60ef7d93c93381f261dd3/3ff90bc7-b6e5-4299-bfa4-e022a8844c2e/logo11a.jpg?format=1500w | `af730d41ca7ee19af22505fd213c1470c8f9ece366553c8de7531834487320d0` | brand site |
| `/logos/brands/crux.svg` | Crux | https://www.crux.uk.com/ (header, inline svg) | `aa50bfe9b6ee66696955243e08da3b80080ba7aa016a6c76628262f5eafe3d00` | brand site |
| `/logos/brands/daleofnorway.svg` | Dale of Norway | https://www.daleofnorway.com/dale/logo.svg | `4f3c830c07fc94b8c9c67ed34d2ad23802f96329022660bb04ff7ed71b890a56` | brand site |
| `/logos/brands/dps.svg` | DPS | https://www.dpsskis.com/cdn/shop/files/dps-logo-black.svg?v=1756502359&width=600 | `b0f0312939dd523ed5ed32d0eafafe4305ef6ade35b22eae33af575341ee0d05` | brand site |
| `/logos/brands/edelrid.svg` | Edelrid | https://www.edelrid.com/bundles/rrooaarredelridtheme/images/logo-edelrid.svg | `0e25b45a70750711ae69f5ad0793955e3a3055809e19e196bab4696c3f348b15` | brand site |
| `/logos/brands/featheredfriends.png` | Feathered Friends | https://featheredfriends.com/cdn/shop/files/feathered-friends-seattle-logo-warmth-wherever-you-are.png?v=1613672897&width=500 | `f98153604759bffa9d9b8af324332e61d8b69122692526907ed504e7be391cdc` | brand site |
| `/logos/brands/ferrino.png` | Ferrino | https://cdn11.bigcommerce.com/s-qv0mwj07qf/images/stencil/original/ferrino-logo_1734355448__10568.original.png | `495a39cfb72dc7c95bf8a01dd89f25d155b84048e02af6495329b52d249db0e0` | brand site |
| `/logos/brands/fixe.svg` | Fixe | https://www.fixeclimbing.com/img/logo-1780305876.svg | `759a13c5abbb9ea5d7dc99c29af2b441df2086b76e36cfd811dc9edb8fb912e7` | brand site |
| `/logos/brands/fjellpulken.png` | Fjellpulken | https://fjellpulken.com/cdn/shop/files/Fjellpulken_logo_svart.png?v=1737622451&width=150 | `a1755b67b5b9218a1e567bcfd65e61f4ef8e9d8db2503d838a9694ed2e965695` | brand site |
| `/logos/brands/holmenkol.png` | Holmenkol | https://b2b.eimermacher.de/media/a8/32/6d/1771333459/holmenkol-logo-weiss.png?ts=1771333461 | `234387db8129854065090cfa098acc6bdcbde6ac690336cf5d4329145906146b` | brand site |
| `/logos/brands/lange.svg` | Lange | https://www.dynastar-lange.com/on/demandware.static/Sites-dyn-lang-us-Site/-/default/dw11f21282/images/lange.svg | `65852602c3885247b895d0f6debcf6b60f4e619b5ea61207e5f6652c8f589fcd` | brand site |
| `/logos/brands/leki.svg` | Leki | https://res.cloudinary.com/leki-lenhart-gmbh/image/upload/s--CbelRcJV--/media/60/46/c9/1643711812/logo.svg?_a=BAAHWXH8 | `fc7f92f977309663f72b59dcef09855e11b9336800d89ff12669523127d1b520` | brand site |
| `/logos/brands/lowa.png` | Lowa | https://d3c2yqbxx52o4l.cloudfront.net/logo/websites/1/266x72_LOWA_Wordmark_Fill_Sky_Blue_RGB.png | `a9b87bd86cc0d85aa65e7813c00c9ef542a8a7f5adf6a328308c86a5dfd4f085` | brand site |
| `/logos/brands/madshus.svg` | Madshus | https://www.madshus.com/ (header, inline svg) | `6faca8b981e19c52b206414f77441a490d59185b427b3e6a8d673ea416036797` | brand site |
| `/logos/brands/marker.svg` | Marker | https://www.marker.net/ (header, inline svg) | `5d5ed7a5660b3ec7f8777cdd378c84cdaf8b1c15e3e6a34ee8cbbfd0515f6080` | brand site |
| `/logos/brands/metolius.svg` | Metolius | https://www.metoliusclimbing.com/cdn/shop/files/logo-metolious-inline-black.svg?v=1757632482 | `97474d870fc749921dddc5a0d49a6cc48e8c5d01e73b78dafd02b1b55ea43261` | brand site |
| `/logos/brands/movement.png` | Movement | https://movementskis.com/cdn/shop/files/newlogo_horizontal_black.png?v=1780302683&width=600 | `d1faf4815c203bebb0885e80c77da756db19fce4a44f6e99337755ee1b9513fa` | brand site |
| `/logos/brands/nordica.svg` | Nordica | https://www.nordica.com/assets/images/nordica-collapsed.svg | `ab422b8d55edce3581be8b1f2dcb5280cabfcb74ef5be4909f75b287b0902814` | brand site |
| `/logos/brands/ocun.png` | Ocún | https://us.ocun.com/cdn/shop/files/ocun-logo.png?v=1746640608&width=284 | `757a0eb19bc6e385b24e2e208423a43711ecec0cb1e965aa7477b8a7d91a5b11` | brand site |
| `/logos/brands/outdoorresearch.svg` | Outdoor Research | https://cdn.shopify.com/s/files/1/0741/3602/7457/files/footer.svg?v=1687257816 | `a6d58e519dc7969734d48e9c84d09ddb08f44a6590061383a4fd478295b1eaad` | brand site |
| `/logos/brands/oxess.png` | Oxess | https://oxess.ch/cdn/shop/files/Oxess_Swiss_Snowsport_Logo.png?v=1795097765&width=600 | `27b49a25112c7652b001428e0611e6be7b2e586c459c8bcfaa84f9814270cdb3` | brand site |
| `/logos/brands/pd.png` | Performance Designs | https://static.wixstatic.com/media/cc1125_eaf8b68b04cc4f1a853faa4b28d5e75e~mv2.png/v1/fill/w_260,h_55,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/cc1125_eaf8b68b04cc4f1a853faa4b28d5e75e~mv2.png | `2d0e46b33ca446a6fff986bd5bc869cbe0abfccb6b9844902cb5f31f01417b17` | brand site |
| `/logos/brands/phd.png` | PHD | https://www.phdesigns.co.uk/themes/phdesign/img/logo-2.png | `640fe0e6231e2a4eda7f12704b5a974823fffe3dfa187d4a7dd1b7f94163aaf8` | brand site |
| `/logos/brands/shackleton.svg` | Shackleton | https://shackleton.com/ (header, inline svg) | `db35ca1fa783b80c62bdeac5b01f4880854c26080705998c50a75fce77e7250d` | brand site |
| `/logos/brands/steger.png` | Steger Mukluks | https://mukluks.com/cdn/shop/files/stegerlogo5.png?v=1721237080&width=600 | `54262114782554cc7dcf800f9a3510f2960d64750af56af82f123a1be66d02dc` | brand site |
| `/logos/brands/sterlingrope.svg` | Sterling Rope | https://cdn11.bigcommerce.com/s-do2e1jgf0v/stencil/7e8e8ec0-dae1-013f-4b29-2ab5959d1caf/img/sterling/sterling-logo-sprite.svg | `2e581d6bfe28d8436ccc9b49538538de5aafff853013732b49385cc2b2087469` | brand site |
| `/logos/brands/swix.svg` | Swix | https://www.swixsport.com/ (header, inline svg) | `10baeac047d6dd63aad8a85d1d71dcead2cab942343316e77fd064e94337d7b0` | brand site |
| `/logos/brands/tendon.svg` | Tendon | https://www.mytendon.com/ (header, inline svg) | `de8f9ba8f5957f9ea62220394611c4aa00fe7523eb076a4ee86eba51a276e014` | brand site |
| `/logos/brands/toko.svg` | Toko | https://www.toko.ch/typo3conf/ext/toko/Resources/Public/Images/toko-logo.svg | `0842217e032acfb13ea2f09307b9ba8ab294a76f7969b8efd2e21db1690a9461` | brand site |
| `/logos/brands/tonysuits.png` | TonySuits | https://tsuitprod.wpengine.com/wp-content/uploads/2018/07/tonysuits-logo-black.png | `19bb8a40e18fd52ec6cc1584428dea5c1028f2c42166f68dd672b8ec1c47a01a` | brand site |
| `/logos/brands/trango.png` | Trango | https://trango.com/cdn/shop/files/Logo_TrangoTowers-ONLY_758e7403-bf14-420a-9ca4-f5ffb496cb4e.png?v=1754682733&width=600 | `561f6eab727328dedd3847d28a867d8e65711aa192004cfd4b56b5def527014f` | brand site |
| `/logos/brands/volkl.svg` | Völkl | https://volkl.com/ (header, inline svg) | `c50bf37ebb898822f512caaa719fb54a82bde251174defb493d1fb85bc3f3c7d` | brand site |
| `/logos/brands/westernmountaineering.png` | Western Mountaineering | https://i0.wp.com/www.westernmountaineering.com/wp-content/uploads/2024/02/wm_logo-350x100-1.png?fit=350%2C100&ssl=1 | `e94549dabedac9916f208f6ef402598ad5f6e35d5d2f3b12660d8164d3db80a8` | brand site |
| `/logos/brands/zai.png` | Zai | https://cdn.prod.website-files.com/6294d94f37324e0a9465d125/6295127aa82f7e847939b5be_zai-logo_freigestellt.png | `bdacd9578a255e8b1622d1947468356a201493d08ba21d85532735bedf2f7c6b` | brand site |
| `/logos/brands/beal.svg` | Beal | https://www.beal-planet.com/cdn/shop/files/logo-default.svg | `7106ab20d6eb8b23afa9287afb9a0d398363f184d30e0f44ad1946b84699671f` | brand site |
| `/logos/brands/canadagoose.png` | Canada Goose | https://www.canadagoose.com/cdn/shop/files/logo.png (width=400) | `e841832fa9b386337722c3179e034b7a67eaf7f85564f419f7981d50bbe697f9` | brand site |
| `/logos/brands/evolv.svg` | Evolv | https://www.evolvsports.com/en-us (header, inline svg viewBox 0 0 147 32) | `2c08adc57c54d02342d33440d9127f5014198c13289a8d199aacca4dc7b74da4` | brand site |
| `/logos/brands/haglofs.svg` | Haglöfs | https://www.haglofs.com/en (header, inline svg viewBox 0 0 43 54) | `96c01df26a8e1eb2a8f480e98126ebef0990d8ea94d72be411fc779ae339276b` | brand site |
| `/logos/brands/helsport.png` | Helsport | https://helsport.com/cdn/shop/files/logo-wordmark.png (width=600) | `d68ee2b291517b6492530e1f207eb2f1bd82fdcab39ff2a6e4ccd74366b4801a` | brand site |
| `/logos/brands/himali.png` | Himali | https://www.himali.com/cdn/shop/files/HIMALI_LOGO_BLACK_a13f0b38-38df-4766-8b4d-7554790427bc.png (width=600) | `9c2691b6631bffea399d23d8174704dc4165b91f11732ee11e5bcb143d47e8b2` | brand site |
| `/logos/brands/lacrosse.svg` | LaCrosse | https://i.lfi.media/is/content/LaCrosse/lacrosse-logo.svg (lacrossefootwear.com header) | `fc3210a64b41e16f8207c2a2604125e47fedb4ea5cd9e42f18bd703ae4a9b904` | brand site |
| `/logos/brands/muckboot.svg` | Muck Boot Company | https://muckbootcompany.com/cdn/shop/files/muck_logo_with_padding.svg | `429bb4159b939f44cffebb0d50e759123307294c19b5451ac9b34a77d135207c` | brand site |
| `/logos/brands/odlo.svg` | Odlo | https://www.odlo.com/images/logo.svg | `17013904e447f2678c6f953c9e9bd2bb459a5ea5b2fb741c058c8ec1a3e6ab07` | brand site |
| `/logos/brands/primus.png` | Primus | https://primusequipment.com/cdn/shop/files/primus_neon_logo.png (width=800) | `a29cec5fc46e7a57b3dcb1f1486d957c9ed8478a55c4759185bd5d4f8ab999f7` | brand site |
| `/logos/brands/salewa.svg` | Salewa | https://www.salewa.com/en-us (header, inline svg aria-label Salewa) | `8d3cdac7ad518b8200f1c2589eba82c983caaa646d7a34faa32248c42390e742` | brand site |
| `/logos/brands/samaya.svg` | Samaya | https://us.samaya-equipment.com/cdn/shop/t/118/assets/samaya-logo.svg | `8e7d6273ac0be78199534e5c4f9d72daf72e498b8bee830da5dc20703154899c` | brand site |
| `/logos/brands/shred.png` | Shred | https://shredoptics.com/cdn/shop/files/SHRED._0327_final_web_color_variations-02.png (width=800) | `295c40d1e4385f7744e4830219aca2d2c198f8eeb14140d6acd38ea2eb5317b0` | brand site |
| `/logos/brands/smartwool.svg` | Smartwool | https://www.smartwool.com/cdn/shop/files/smartwool.svg | `2c60dc6c0364df24897318ce00c5a4ade72a820756afdeb9c692531279db9145` | brand site |
| `/logos/brands/sunpath.png` | Sun Path Products | https://sunpath.com/wp-content/uploads/2024/08/SunPath-badge-logo.png | `8b054f51f9f1b653baf7a75d16d1f7347d2c890c741868ed4efc3f5a46ab9bf0` | brand site |
| `/logos/brands/vigil.png` | Vigil | https://static.wixstatic.com/media/ac507a_09c12041917b47209d8bbc56b1e489f3~mv2.png (vigil.aero header) | `2a5ed4a7dd1e0fd6f47c93c5a90153dc81b32e19caac8c16b3da25f90cab3e6a` | brand site |
| `/logos/brands/wildcountry.svg` | Wild Country | https://www.wildcountry.com/en-us (header, inline svg viewBox 0 0 62 60) | `9b047c99a2022611940d6e0ce28821df6cf7d30c07dc0403dc508acc49ed6026` | brand site |
| `/logos/brands/wintergreen.png` | Wintergreen Northern Wear | https://www.wintergreennorthernwear.com/cdn/shop/files/Logo_website_mainlogo-01_30389320-f203-4b5d-83c9-adec444112b7.png (width=600) | `5ad0f4bc056872c46ced9d4946459690404580a2e70512b49c782a6635e04c00` | brand site |
| `/logos/brands/goretex.png` | Gore-Tex | https://www.gore-tex.com/sites/default/files/logos/LOGO_GORE-TEX_FLAGSHIP_PRODUCT_BRAND_CONSUMER_COLOR_RGB_EN.png | `afec49a212d7f882e1eb5a3b67a82144c7fc7c35a747f16ce32c045b20daedfb` | brand site |
| `/logos/brands/whiteclaw.png` | White Claw | https://www.whiteclaw.com/wp-content/uploads/2025/04/logo-blk.png | `282ff3a7ca5a44e55f90235311382dda6ecb72d1e9dcf5720f663290c8baa9b5` | brand site, one ink derived (the white ground dropped) |
| `/logos/brands/olukai.svg` | OluKai | https://olukai.com/ (header, inline svg) | `b45128c7b0e0bcfab081eb344c31717e2afdb11ae98424066e44fb2852ae0c48` | brand site |
| `/logos/brands/hurley.svg` | Hurley | https://www.hurley.com/cdn/shop/files/Hurley_logo_basic_white.svg?v=1779195027 | `13184452e0907ef03213c078e981ef5ef11d06b4466d877f284340789c5ac048` | brand site |
| `/logos/brands/billabong.png` | Billabong | https://www.billabong.com/cdn/shop/files/Billabong_Logo_1.png?v=1742441212 | `96f04d752f1c6b8a5d79607f7241bb6f13ff49cc25c695b792fbdae5761bed6c` | brand site, trimmed and scaled |
| `/logos/brands/quiksilver.png` | Quiksilver | https://www.quiksilver.com/cdn/shop/files/Quiksilver_Main_Omni_Logo_Black_8c466a51-719c-4a9d-9b09-3e3daedb6755.png?v=1742439802 | `889527d8142e9b2f01f22b9428240115cac48e1988254e5154f3a8d395f89632` | brand site, trimmed and scaled |
| `/logos/brands/oneill.svg` | O'Neill | https://us.oneill.com/cdn/shop/files/logo-black.svg?v=1753903513 | `fc3eb05f8662f3f7eb4793de22d958c07361a8756e26b26f678dd1b1150bdac0` | brand site |
| `/logos/brands/channelislands.png` | Channel Islands Surfboards | https://cdn.shopify.com/s/files/1/1442/7982/files/Channel-Islands-Surfboards-By-Al-Merrick-red-yellow-orange-logo-1200x628_3be7d66e-e627-4827-878a-28565642e5e7.jpg?v=1631551092 (cisurfboards.com) | `60342df28585ccef8f0696ab53d4e45ec71e24752c29fc11f86786d4e9dd5668` | brand site, white ground dropped, trimmed and scaled |
| `/logos/brands/ripcurl.svg` | Rip Curl | https://www.ripcurl.com/cdn/shop/files/logo_black.svg?v=1759376684 | `0d9ad2a19e7d90957a5509cc88fb81978c734f69d95c72499490aa636f16028a` | brand site |
| `/logos/brands/florencemarinex.png` | Florence Marine X | https://www.florencemarinex.com/cdn/shop/files/FlorenceLockup_800_Final_Black.png?v=1681320629 (header) | `2a2ac9af905fe54198a5671382596b6b26b18c1f2ceeddf266516db6b12d2253` | brand site, trimmed and scaled |

## On the wall before 2026-12-06, source not recorded

Re-source these from the brand's own site when touched, and move each to the table above.

- `/logos/7-brew.png`
- `/logos/7-eleven.png`
- `/logos/applebees.png`
- `/logos/auntea-jenny.png`
- `/logos/bafang.png`
- `/logos/bbq-chicken.png`
- `/logos/boconcept.png`
- `/logos/brands/adidas.svg`
- `/logos/brands/air-china.png`
- `/logos/brands/airbus.png`
- `/logos/brands/airfrance.svg`
- `/logos/brands/alo.svg`
- `/logos/brands/anthropic-word.png`
- `/logos/brands/apple.png`
- `/logos/brands/aramco.png`
- `/logos/brands/autel-robotics.png`
- `/logos/brands/bambulab.svg`
- `/logos/brands/bandainamco.png`
- `/logos/brands/bang-olufsen.png`
- `/logos/brands/bank-of-america.png`
- `/logos/brands/bank-of-china.png`
- `/logos/brands/basf.png`
- `/logos/brands/bosch.png`
- `/logos/brands/bose.png`
- `/logos/brands/bowers-wilkins.png`
- `/logos/brands/bp.svg`
- `/logos/brands/british-airways.png`
- `/logos/brands/burmester.png`
- `/logos/brands/cafe-de-coral.png`
- `/logos/brands/cammsys.png`
- `/logos/brands/cathay-pacific.png`
- `/logos/brands/cccc.png`
- `/logos/brands/chase.svg`
- `/logos/brands/chevron.svg`
- `/logos/brands/circle-k.png`
- `/logos/brands/clinique.png`
- `/logos/brands/cnooc.png`
- `/logos/brands/cosco-shipping.png`
- `/logos/brands/cosme.png`
- `/logos/brands/covergirl.png`
- `/logos/brands/cowell.png`
- `/logos/brands/crec.png`
- `/logos/brands/cscec.png`
- `/logos/brands/cvs-health.png`
- `/logos/brands/delta.svg`
- `/logos/brands/deutsche-bahn.png`
- `/logos/brands/dhl.png`
- `/logos/brands/disney.svg`
- `/logos/brands/dji.svg`
- `/logos/brands/dr-horton.png`
- `/logos/brands/ecovacs.svg`
- `/logos/brands/edf.png`
- `/logos/brands/elf.png`
- `/logos/brands/emirates.svg`
- `/logos/brands/enel.svg`
- `/logos/brands/equinor.png`
- `/logos/brands/estee-lauder.png`
- `/logos/brands/evergrande.png`
- `/logos/brands/exxonmobil.svg`
- `/logos/brands/fenty-beauty.png`
- `/logos/brands/fox.svg`
- `/logos/brands/foxconn.png`
- `/logos/brands/frito-lay.png`
- `/logos/brands/gevernova.svg`
- `/logos/brands/google-word.svg`
- `/logos/brands/gseo.png`
- `/logos/brands/hang-seng-bank.png`
- `/logos/brands/harman-kardon.png`
- `/logos/brands/hasbro.png`
- `/logos/brands/hsbc.png`
- `/logos/brands/hydro-flask.png`
- `/logos/brands/iberdrola.svg`
- `/logos/brands/icbc.png`
- `/logos/brands/insta360.svg`
- `/logos/brands/johnson-johnson.png`
- `/logos/brands/kering.png`
- `/logos/brands/kindermorgan.svg`
- `/logos/brands/lane-crawford.png`
- `/logos/brands/largan.png`
- `/logos/brands/lego.png`
- `/logos/brands/lennar.png`
- `/logos/brands/lg-innotek.png`
- `/logos/brands/lilly.png`
- `/logos/brands/loreal.png`
- `/logos/brands/lufthansa.png`
- `/logos/brands/lululemon.png`
- `/logos/brands/lvmh.svg`
- `/logos/brands/mac.png`
- `/logos/brands/mannings.png`
- `/logos/brands/mattel.png`
- `/logos/brands/maybelline.png`
- `/logos/brands/mckesson.png`
- `/logos/brands/mcnex.png`
- `/logos/brands/melco.png`
- `/logos/brands/microsoft.svg`
- `/logos/brands/nextera.svg`
- `/logos/brands/nike.svg`
- `/logos/brands/novartis.png`
- `/logos/brands/nyx.png`
- `/logos/brands/ofilm.png`
- `/logos/brands/on.svg`
- `/logos/brands/onitsuka-tiger.png`
- `/logos/brands/parknshop.png`
- `/logos/brands/petrochina.png`
- `/logos/brands/popmart.png`
- `/logos/brands/powerchina.png`
- `/logos/brands/puma.png`
- `/logos/brands/rhode.png`
- `/logos/brands/roche.png`
- `/logos/brands/samsung-electro-mechanics.png`
- `/logos/brands/samsung.png`
- `/logos/brands/sands.png`
- `/logos/brands/sanofi.png`
- `/logos/brands/sasa.png`
- `/logos/brands/schneider-word.png`
- `/logos/brands/selfridges.png`
- `/logos/brands/sempra.png`
- `/logos/brands/sephora.png`
- `/logos/brands/shein.svg`
- `/logos/brands/shell.svg`
- `/logos/brands/siemens.png`
- `/logos/brands/singaporeairlines.svg`
- `/logos/brands/sinopec.png`
- `/logos/brands/sony.png`
- `/logos/brands/stanley.png`
- `/logos/brands/state-grid.png`
- `/logos/brands/sunny-optical.png`
- `/logos/brands/t-mobile.png`
- `/logos/brands/tcenergy.png`
- `/logos/brands/teledyne-flir.png`
- `/logos/brands/tesla.svg`
- `/logos/brands/totalenergies.svg`
- `/logos/brands/tsmc.png`
- `/logos/brands/ulta-beauty.png`
- `/logos/brands/unitree.png`
- `/logos/brands/universal-studios.png`
- `/logos/brands/universal.svg`
- `/logos/brands/vacheron-constantin.png`
- `/logos/brands/vattenfall.png`
- `/logos/brands/vitasoy.png`
- `/logos/brands/volkswagen-group.png`
- `/logos/brands/volvo.svg`
- `/logos/brands/wanda.svg`
- `/logos/brands/warnerbros-word.png`
- `/logos/brands/watsons.png`
- `/logos/brands/wellcome.png`
- `/logos/brands/wells-fargo.png`
- `/logos/brands/xiaomi.svg`
- `/logos/burger-king.png`
- `/logos/calligaris.png`
- `/logos/chagee.png`
- `/logos/chatime.png`
- `/logos/chick-fil-a.png`
- `/logos/chilis.png`
- `/logos/costa-coffee.png`
- `/logos/cotti.png`
- `/logos/crunch-fitness.png`
- `/logos/dominos.png`
- `/logos/dunkin.png`
- `/logos/dutch-bros.png`
- `/logos/familymart.png`
- `/logos/five-guys.png`
- `/logos/gautier.png`
- `/logos/golds-gym.png`
- `/logos/gong-cha.png`
- `/logos/guming.png`
- `/logos/gyu-kaku.png`
- `/logos/happy-lamb.png`
- `/logos/hertz.png`
- `/logos/ink/armature.png`
- `/logos/ink/cadmus.png`
- `/logos/ink/carillon.png`
- `/logos/ink/corwin.png`
- `/logos/ink/halvard.png`
- `/logos/ink/keelson.png`
- `/logos/ink/lodeline.png`
- `/logos/ink/northfold.png`
- `/logos/ink/ostra.png`
- `/logos/ink/plinth.png`
- `/logos/ink/stannard.png`
- `/logos/ink/vaucanson.png`
- `/logos/investors/nvidia.png`
- `/logos/jersey-mikes.png`
- `/logos/jollibee.png`
- `/logos/juewei.png`
- `/logos/kfc.png`
- `/logos/kuafu.png`
- `/logos/kuka.png`
- `/logos/lawson.png`
- `/logos/ligne-roset.png`
- `/logos/linlee.png`
- `/logos/luckin-coffee.png`
- `/logos/mcdonalds.png`
- `/logos/meiyijia.png`
- `/logos/miniso.png`
- `/logos/mixue.png`
- `/logos/molly-tea.png`
- `/logos/naisnow.png`
- `/logos/natuzzi.png`
- `/logos/oppein.png`
- `/logos/paris-baguette.png`
- `/logos/pieology.png`
- `/logos/pizza-hut.png`
- `/logos/planet-fitness.png`
- `/logos/pollo-campero.png`
- `/logos/popeyes.png`
- `/logos/quanu.png`
- `/logos/qumei.png`
- `/logos/roche-bobois.png`
- `/logos/schmidt.png`
- `/logos/starbucks.png`
- `/logos/subway.png`
- `/logos/tantanxiang.png`
- `/logos/tastien.png`
- `/logos/tiger-sugar.png`
- `/logos/tim-hortons.png`
- `/logos/tous-les-jours.png`
- `/logos/ups-store.png`
- `/logos/wallace.png`
- `/logos/wendys.png`
- `/logos/wingstop.png`
- `/logos/yang-guofu.png`
- `/logos/yang-mingyu.png`
- `/logos/yi-dian-dian.png`
- `/logos/yogurtland.png`
- `/logos/yonny.png`
- `/logos/zhangliang.png`
- `/logos/zhengxin.png`
- `/logos/zhu-guangyu.png`

Government logos: the national emblem (国徽) and US federal seals are never on the wall; where a header sets the emblem beside a name, the view or the derived file keeps the name only. Not on the wall: Guangdong's outbound service system (a policy, no logo of its own) and Hangzhou Shangcheng's alliance (hzsc.gov.cn didn't answer on 2026-12-06).

Not on the wall yet: Lao Gan Ma (laoganma.com.cn answered 403 to every request on 2026-12-06) and Wuqiong (its site answers with a verification page, which isn't worked around). Stanley, Hydro Flask and Juewei (绝味) were already on the wall.

Not on the wall yet: AG1 (drinkag1.com answered 429 to an automated read on 2026-12-22, which isn't worked around, and Commons has no file found).

## The sponsors' strip (2026-12-25)

`scripts/sponsors/<name>.svg`, shown on every guide. Each is the brand's mark and its name as shapes, 24 units tall, the name's
capitals 14 units tall in all three. Drawings from @lobehub/icons-static-svg 1.107.0 (MIT), which redraws the brands' own logos:
`bytedance-color` + `bytedance-text` in the blue of `bytedance-brand-color` (#325AB4); `alibaba-text` beside the mark already here
(#FF6A00); DeepSeek's file is unchanged. ByteDance's and Alibaba's names were live type until this day and ran out of the frame on an
iPhone (docs/LESSONS.md).

Windows opened to the whole of their ink on the same day: `brands/dji.svg` (it was cut top and bottom), `brands/ralph-lauren.svg`,
`brands/accf.svg`. `npm run test:logos` holds every file to it.

## The wall of companies (2026-12-26)

`/logos/companies.svg` holds 78 marks, one `<symbol>` each, for the walls on /customers and /partners (the founder that day: "Add to customers
page Walmart, bytedance, meituan ... Also add to partners page"). `scripts/seo/companies.mjs` is the list; `npm run test:seo` fails a mark
without a row here, a row without a mark, and a place on a wall without either. The page says "Built for companies like these": nothing on
file says any of them is a customer or a partner, and the walls that do say so are others.

The rule above (the brand's own current site first) could not be met for most: the machine this was made on reaches package registries and
GitHub, and nothing else. So each comes from a collection kept up to date, by its version, or from a repository of the company's own, and was
looked at beside the others for being the newest (Walmart's heavier word, Verizon's without its check, HPE's three letters, the one in TOTVS's own docs). A company
that sends its own file replaces its row. How each became one ink: `scripts/art/logos/`.

The home page's wall has two more files: `/logos/brands/spacexsi.svg`, the same SpaceXSI wordmark by itself ("SPACEX" is all it says: the kit's
black file, SHA-256 `e2789764a71064f057b699d95e639376df041e8dc99986291ced523b1ea248b1`), and SAP's, recorded above. SpaceXSI's brand rules
(spacexsi.com/legal/brand-guidelines, read 2026-12-26) ask that the files be used as they are and never in a way that suggests SpaceXSI endorses
the site or misstates the relationship; the wall's words say only what we are built for.

| Symbol | Company | Source | SHA-256 of the source | How |
| --- | --- | --- | --- | --- |
| `walmart` | Walmart | @thesvg/icons 4.1.11 walmart | `513b36a5cbb7d24e2c621e53a76b85b18fe9674dacba09cd22a50757e693ced3` | as is |
| `google` | Google (Alphabet) | /logos/brands/google-word.svg | `a33a47a20c0ec6b0c13af43ae681bf73023e4a35f792cb055700e94d467f236d` | as is |
| `microsoft` | Microsoft | /logos/brands/microsoft.svg | `34ec1619e4a62515d67c5240fe5762ef5a1838fe67d2fb1fb0b001099cebf1db` | as is |
| `nvidia` | NVIDIA | pheralb/svgl nvidia-wordmark-light | `bdf5f3ae72bcfda892a686c03b7932985c694e9a9828643c980601bbc9e53cb4` | as is |
| `amazon` | Amazon | /logos/brands/amazon-word.svg | `3e499eed099aec3b9c24c4e6eb8d076b2414cf43fd7f293b199eccd40e06162f` | as is |
| `meta` | Meta | @thesvg/icons 4.1.11 meta/wordmark | `a8ab10e7bb41b92b7ac9ed9b785bb892a21d0d5a44be581e80007d8c11d439a6` | as is |
| `openai` | OpenAI | pheralb/svgl openai_wordmark_light | `b88314de4d1d4be19df6c160100fb9b7ec204d9a9a9b29457b1452abce47f30d` | as is |
| `anthropic` | Anthropic | pheralb/svgl anthropic_black_wordmark | `8881186cd4eeca6259631d6f0c96733049b9f9c597da283908cadc51f04a5005` | as is |
| `bytedance` | ByteDance 字节跳动 | @lobehub/icons-static-svg 1.107.0 bytedance-brand | `6b7890571ffdc6d7e3d09a8f9ba9dd3e5191a66a317a9317911ab18561b4a6de` | as is |
| `cisco` | Cisco | simple-icons 16.41.0 cisco | `005c240c62355768860ad0bb19820033bc840ee390192c7139f8777d78291391` | as is |
| `alibaba` | Alibaba | @lobehub/icons-static-svg 1.107.0 alibaba + @lobehub/icons-static-svg 1.107.0 alibaba-text | `9ecd942970e4616933c9e1c014f58ad31ea4c1775efefc4f41b55ea166f443ee / 7da16b8d80636ae41064a5902078a996522a943259fcaa97bf93b220f5ade8ff` | mark and name set side by side |
| `americanexpress` | American Express | simple-icons 16.41.0 americanexpress | `ff353acb8288d8466d45f757dd02106fbf464362a663160edd3f8d3f2347e0f4` | white cut out |
| `spacexsi` | SpaceX and SpaceXSI | SpaceXSI's brand kit (spacexsi.com/brand), wordmark, black, as don-linux/spacexsi-villahermosa carries it | `e2789764a71064f057b699d95e639376df041e8dc99986291ced523b1ea248b1` | as is |
| `target` | Target | simple-icons 16.41.0 target | `4085202ff6b3e3de8752f93bbc7677f37d7a3e8e868b60dda6a89e120a4f9948` | as is |
| `oracle` | Oracle | @thesvg/icons 4.1.11 oracle | `9df094765c7193710c94c818f65bd076be708a3b2cebd6756b877397f2eb8cd0` | as is |
| `tencent` | Tencent | @lobehub/icons-static-svg 1.107.0 tencent-text | `499184e5394e13c093d7a06a2887694cf0d70952fc6f67a9a9482c2330f112af` | as is |
| `homedepot` | The Home Depot | @thesvg/icons 4.1.11 home-depot | `d26a16b1874ef0c94e3e4127a8fd2b1663e47c57b98ef936e87c4d92f495f133` | white cut out |
| `att` | AT&T | detain/svg-logos at-t-logo-2016 | `f79cc55bcfc3b77c18061bf660ad80015db6b02c371e1a0e2b80a17b12e51c6b` | as is |
| `ibm` | IBM | gilbarbara/logos ibm | `4ab790217bc213342bca473358087bf2cdc8a102f529bbfcbb533a8857360dc2` | as is |
| `jd` | JD.com | cncf/landscape hosted_logos/jd.com.svg, where members give their own | `25deeda4e636722b1904002714f6ec2ad35e2792913e60a16d7dec1fd9a4904e` | the name alone: the dog beside it is a painting |
| `hp` | HP | simple-icons 16.41.0 hp | `29c08a63cdea89850876a3840d93096b4125151dbba17a27926a08f9f3b0f788` | as is |
| `verizon` | Verizon | saadgb/saadportfolio/assets/img/logos/verizon-logo.svg | `47d166acae271aaf5f4ffd2fec462268b589b10a942c42d1a102564fbd38cf89` | as is |
| `databricks` | Databricks | gilbarbara/logos databricks | `ff4c901b33c07f8a1f551965b05b527646b72a4223e488515fec8550f68d3a99` | as is |
| `siemens` | Siemens | radzenhq/radzen-blazor/src/logos/siemens.svg | `0aa60db65110f414575ba5cabcbd470c0b67bf5b3324cd056948ef3c4e1c361c` | as is |
| `fedex` | FedEx | simple-icons 16.41.0 fedex | `237e19475a22b0b9aea796c68d553097b30c4fefa951166fddbe829e806d26ee` | as is |
| `meituan` | Meituan 美团 | simple-icons 16.41.0 meituan | `851a1b8c8c050a609766cc7b64d3fd233b5838cecf638cecf30113f9e846817a` | as is |
| `mistral` | Mistral AI | @lobehub/icons-static-svg 1.107.0 mistral + @lobehub/icons-static-svg 1.107.0 mistral-text | `a06cfa54e7deff7f7544175b006b7f8a03fbc5624c44f7d553a44d07ea96e629 / 062ae336243badd51ca21763b30b722092cd265b7eefcb39df6b8641d883d60c` | mark and name set side by side |
| `telekom` | Deutsche Telekom | simple-icons 16.41.0 deutschetelekom | `02b09a7d3fee5623e033d87590a448a5c6d4bd65573d176a60db26648670884e` | as is |
| `intel` | Intel | simple-icons 16.41.0 intel | `25d0d4387af0999eb5dc79b165ecfd7b972ff43047406da533f3207ac92c0a57` | as is |
| `capitalone` | Capital One | @thesvg/icons 4.1.11 capital-one | `11561d385ef400af6ccc8ba3457a3183e9bc23f15233707ac20e33c89e5fcf2a` | as is |
| `ups` | UPS | simple-icons 16.41.0 ups | `175f7a34692e0539d3d52bc4ab69f8461ba68e2cab434345fb2516c6d094b1db` | as is |
| `perplexity` | Perplexity | pheralb/svgl perplexity_wordmark_light | `692b36e80a85c8255d828247f7e03051a60ef32800aeb2ef1f78890830ee03ab` | as is |
| `sap` | SAP | sap.com/dam/application/shared/logos/sap-logo-svg.svg, SAP's own header file | `f1d179ede6a6293481f6276b8ea23bb4387a0f348750a6415cf7da089085bb18` | white cut out |
| `cursor` | Cursor (Anysphere) | gilbarbara/logos cursor | `5d56c7772882a352070b93e1d0811a1942635e9811fde71a318fc4fb51e93379` | as is |
| `lowes` | Lowe's | @thesvg/icons 4.1.11 lowes | `84f4c4ab6e3ed3abe64150d4a693d8fc20df7a5614c7599caa7d853b79f47e31` | white cut out |
| `pingan` | Ping An 中国平安 | detain/svg-logos ping-an-2 | `0a473c1875b299dd0b54a8acf910bd27eeb0a741f804714c32f5c252c599a58b` | both names; the line of business under them, since changed, left out |
| `salesforce` | Salesforce | gilbarbara/logos salesforce | `64146dd7e51386eb07349e2003496ef5be920683a64a4e41d63c91684a107d3f` | white cut out |
| `cohere` | Cohere | gilbarbara/logos cohere | `d2151a182c335955a096269bf7d154ea6ec0d27da234947962b20190dfec0b6e` | as is |
| `vodafone` | Vodafone | simple-icons 16.41.0 vodafone (vodafone.com shows the speech mark alone) | `34f76381fbc56f72a21eec2f838650b206a1e8a8e669859e932b103f126ae2da` | as is |
| `huggingface` | Hugging Face | @lobehub/icons-static-svg 1.107.0 huggingface + @lobehub/icons-static-svg 1.107.0 huggingface-text | `de7f2c60f974b75b385116ef0dc6a9fa62f2fd7bf58156b5623301a5436b91c4 / e29e296dfc795040fc567abf8893c7b0c5be1cc18055eab2691298b265211814` | mark and name set side by side |
| `mercadolibre` | Mercado Libre | pheralb/svgl mercado-libre-wordmark | `9045dc1575d82ab15912142ea2e0189eb2b67821a7ae53b24d2169f12e118473` | white cut out |
| `dell` | Dell Technologies | simple-icons 16.41.0 dell | `be787bc8a294cecf64f7197b36f3f095583b2274f13ab336e7dabfe582353c45` | as is |
| `comcast` | Comcast | detain/svg-logos comcast | `a64c7d4325024d9d1370319794fffbc72f822fed266cf2a6372311bce5f40f84` | as is |
| `palantir` | Palantir | detain/svg-logos palantir-technologies-logo | `efb159a116d94bb2d480a1fe6044024a5be8214361cfc56ea651a15c30260e1b` | as is |
| `rakuten` | Rakuten | detain/svg-logos rakuten | `c613e65e3d9983d1ec38838c3a0a71655c71b53832a65dc2a632a33769bd6356` | as is |
| `elevenlabs` | ElevenLabs | gilbarbara/logos elevenlabs | `925db021f46939e6bbe794bbc47d26b5f07fe6dacaf3dde3175d7daf059b231f` | as is |
| `hpe` | Hewlett Packard Enterprise | homarr-labs/dashboard-icons/svg/hpe.svg | `18ceb6c9b927255ddad2e117eca135e7b28a6c0428f85765ce58474e47e88119` | as is |
| `naver` | Naver | detain/svg-logos naver-2 | `aba49be098cd96cab20d790e234ea5e9ef95d40a14b48e8d976172a833f3fcfb` | as is |
| `grab` | Grab | detain/svg-logos grab | `6afbf626c8f5456190214b357a2b706e9ed8147cc9b2851b0ccf24d3ed2e34e9` | as is |
| `aws` | Amazon Web Services | @thesvg/icons 4.1.11 aws/mono | `678e59e19a70aecc94ed5085d115c24e634dbb4990a1a75a2bac64d5a363281b` | as is |
| `telefonica` | Telefónica | detain/svg-logos telefonica-5 | `bbb8974f1ea8776003b1060357d7d379c3482de6c5fc18c5818411577012517f` | as is |
| `scale` | Scale AI | scale.com's wordmark, the file recorded here before 2026-12-26 | `92d042b8bfad709243c2c0387102c07bef008dcf398e6072d1af05a8e2afdf77` | as is |
| `dbs` | DBS | Honey-Universal-Digital-Private-Limited/honeystudyabroad/public/logos/dbs-bank.svg | `17db6c6208625a56acd0380b00747a5b6db8a79f2adbe272844f0cff6ba923c7` | white cut out |
| `snowflake` | Snowflake | gilbarbara/logos snowflake | `ec9a922fe3abe4862f79acf519bae9a40b37cfe95f300808e483c7d231108700` | as is |
| `singtel` | Singtel | detain/svg-logos singtel | `84f0664224ea5615cf32af4453377b23643e524dd9e92461366ac2a016d0c175` | as is |
| `glean` | Glean | warith-harchaoui/does-ai-money-go-round-in-circles/data/logos/glean.svg | `7ad7fd129054cfe9e456a6042021f410fd298f1871441b259e0f7d3680b620fe` | as is |
| `shopee` | Shopee (Sea Limited) | detain/svg-logos shopee-1 | `d287b3e2075c36ffce8443031397584468070326895bb903197dd0e85beff37c` | white cut out |
| `servicenow` | ServiceNow | flanksource/flanksource-icons/svg/servicenow-logo.svg | `933d759a5dcd436b102807f1ddbf2aa90ce8404f17b772220675580a28d5913d` | as is |
| `claro` | Claro (América Móvil) | detain/svg-logos claro | `f82ab06f90149eafb295d2b89f4934690c1d588e9a93771bbf7cc36806d1561b` | white cut out |
| `sierra` | Sierra | mhacks/mhacks-live/public/images/companies/sierra.svg | `d268e84bb63b1de48b37727da89381ce4e72ac0ea5f2bd17b08d9492d86a28c9` | as is |
| `ocbc` | OCBC | akhmdrdlo/myaccountant public/logos/ocbc.svg | `a936027aab9aa82c1b8cf825092449988c893c3d74022254f5f8e92ad3e09595` | as is |
| `atlassian` | Atlassian | ApoorvSaxena/lozad.js/brands/atlassian.svg | `33396120dc029677cc929fd61e5b43b6d00a0b97257c374499389b5e592899b5` | as is |
| `telkom` | Telkom Indonesia | riezaf51/next-portofolio/public/company_logos/telkom-indonesia.svg | `3d35bc0ad9fd009d21b4220c55b76ef815cf639aa0f12b2b82618d701d4ef56a` | white cut out |
| `harvey` | Harvey | harvey.ai's header wordmark, the picture recorded here on 2026-12-07 | `b84752c032cdb0f9f813c4678011c3d5a5a9f5ad1e1054eb258dcd92c52bfa34` | drawn round the picture's edge at 3x |
| `takealot` | Takealot | FelixTellmann/flext/src/assets/tech-logos/takealot.svg | `6bd1e9ab72e71103aa790d95d285ede16896a8edb912649b93fa56cf40476cca` | white cut out |
| `xero` | Xero | simple-icons 16.41.0 xero | `dd5e32b56b284d6cb642d0de47247793bd0714f095bbbd5a21491c0c578fbac8` | white cut out |
| `telstra` | Telstra | @thesvg/icons 4.1.11 telstra | `788d85143e52a529f97df1c540184804ded26c0e645fbe8a395d7f82d6580e75` | the lit side at half ink |
| `runway` | Runway | gilbarbara/logos runway | `252bf7a3fef3e310eee362040e6cf8ff08a8ee471cd22874d81cb89a959d66b4` | as is |
| `paystack` | Paystack | detain/svg-logos paystack-2 | `e06ecc86ac9a88bef2844c0c39658d8aa87c4c3858868835b21fcfe29966fb10` | as is |
| `zoho` | Zoho | simple-icons 16.41.0 zoho | `6571537c1ebb1c0cbea06d94c403d7e4e0685499c963996b559485d5aa013b9b` | as is |
| `mtn` | MTN Group | detain/svg-logos mtn-3 | `b26be6425e286305a45330f1b98053632e3ab2109c01bce58c94fd64f23a07fb` | as is |
| `totvs` | TOTVS | totvs/totvstec-doc, TOTVS's own repository, static/img/totvs/totvs-logo.svg | `3e095490dbcdad0eef70adb9e28118b99b2caad6fe84688a66f1d2eba6d31d35` | as is |
| `prosus` | Prosus | @thesvg/icons 4.1.11 prosus/wordmark | `94dcfd1fbc84d7997ccfae0705018f7290b48d3ad38ca68dc012c351947dc153` | as is |
| `freshworks` | Freshworks | samsolit-india/maa-dump/front-end/assets/5f16ec24d8bd7908a5d24625/5f46bc42a86b540f5cf78af8_freshworks-logo.svg | `359beac13a464d94d203ed263a526d851d8ceda7d43604f460b56300129c9c10` | as is |
| `vodacom` | Vodacom | VeriGate-Org/verigate/verigate-public-website/public/logos/vodacom.svg | `d39c9bac75a73803c03dd53f1f6f6e1eab663115efd47d396e848e4c8d60a5a8` | as is |
| `flutterwave` | Flutterwave | detain/svg-logos flutterwave-2 | `c6159be1b8507eec011c50676500d5f92ddf6bc7222c44c3301f77f2f5e78282` | as is |
| `naspers` | Naspers | monopolies/monopolies.net/logos/naspers/naspers.svg | `87b059618dc0bd85e7ba7fbfde969e8c87a1f1e74a5c2a83839f6338ba6049d5` | as is |
| `americamovil` | América Móvil | detain/svg-logos america-movil.svg | `e46e47366c0bf0c88539805a5109846021d8fd77ea7667774e5704f2b9ca0374` | drawn round its edge: the file is 380 slices of a gradient |
