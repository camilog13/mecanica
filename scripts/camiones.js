const fs=require('fs');const R=process.argv[2]+'/data/';
const ms=JSON.parse(fs.readFileSync(R+'motores.json'));const vs=JSON.parse(fs.readFileSync(R+'vehiculos.json'));
const M=(id,nombre,fabricante,cil,cc)=>({id,nombre,fabricante,combustible:'diesel',cilindros:cil,cilindradaCc:cc});
const motores=[
 M('cummins-isf-28','2.8 ISF','Cummins',4,2776),M('cummins-isf-38','3.8 ISF','Cummins',4,3760),M('cummins-isb-67','6.7 ISB','Cummins',6,6690),
 M('cummins-isl-89','8.9 ISL','Cummins',6,8900),M('cummins-isx-15','15 ISX','Cummins',6,14950),
 M('isuzu-4jj1','3.0 4JJ1-TC','Isuzu',4,2999),M('isuzu-4hk1','5.2 4HK1-TC','Isuzu',4,5193),M('isuzu-6hk1','7.8 6HK1-TC','Isuzu',6,7790),
 M('hino-n04c','4.0 N04C','Hino',4,4009),M('hino-j05e','5.1 J05E','Hino',4,5123),M('hino-j08e','7.7 J08E','Hino',6,7684),
 M('fuso-4p10','3.0 4P10','Mitsubishi Fuso',4,2998),M('hyundai-d4ga','3.9 D4GA','Hyundai',4,3933),
 M('mb-om924','4.8 OM924','Mercedes-Benz',4,4800),M('mb-om926','7.2 OM926','Mercedes-Benz',6,7200),M('mb-om457','12.0 OM457','Mercedes-Benz',6,11967),M('mb-om471','12.8 OM471','Mercedes-Benz',6,12809),
 M('volvo-d13','12.8 D13','Volvo',6,12777),M('volvo-d11','10.8 D11','Volvo',6,10837),M('scania-dc13','13 DC13','Scania',6,12740),
 M('detroit-dd15','14.8 DD15','Detroit Diesel',6,14800),M('paccar-mx13','12.9 MX-13','PACCAR',6,12900),M('iveco-cursor13','12.9 Cursor 13','FPT Iveco',6,12880),
 M('man-d08','6.9 D08','MAN',6,6871),M('weichai-wd615','9.7 WD615','Weichai',6,9726),M('weichai-wp12','11.6 WP12','Weichai',6,11596),
];
const C=(id,tipo,nombre)=>({id,tipo,nombre});
const m5=C('m5','mecanica','Mecánica de 5 velocidades'),m6=C('m6','mecanica','Mecánica de 6 velocidades'),m9=C('m9','mecanica','Mecánica de 9 velocidades'),
 m10=C('m10','mecanica','Mecánica de 10 velocidades'),m12=C('m12','mecanica','Mecánica de 12 velocidades'),m16=C('m16','mecanica','Mecánica de 16 velocidades'),m18=C('m18','mecanica','Mecánica de 18 velocidades');
const T=(id,marca,modelo,generacion,anios,motores,cajas,clase,extra={})=>({id,marca,modelo,generacion,anios,motores,tipo:'camion',clase,traccion:'Trasera',carroceria:'camion',cajas,...extra});
const liv={frenos:'hidraulico',frenoTrasero:'tambor',voltaje:12};
const pes={frenos:'aire',voltaje:24};
const camiones=[
 T('jac-1040-2012','JAC','1040','HFC1040',[2012,2022],['cummins-isf-28'],[m5],'liviano',liv),
 T('foton-aumark-2014','Foton','Aumark','BJ1049 / BJ1069',[2014,2023],['cummins-isf-28','cummins-isf-38'],[m5,m6],'liviano',liv),
 T('isuzu-nlr-2015','Isuzu','NLR','Serie N',[2015,2024],['isuzu-4jj1'],[m5],'liviano',liv),
 T('isuzu-npr-2010','Isuzu','NPR / NQR','Serie N',[2010,2024],['isuzu-4hk1'],[m6],'liviano',liv),
 T('fuso-canter-2012','Mitsubishi Fuso','Canter','Octava generación',[2012,2023],['fuso-4p10'],[m5,C('dct6','doble-embrague','Duonic de doble embrague, 6 velocidades')],'liviano',liv),
 T('hino-300-2011','Hino','Serie 300','Dutro',[2011,2023],['hino-n04c'],[m5,m6],'liviano',liv),
 T('hyundai-hd65-2015','Hyundai','HD65 / HD78','Mighty',[2015,2023],['hyundai-d4ga'],[m5],'liviano',liv),
 T('hino-500-2015','Hino','Serie 500','FC / GH',[2015,2024],['hino-j05e','hino-j08e'],[m6,m9],'mediano'),
 T('isuzu-frr-2015','Isuzu','FRR','Serie F',[2015,2024],['isuzu-4hk1'],[m6],'mediano'),
 T('isuzu-fvr-2015','Isuzu','FVR','Serie F',[2015,2024],['isuzu-6hk1'],[m6,m9],'mediano'),
 T('volkswagen-delivery-2018','Volkswagen','Delivery','Segunda generación',[2018,2024],['cummins-isf-38'],[m5,m6],'mediano'),
 T('mercedes-benz-atego-2012','Mercedes-Benz','Atego','Atego 2',[2012,2023],['mb-om924','mb-om926'],[m6,m9],'mediano'),
 T('ford-cargo-2012','Ford','Cargo','Cargo 1723 / 2429',[2012,2019],['cummins-isb-67'],[m6,m9],'mediano'),
 T('volkswagen-constellation-2006','Volkswagen','Constellation','Constellation',[2006,2022],['man-d08','cummins-isl-89'],[m9,m16],'pesado',pes),
 T('volvo-fh-2013','Volvo','FH','Cuarta generación',[2013,2024],['volvo-d13'],[C('amt12','amt','I-Shift automatizada de 12 velocidades'),m16],'pesado',pes),
 T('volvo-fmx-2014','Volvo','FM / FMX','Cuarta generación',[2014,2024],['volvo-d11','volvo-d13'],[C('amt12','amt','I-Shift automatizada de 12 velocidades')],'pesado',pes),
 T('scania-r-2017','Scania','Serie R / G','Nueva generación',[2017,2024],['scania-dc13'],[C('amt12','amt','Opticruise automatizada de 12+2 velocidades')],'pesado',pes),
 T('mercedes-benz-actros-2012','Mercedes-Benz','Actros','Actros 4 (MP4)',[2012,2022],['mb-om471'],[C('amt12','amt','PowerShift automatizada de 12 velocidades')],'pesado',pes),
 T('mercedes-benz-axor-2006','Mercedes-Benz','Axor','Axor',[2006,2018],['mb-om457'],[m16],'pesado',pes),
 T('freightliner-cascadia-2008','Freightliner','Cascadia','Primera generación',[2008,2017],['detroit-dd15','cummins-isx-15'],[m10,m18],'pesado',pes),
 T('kenworth-t800-2005','Kenworth','T800','T800',[2005,2022],['cummins-isx-15','paccar-mx13'],[m10,m18],'pesado',pes),
 T('international-prostar-2008','International','ProStar','ProStar',[2008,2017],['cummins-isx-15'],[m10,m18],'pesado',pes),
 T('iveco-stralis-2013','Iveco','Stralis','Hi-Way',[2013,2019],['iveco-cursor13'],[C('amt12','amt','Hi-Tronix automatizada de 12 velocidades'),m16],'pesado',pes),
 T('sinotruk-howo-2010','Sinotruk','HOWO','HOWO A7 / ZZ',[2010,2022],['weichai-wd615'],[m10],'pesado',pes),
 T('shacman-x3000-2016','Shacman','X3000','X3000',[2016,2024],['weichai-wp12'],[m12],'pesado',pes),
];
for(const m of motores)if(!ms.some(x=>x.id===m.id))ms.push(m);
for(const v of camiones){const i=vs.findIndex(x=>x.id===v.id);if(i>=0)vs[i]={...vs[i],...v};else vs.push(v)}
// La Porter es un camión liviano
const por=vs.find(x=>x.id==='hyundai-porter-2012');if(por){por.tipo='camion';por.clase='liviano';por.frenos='hidraulico';}
fs.writeFileSync(R+'motores.json',JSON.stringify(ms,null,2)+'\n');fs.writeFileSync(R+'vehiculos.json',JSON.stringify(vs,null,2)+'\n');
console.log('camiones',vs.filter(v=>v.tipo==='camion').length,'motores',ms.length,'vehiculos',vs.length);
