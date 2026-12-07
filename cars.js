// Karlık Auto ilanları — kaynak: karlikauto.sahibinden.com (7 Aralık 2026'da okundu, 8 ilan)
// color: 3D gövde rengi (ilandaki renge göre). type: "car" ya da "moto".
window.SHOP = {
  name: "Karlık Auto",
  address: "Kayabaşı Mah. Ulubatlı Hasan Cad. Giriş Kayaşehir C6 Blok No: 2/4, İç Kapı P, 34480 Başakşehir / İstanbul",
  phone: "0507 096 30 46",
  mobile: "0544 956 28 44 (Yasin Karlık)",
  hours: "Her gün 09:00 – 20:00",
  lat: 41.0988189,
  lng: 28.7701989,
  store: "https://karlikauto.sahibinden.com"
};

const P = (id, codes) => {
  // sahibinden photo path: photos/<last 6 digits in pairs>/x5_<id><code>.jpg
  const d = id.slice(-6, -4), e = id.slice(-4, -2), f = id.slice(-2);
  return codes.map((k) => `https://i0.shbdn.com/photos/${d}/${e}/${f}/x5_${id}${k}.jpg`);
};
const U = (slug) => `https://www.sahibinden.com/ilan/${slug}/detay`;

window.CARS = [
  { id: "1350569525", type: "car", title: "Mercedes-Benz C 200 d Avantgarde", year: 2016, km: 121000, price: 1929000,
    fuel: "Dizel", gear: "Otomatik", body: "Sedan", power: "136 hp", engine: "1598 cc", drive: "Arkadan itiş",
    colorName: "Siyah", color: "#111315", note: "Şase, podye, airbag orijinal. Tramer 130.000 TL (far değişimi).",
    url: U("vasita-otomobil-mercedes-benz-karlik-auto-mercedes-c200d-avantgarde-121.000-km-hatasiz-1350569525"),
    photos: P("1350569525", ["f8n","gk1","m6e","skh","ouv","hfc","nay","1e3","4f4","6jb","gxc","5by","xf5","1zy","uhw","jgt","scr","omm","73u","w2p","axc","lpp"]), shots: P("1350569525", ["ouv", "gk1", "1zy", "hfc"]) },
  { id: "1332390193", type: "car", glb: "assets/a3.glb", len: 4.35, paintMats: ["carpaint"], model3d: { uid: "9c3afd8e62c7486b81d7d2d258f02c5b", name: "Audi S3 Sportback 8Y (A3 ile aynı kasa)", author: "Gerda", license: "Sketchfab Free Standard" }, title: "Audi A3 Sportback 35 TFSI Advanced", year: 2021, km: 110000, price: 1819000,
    fuel: "Benzin (hafif hibrit)", gear: "Otomatik", body: "Hatchback 5 kapı", power: "150 hp", engine: "1498 cc", drive: "Önden çekiş",
    colorName: "Siyah", color: "#15171a", note: "Cam tavan, elektrikli koltuk. Şaseler orijinal. Tramer 520.000 TL.",
    url: U("vasita-otomobil-audi-karlik-auto-audi-a3-35tfsi-advanced-cam-tavan-elk-koltuk-1332390193"),
    photos: P("1332390193", ["xdj","52c","l9z","21v","emy","ugl","yh2","01g","cak","r87","btm","w2o","mtk","g8s","jgj","2c7","g9o","x9h","ncr","6eg","kn9","dzy","98p","n7i","jt9"]), shots: P("1332390193", ["emy", "52c", "jt9", "btm"]) },
  { id: "1350564666", type: "car", glb: "assets/q2.glb", len: 4.19, paintMats: ["Material_2125660045"], matFix: { Rubber_Rough: { color: "#151515", roughness: 0.9 }, Rubber_Rough222: { color: "#1c1c1c", roughness: 0.85 }, Material_2125659018: { color: "#0a0d10", roughness: 0.05, metalness: 0.2, opacity: 0.55 }, Material_2125659015: { color: "#8a0d10", roughness: 0.2 } }, model3d: { uid: "7b485f02575649159376be7c0670112b", name: "Audi Q2", author: "Nieve5677", license: "CC BY 4.0" }, title: "Audi Q2 1.6 TDI Design", year: 2018, km: 98000, price: 1699000,
    fuel: "Dizel", gear: "Otomatik", body: "SUV", power: "116 hp", engine: "1598 cc", drive: "Önden çekiş",
    colorName: "Gri", color: "#7b8086", note: "Cam tavan, elektrikli bagaj, geri görüş kamerası, hız sabitleme.",
    url: U("vasita-arazi-suv-pickup-audi-karlik-auto-2018-audi-q2-1.6tdi-design-cam-tavan-elk-bagaj-1350564666"),
    photos: P("1350564666", ["3hc","eui","9o6","vpl","a1v","5o7","2sa","n80","xgm","6ak","l1r","c49","txb","5ak","xjy","sbd","anx","x1g","8jn","jc1","wn7","5z6","pi6","6yc","o88","1bx","0nm"]), shots: P("1350564666", ["a1v", "eui", "6yc", "l1r"]) },
  { id: "1339434802", type: "car", glb: "assets/passat.glb", len: 4.77, paintMats: ["primary"], model3d: { uid: "98c3a29331834026838439c38e5a97e4", name: "Volkswagen Passat B8", author: "romanian_guy_0069", license: "CC BY 4.0" }, title: "Volkswagen Passat 1.6 TDI Comfortline", year: 2018, km: 70000, price: 1695000,
    fuel: "Dizel", gear: "Otomatik", body: "Sedan", power: "120 hp", engine: "1598 cc", drive: "Önden çekiş",
    colorName: "Lacivert", color: "#1b2947", note: "Lansman rengi. Şase, podye, airbag orijinal. Tramer 200.000 TL. Muayene 01/2028.",
    url: U("vasita-otomobil-volkswagen-karlik-auto-2018-vw-passat-1.6-tdi-comfortline-lansman-renk-1339434802"),
    photos: P("1339434802", ["8h7","dm7","w04","3sg","zpt","4vl","7xd","yto","h44","3m0","3fy","p5m","2rx","kkb","eax","8ot","osn","enx","np3","nhi","lfx","gip","ea1","l0e","u77","0wg","eon","uym"]), shots: P("1339434802", ["zpt", "dm7", "u77", "3fy"]) },
  { id: "1354016916", type: "car", title: "Nissan Juke 1.6 Skypack", year: 2018, km: 58000, price: 1169000,
    fuel: "Benzin", gear: "Otomatik", body: "Crossover", power: "117 hp", engine: "1598 cc", drive: "Önden çekiş",
    colorName: "Kırmızı", color: "#a8111a", note: "Hatasız, boyasız, tramersiz. Cam tavan.",
    url: U("vasita-arazi-suv-pickup-nissan-karlik-auto-nissan-juke-1.6-skypack-hatasiz-cam-tvn-58xxx-km-1354016916"),
    photos: P("1354016916", ["cul","b8c","uni","gbv","l3u","t9k","7bl","n5k","tny","9og","2xj","ip8","hsv","5ed","1cy","n4s","9jv","s9l","2up","50s","5db"]), shots: P("1354016916", ["l3u", "b8c", "50s", "t9k"]) },
  { id: "1336560201", type: "car", title: "Peugeot 208 1.2 PureTech Prime Selection", year: 2022, km: 64000, price: 1065000,
    fuel: "Benzin", gear: "Otomatik", body: "Hatchback 5 kapı", power: "100 hp", engine: "1199 cc", drive: "Önden çekiş",
    colorName: "Sarı", color: "#e0b11c", note: "Ağır bakım, triger ve lastikler yeni. Ön şase, podye, airbag orijinal. Tramer 209.000 + 59.000 TL.",
    url: U("vasita-otomobil-peugeot-karlik-auto-2022-peugeot-208-prime-selection-64.000-km-1336560201"),
    photos: P("1336560201", ["i25","jxc","cak","f64","ypx","ewh","n55","wf7","prl","3s6","vo8","n4j","2s6","pes","sc4","xgc","jw2","a71","1wc","dhk","fmh"]), shots: P("1336560201", ["ypx", "jxc", "fmh", "ewh"]) },
  { id: "1302437787", type: "car", glb: "assets/hilux.glb", len: 5.33, paintMats: ["Pintura"], eye: [0.4, 1.38, 0.55], model3d: { uid: "ab6964baf1154eaebc97133c58c9119d", name: "Toyota Hilux SR 2016", author: "David_Holiday", license: "CC BY 4.0" }, title: "Toyota Hilux 2.8 Hi-Cruiser 4x4", year: 2016, km: 262000, price: 959000,
    fuel: "Dizel", gear: "Otomatik", body: "Pickup", power: "177 hp", engine: "2755 cc", drive: "4x4",
    colorName: "Turuncu", color: "#c8561a", note: "Geri görüş kamerası, anahtarsız giriş, navigasyon, hız sabitleme.",
    url: U("vasita-arazi-suv-pickup-toyota-karlik-auto-toyota-hilux-2.8-hi-cruiser-4x4-1302437787"),
    photos: P("1302437787", ["oia","am1","88y","zhm","912","v5l","bak","klp","zx6","63i","fn0","4ij","fpm","pno","9u7"]), shots: P("1302437787", ["912", "am1", "fpm", "v5l"]) },
  { id: "1207026570", type: "moto", title: "Vespa GTS 125 Supersport", year: 2024, km: 6001, price: 239000,
    fuel: "Benzin", gear: "Otomatik", body: "Scooter", power: "25 hp'e kadar", engine: "125 cc", drive: "—",
    colorName: "Yeşil", color: "#4f7f3a", note: "Hatasız, çiziksiz. Orijinal Vespa top case, paspas, denge topuzu. Kredi kartı geçerli.",
    url: U("vasita-motosiklet-vespa-karlik-auto-vespa-gts-125-supersport-top-case-1207026570"),
    photos: P("1207026570", ["lg6","zde","of8","t51","fhh","ow2","jvo","sa3","sjc","4la","7tx","r7l"]), shots: P("1207026570", ["fhh", "lg6", "ow2", "of8"]) }
];
