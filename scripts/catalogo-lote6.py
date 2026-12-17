"""Lote 6: más autos, camionetas y camiones. Uso: python3 scripts/catalogo-lote6.py <raiz-del-repo>"""
import json, re, sys, unicodedata
RAIZ = sys.argv[1]
def slug(s):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

# id: (nombre, fabricante, combustible, cilindros, cc, distribucion)
M = {
 'toyota-2kd-ftv': ('2.5 2KD-FTV', 'Toyota', 'diesel', 4, 2494, 'correa'),
 'toyota-1kd-ftv': ('3.0 1KD-FTV', 'Toyota', 'diesel', 4, 2982, 'correa'),
 'toyota-1nz-fe': ('1.5 1NZ-FE', 'Toyota', 'bencina', 4, 1497, 'cadena'),
 'toyota-2nz-fe': ('1.3 2NZ-FE', 'Toyota', 'bencina', 4, 1298, 'cadena'),
 'toyota-1kr-vet': ('1.0 Turbo 1KR-VET', 'Toyota', 'bencina', 3, 998, 'cadena'),
 'toyota-1vd-ftv': ('4.5 V8 1VD-FTV', 'Toyota', 'diesel', 8, 4461, None),
 'toyota-1hz': ('4.2 1HZ', 'Toyota', 'diesel', 6, 4164, 'correa'),
 'toyota-f33a-ftv': ('3.3 V6 F33A-FTV', 'Toyota', 'diesel', 6, 3345, None),
 'toyota-v35a-fts': ('3.5 V6 Twin Turbo V35A-FTS', 'Toyota', 'bencina', 6, 3445, 'cadena'),
 'toyota-1zz-fe': ('1.8 1ZZ-FE', 'Toyota', 'bencina', 4, 1794, 'cadena'),
 'toyota-3zz-fe': ('1.6 3ZZ-FE', 'Toyota', 'bencina', 4, 1598, 'cadena'),
 'toyota-2az-fe': ('2.4 2AZ-FE', 'Toyota', 'bencina', 4, 2362, 'cadena'),
 'hyundai-alpha-14': ('1.4 Alpha II G4EE', 'Hyundai', 'bencina', 4, 1399, 'correa'),
 'hyundai-alpha-16': ('1.6 Alpha II G4ED', 'Hyundai', 'bencina', 4, 1599, 'correa'),
 'hyundai-epsilon-11': ('1.1 Epsilon G4HG', 'Hyundai', 'bencina', 4, 1086, 'correa'),
 'hyundai-beta-20': ('2.0 Beta II G4GC', 'Hyundai', 'bencina', 4, 1975, 'correa'),
 'hyundai-38-lambda': ('3.8 V6 Lambda II', 'Hyundai', 'bencina', 6, 3778, 'cadena'),
 'kia-j2-27': ('2.7 J2 diésel', 'Kia', 'diesel', 4, 2665, 'correa'),
 'chevrolet-f14d3': ('1.4 F14D3', 'Chevrolet', 'bencina', 4, 1399, 'correa'),
 'chevrolet-f16d3': ('1.6 F16D3', 'Chevrolet', 'bencina', 4, 1598, 'correa'),
 'chevrolet-t18sed': ('1.8 T18SED', 'Chevrolet', 'bencina', 4, 1796, 'correa'),
 'chevrolet-b10d': ('1.0 B10D', 'Chevrolet', 'bencina', 4, 995, 'cadena'),
 'chevrolet-n400-15': ('1.5', 'Chevrolet', 'bencina', 4, 1485, None),
 'nissan-ga16de': ('1.6 GA16DE', 'Nissan', 'bencina', 4, 1597, 'cadena'),
 'mitsubishi-4d56': ('2.5 4D56', 'Mitsubishi', 'diesel', 4, 2477, 'correa'),
 'mitsubishi-4g18': ('1.6 4G18', 'Mitsubishi', 'bencina', 4, 1584, 'correa'),
 'mitsubishi-4m41': ('3.2 4M41 DI-D', 'Mitsubishi', 'diesel', 4, 3200, None),
 'psa-14-tu3': ('1.4 TU3', 'PSA', 'bencina', 4, 1360, 'correa'),
 'psa-16-tu5': ('1.6 TU5', 'PSA', 'bencina', 4, 1587, 'correa'),
 'psa-20-bluehdi': ('2.0 BlueHDi', 'PSA', 'diesel', 4, 1997, 'correa'),
 'psa-22-bluehdi': ('2.2 BlueHDi', 'PSA', 'diesel', 4, 2179, None),
 'peugeot-19-turbodiesel': ('1.9 Turbo diésel', 'Peugeot', 'diesel', 4, 1897, None),
 'renault-k9k': ('1.5 dCi K9K', 'Renault', 'diesel', 4, 1461, 'correa'),
 'renault-k7j': ('1.4 K7J', 'Renault', 'bencina', 4, 1390, 'correa'),
 'fiat-23-multijet': ('2.3 Multijet F1A', 'FPT', 'diesel', 4, 2287, 'correa'),
 'vw-id4-ev': ('Eléctrico ID.4', 'Volkswagen', 'electrico', 0, None, None),
 'honda-j35': ('3.5 V6 J35', 'Honda', 'bencina', 6, 3471, 'correa'),
 'chery-16': ('1.6', 'Chery', 'bencina', 4, 1597, None),
 'changan-14': ('1.4', 'Changan', 'bencina', 4, 1399, None),
 'changan-16': ('1.6', 'Changan', 'bencina', 4, 1598, None),
 'changan-15t': ('1.5 Turbo', 'Changan', 'bencina', 4, 1494, None),
 'changan-20t': ('2.0 Turbo', 'Changan', 'bencina', 4, 1998, None),
 'jac-15': ('1.5', 'JAC', 'bencina', 4, 1499, None),
 'baic-15': ('1.5', 'BAIC', 'bencina', 4, 1499, None),
 'dfsk-15': ('1.5', 'DFSK', 'bencina', 4, 1498, None),
 'kaiyi-15': ('1.5', 'Kaiyi', 'bencina', 4, 1498, None),
 # Camiones
 'scania-dc09': ('9.3 DC09', 'Scania', 'diesel', 5, 9290, None),
 'iveco-f1c-30': ('3.0 F1C', 'FPT Iveco', 'diesel', 4, 2998, None),
 'fpt-n67': ('6.7 NEF N67', 'FPT Iveco', 'diesel', 6, 6728, None),
 'man-d2676': ('12.4 D2676', 'MAN', 'diesel', 6, 12419, None),
 'paccar-mx11': ('10.8 MX-11', 'PACCAR', 'diesel', 6, 10837, None),
 'renault-dti13': ('12.8 DTI 13', 'Renault Trucks', 'diesel', 6, 12777, None),
 'hino-e13c': ('12.9 E13C', 'Hino', 'diesel', 6, 12913, None),
 'faw-ca6dm': ('11.0 CA6DM', 'FAW', 'diesel', 6, 11040, None),
 'mack-mp8': ('12.8 MP8', 'Mack', 'diesel', 6, 12777, None),
}

D, T, A, TI = 'Delantera', 'Trasera o 4x4', 'Integral', 'Trasera o integral'
MP, DH, ER, ML = 'mcpherson', 'doble-horquilla', 'eje-rigido', 'multibrazo'
# (marca, modelo, generacion, desde, hasta, motores, traccion, carroceria, suspDel, frenoTras, cajas)
V = [
 ('Toyota','Hilux','Sexta y séptima generación (AN10 / AN20)',2005,2015,['toyota-2kd-ftv','toyota-1kd-ftv','toyota-2tr-fe'],T,'pickup',DH,'tambor',[('M5',None),('A4',['toyota-1kd-ftv','toyota-2tr-fe'])]),
 ('Toyota','Yaris','XP90',2006,2013,['toyota-1nz-fe','toyota-2nz-fe'],D,'sedan',MP,'tambor',[('M5',None),('A4',None)]),
 ('Toyota','Yaris Cross','Primera generación',2024,None,['toyota-2nr-ve'],D,'suv',MP,None,[('CVT',None)]),
 ('Toyota','Raize','Primera generación',2021,None,['toyota-1kr-vet'],D,'suv',MP,'tambor',[('M5',None),('CVT',None)]),
 ('Toyota','Land Cruiser 70','Serie 70',2007,None,['toyota-1vd-ftv','toyota-1hz'],T,'pickup',ER,'tambor',[('M5',None)]),
 ('Toyota','Land Cruiser 300','J300',2022,None,['toyota-f33a-ftv','toyota-v35a-fts'],T,'suv',DH,'disco',[('A10',None)]),
 ('Toyota','Corolla','E120',2002,2008,['toyota-1zz-fe','toyota-3zz-fe'],D,'sedan',MP,None,[('M5',None),('A4',None)]),
 ('Toyota','Tundra','Tercera generación',2022,None,['toyota-v35a-fts'],T,'pickup',DH,'disco',[('A10',None)]),
 ('Toyota','Highlander','XU70',2020,None,['toyota-2gr-fks','toyota-a25a-fxs'],A,'suv',MP,'disco',[('A8',['toyota-2gr-fks'])]),
 ('Toyota','Sienna','XL40',2021,None,['toyota-a25a-fxs'],TI,'van',MP,'disco',[]),
 ('Toyota','RAV4','XA30',2006,2012,['toyota-2az-fe'],A,'suv',MP,'disco',[('M5',None),('A4',None)]),
 ('Hyundai','Accent','MC',2006,2011,['hyundai-alpha-14','hyundai-alpha-16'],D,'sedan',MP,'tambor',[('M5',None),('A4',None)]),
 ('Hyundai','Getz','TB',2002,2011,['hyundai-epsilon-11','hyundai-alpha-14'],D,'hatchback',MP,'tambor',[('M5',None),('A4',None)]),
 ('Hyundai','Tucson','JM',2005,2010,['hyundai-beta-20'],A,'suv',MP,'disco',[('M5',None),('A4',None)]),
 ('Hyundai','Elantra','HD',2007,2011,['hyundai-gamma-16'],D,'sedan',MP,None,[('M5',None),('A4',None)]),
 ('Hyundai','Palisade','LX2',2020,None,['hyundai-38-lambda','hyundai-22-crdi'],A,'suv',MP,'disco',[('A8',None)]),
 ('Hyundai','i10','PA',2008,2013,['hyundai-epsilon-11','hyundai-kappa-12'],D,'hatchback',MP,'tambor',[('M5',None),('A4',None)]),
 ('Kia','Rio','JB',2006,2011,['hyundai-alpha-14','hyundai-alpha-16'],D,'sedan',MP,'tambor',[('M5',None),('A4',None)]),
 ('Kia','Cerato','TD',2009,2013,['hyundai-gamma-16'],D,'sedan',MP,None,[('M5',None),('A4',None)]),
 ('Kia','Sportage','JE',2005,2010,['hyundai-beta-20'],A,'suv',MP,'disco',[('M5',None),('A4',None)]),
 ('Kia','Stonic','YB',2018,None,['kia-kappa-14'],D,'suv',MP,'tambor',[('M6',None),('A6',None)]),
 ('Kia','Telluride','ON',2020,None,['hyundai-38-lambda'],A,'suv',MP,'disco',[('A8',None)]),
 ('Chevrolet','Aveo','T250',2006,2018,['chevrolet-f14d3','chevrolet-f16d3'],D,'sedan',MP,'tambor',[('M5',None),('A4',None)]),
 ('Chevrolet','Optra','J200',2004,2012,['chevrolet-f16d3','chevrolet-t18sed'],D,'sedan',MP,None,[('M5',None),('A4',None)]),
 ('Chevrolet','Spark','M300',2010,2015,['chevrolet-b10d','chevrolet-b12d'],D,'hatchback',MP,'tambor',[('M5',None)]),
 ('Chevrolet','Captiva','Segunda generación',2019,2023,['chevrolet-15t'],D,'suv',MP,'disco',[('M6',None),('CVT',None)]),
 ('Chevrolet','N400 Max','Primera generación',2021,None,['chevrolet-n400-15'],'Trasera','van',MP,'tambor',[('M5',None)]),
 ('Chevrolet','D-Max','Segunda generación',2006,2015,['isuzu-4jj1'],T,'pickup',DH,'tambor',[('M5',None)]),
 ('Chevrolet','Malibu','Novena generación',2016,2024,['chevrolet-15t'],D,'sedan',MP,'disco',[('A6',None)]),
 ('Nissan','V16','B13',1990,2013,['nissan-ga16de'],D,'sedan',MP,'tambor',[('M5',None)]),
 ('Nissan','Altima','L33',2013,2018,['nissan-qr25de'],D,'sedan',MP,'disco',[('CVT',None)]),
 ('Nissan','Terrano','D22',2008,2015,['nissan-yd25'],T,'pickup',DH,'tambor',[('M5',None)]),
 ('Mitsubishi','L200','Cuarta generación (Katana)',2006,2015,['mitsubishi-4d56'],T,'pickup',DH,'tambor',[('M5',None),('A4',None)]),
 ('Mitsubishi','Lancer','CS',2004,2012,['mitsubishi-4g18'],D,'sedan',MP,'tambor',[('M5',None),('A4',None)]),
 ('Mitsubishi','Lancer','CY',2008,2017,['mitsubishi-4b11'],D,'sedan',MP,'disco',[('M5',None),('CVT',None)]),
 ('Mitsubishi','Montero','V80',2007,2021,['mitsubishi-4m41'],A,'suv',DH,'disco',[('M5',None),('A5',None)]),
 ('Suzuki','Alto','K10',2010,None,['suzuki-k10b'],D,'hatchback',MP,'tambor',[('M5',None)]),
 ('Suzuki','XL7','Primera generación',2020,None,['suzuki-k15b'],D,'suv',MP,'tambor',[('M5',None),('A4',None)]),
 ('Suzuki','S-Cross','Primera generación',2014,2021,['suzuki-m16a','suzuki-k14c'],D,'suv',MP,'disco',[('M5',None),('AT',None)]),
 ('Peugeot','206','206',1999,2012,['psa-14-tu3','psa-16-tu5'],D,'hatchback',MP,'tambor',[('M5',None),('A4',None)]),
 ('Peugeot','207 Compact','207 Compact',2008,2014,['psa-14-tu3','psa-16-tu5'],D,'hatchback',MP,'tambor',[('M5',None)]),
 ('Peugeot','Landtrek','Primera generación',2021,None,['peugeot-19-turbodiesel'],T,'pickup',DH,'tambor',[('M6',None),('A6',None)]),
 ('Peugeot','Expert','Tercera generación',2017,None,['psa-15-bluehdi','psa-20-bluehdi'],D,'van',MP,'disco',[('M6',None)]),
 ('Peugeot','Boxer','Tercera generación',2014,None,['psa-22-bluehdi'],D,'van',MP,'disco',[('M6',None)]),
 ('Peugeot','Rifter','Primera generación',2019,None,['psa-15-bluehdi'],D,'van',MP,None,[('M6',None)]),
 ('Citroën','Jumpy','Tercera generación',2017,None,['psa-15-bluehdi','psa-20-bluehdi'],D,'van',MP,'disco',[('M6',None)]),
 ('Citroën','Jumper','Tercera generación',2014,None,['psa-22-bluehdi'],D,'van',MP,'disco',[('M6',None)]),
 ('Renault','Kangoo','Segunda generación',2008,2021,['renault-k4m','renault-k9k'],D,'van',MP,'tambor',[('M5',None)]),
 ('Renault','Symbol','Clio II Symbol',2000,2012,['renault-k7j'],D,'sedan',MP,'tambor',[('M5',None)]),
 ('Fiat','Palio','Segunda generación',2004,2017,['fiat-14-fire'],D,'hatchback',MP,'tambor',[('M5',None)]),
 ('Fiat','Siena','Segunda generación',2004,2017,['fiat-14-fire'],D,'sedan',MP,'tambor',[('M5',None)]),
 ('Fiat','Uno','Uno Way',2011,2016,['fiat-14-fire'],D,'hatchback',MP,'tambor',[('M5',None)]),
 ('Fiat','Ducato','Tercera generación',2008,None,['fiat-23-multijet'],D,'van',MP,'disco',[('M6',None)]),
 ('Fiat','Doblo','Primera generación',2001,2021,['fiat-14-fire','fca-18-etorq'],D,'van',MP,'tambor',[('M5',None)]),
 ('Ford','Transit','Cuarta generación',2014,None,['ford-22-tdci'],'Trasera','van',MP,'disco',[('M6',None)]),
 ('Ford','Fiesta','Sexta generación',2011,2019,['ford-16-sigma'],D,'hatchback',MP,'tambor',[('M5',None),('DCT6',None)]),
 ('Ford','Mustang','S550',2015,2023,['ford-50-v8','ford-23-ecoboost'],'Trasera','coupe',MP,'disco',[('M6',None),('A10',None)]),
 ('Ford','Bronco','Sexta generación',2021,None,['ford-23-ecoboost'],T,'suv',DH,'disco',[('A10',None)]),
 ('Ford','Territory','Segunda generación',2021,None,['ford-15-ecoboost'],D,'suv',MP,'disco',[('DCT7',None)]),
 ('Volkswagen','Voyage','Segunda generación',2009,2022,['vw-16-ea111','vw-16-msi'],D,'sedan',MP,'tambor',[('M5',None)]),
 ('Volkswagen','Crafter','Segunda generación',2017,None,['vw-20-tdi'],D,'van',MP,'disco',[('M6',None),('A8',None)]),
 ('Volkswagen','Passat','B8',2015,2022,['vw-20-tsi'],D,'sedan',MP,'disco',[('DCT7',None)]),
 ('Volkswagen','ID.4','Primera generación',2021,None,['vw-id4-ev'],'Trasera','suv',MP,'tambor',[]),
 ('Mercedes-Benz','Vito','W447',2015,None,['mb-om651'],'Trasera','van',MP,'disco',[('M6',None),('A7',None)]),
 ('Mercedes-Benz','GLC','X253',2016,2022,['mb-m274'],TI,'suv',ML,'disco',[('A9',None)]),
 ('BMW','Serie 5','G30',2017,2023,['bmw-b48','bmw-b47'],'Trasera','sedan',DH,'disco',[('A8',None)]),
 ('Mazda','Mazda6','GJ',2013,2021,['mazda-skyg-25'],D,'sedan',MP,'disco',[('M6',None),('A6',None)]),
 ('Mazda','CX-50','Primera generación',2022,None,['mazda-skyg-25'],A,'suv',MP,'disco',[('A6',None)]),
 ('Honda','Accord','Décima generación',2018,2022,['honda-l15b7'],D,'sedan',MP,'disco',[('CVT',None)]),
 ('Honda','Pilot','Tercera generación',2016,2022,['honda-j35'],A,'suv',MP,'disco',[('A9',None)]),
 ('Subaru','Crosstrek','Primera generación',2023,None,['subaru-fb20'],A,'suv',MP,'disco',[('CVT',None)]),
 ('Opel','Mokka','Segunda generación',2021,None,['psa-12-puretech-t'],D,'suv',MP,None,[('M6',None),('A8',None)]),
 ('Opel','Crossland','Primera generación',2018,2024,['psa-12-puretech-t'],D,'suv',MP,'tambor',[('M6',None),('A6',None)]),
 ('Great Wall','Wingle 5','Wingle 5',2011,2021,['gwm-20-diesel'],T,'pickup',DH,'tambor',[('M6',None)]),
 ('Haval','H2','Primera generación',2015,2021,['gwm-15t'],D,'suv',MP,'disco',[('M6',None),('A6',None)]),
 ('GWM','Tank 300','Primera generación',2022,None,['gwm-20t'],T,'suv',DH,'disco',[('A8',None)]),
 ('Chery','Tiggo 4 Pro','Primera generación',2021,None,['chery-15','chery-15t'],D,'suv',MP,'disco',[('M5',None),('CVT',None)]),
 ('Chery','Tiggo 3','Primera generación',2014,2020,['chery-16'],D,'suv',MP,'disco',[('M5',None)]),
 ('Changan','CS35 Plus','Primera generación',2019,None,['changan-16'],D,'suv',MP,'tambor',[('M5',None),('A6',None)]),
 ('Changan','CS55 Plus','Primera generación',2020,None,['changan-15t'],D,'suv',MP,'disco',[('DCT7',None)]),
 ('Changan','Alsvin','Segunda generación',2019,None,['changan-14'],D,'sedan',MP,'tambor',[('M5',None),('DCT7',None)]),
 ('Changan','Hunter','Primera generación',2021,None,['changan-20t'],T,'pickup',DH,'tambor',[('M6',None),('A6',None)]),
 ('JAC','JS2','Primera generación',2020,None,['jac-15'],D,'suv',MP,'tambor',[('M5',None),('CVT',None)]),
 ('JAC','T6','Primera generación',2016,None,['jac-20-diesel'],T,'pickup',DH,'tambor',[('M6',None)]),
 ('Geely','Okavango','Primera generación',2021,None,['geely-15t'],D,'suv',MP,'disco',[('DCT7',None)]),
 ('Geely','GX3 Pro','Primera generación',2020,None,['geely-15'],D,'suv',MP,'tambor',[('M5',None)]),
 ('BAIC','X35','Primera generación',2017,None,['baic-15'],D,'suv',MP,'tambor',[('M5',None),('CVT',None)]),
 ('Foton','Tunland','Primera generación',2013,None,['cummins-isf-28'],T,'pickup',DH,'tambor',[('M5',None)]),
 ('DFSK','C35','Primera generación',2015,None,['dfsk-15'],'Trasera','van',MP,'tambor',[('M5',None)]),
 ('Kaiyi','X3 Pro','Primera generación',2022,None,['kaiyi-15'],D,'suv',MP,'tambor',[('M5',None),('CVT',None)]),
 ('Jetour','Dashing','Primera generación',2023,None,['chery-16t'],D,'suv',MP,'disco',[('DCT7',None)]),
 ('RAM','2500','Quinta generación',2019,None,['cummins-isb-67'],T,'pickup',ER,'disco',[('A6',None)]),
]

LIV = {'frenos': 'hidraulico', 'frenoTrasero': 'tambor'}
PES = {'frenos': 'aire', 'voltaje': 24}
def cj(*cods): return [(c, None) for c in cods]
# (marca, modelo, generacion, desde, hasta, motores, clase, cajas, extra)
CAM = [
 ('Chevrolet','NKR','Serie N',2010,2023,['isuzu-4jj1'],'liviano',cj('M5'),LIV),
 ('Chevrolet','NPR','Serie N',2010,None,['isuzu-4hk1'],'liviano',cj('M6'),LIV),
 ('Chevrolet','FRR','Serie F',2010,None,['isuzu-4hk1'],'mediano',cj('M6'),{}),
 ('Chevrolet','FVR','Serie F',2010,None,['isuzu-6hk1'],'mediano',cj('M6','M9'),{}),
 ('Kia','K2700','Frontier',2004,2019,['kia-j2-27'],'liviano',cj('M5'),{**LIV, 'voltaje': 12}),
 ('Mercedes-Benz','Accelo','Accelo',2015,None,['mb-om924'],'liviano',cj('M6'),LIV),
 ('Mercedes-Benz','Arocs','Arocs',2014,None,['mb-om471'],'pesado',[('AMT12',None)],PES),
 ('Volvo','VM','VM',2011,None,['volvo-d11'],'pesado',[('AMT12',None),('M9',None)],PES),
 ('Scania','Serie P','Nueva generación',2017,None,['scania-dc09','scania-dc13'],'pesado',[('AMT12',None),('M12',None)],PES),
 ('Iveco','Daily','Sexta generación',2014,None,['iveco-f1c-30'],'liviano',cj('M6'),LIV),
 ('Iveco','Tector','Tector',2008,None,['fpt-n67'],'mediano',cj('M6','M9'),{}),
 ('Iveco','Trakker','Trakker',2005,2019,['iveco-cursor13'],'pesado',cj('M16'),PES),
 ('MAN','TGX','Primera generación',2007,2020,['man-d2676'],'pesado',[('AMT12',None)],PES),
 ('MAN','TGS','Primera generación',2007,2020,['man-d2676'],'pesado',[('AMT12',None),('M16',None)],PES),
 ('Volkswagen','Meteor','Meteor',2021,None,['man-d2676'],'pesado',[('AMT12',None)],PES),
 ('DAF','XF','XF 106',2013,2021,['paccar-mx13'],'pesado',[('AMT12',None),('M16',None)],PES),
 ('DAF','CF','CF Euro 6',2013,None,['paccar-mx11'],'pesado',[('AMT12',None)],PES),
 ('Renault Trucks','T','Gama T',2013,None,['renault-dti13'],'pesado',[('AMT12',None)],PES),
 ('Hino','Serie 700','Profia',2003,None,['hino-e13c'],'pesado',cj('M16'),PES),
 ('FAW','J6P','J6P',2008,None,['faw-ca6dm'],'pesado',cj('M12'),PES),
 ('Kenworth','T680','T680',2013,None,['paccar-mx13','cummins-isx-15'],'pesado',[('AMT12',None),('M18',None)],PES),
 ('Peterbilt','579','579',2013,None,['paccar-mx13','cummins-isx-15'],'pesado',[('AMT12',None),('M18',None)],PES),
 ('Mack','Anthem','Anthem',2018,None,['mack-mp8'],'pesado',[('AMT12',None)],PES),
 ('Western Star','4900','4900',2008,None,['detroit-dd15','cummins-isx-15'],'pesado',cj('M18'),PES),
 ('Freightliner','M2 106','M2',2003,None,['cummins-isb-67','cummins-isl-89'],'mediano',cj('M6','M9'),{}),
 ('Freightliner','Cascadia','Segunda generación',2018,None,['detroit-dd15'],'pesado',[('AMT12',None)],PES),
 ('International','DuraStar 4300','DuraStar',2017,None,['cummins-isb-67'],'mediano',cj('M6'),{}),
]

def caja(cod):
    if cod.startswith('AMT'): return ('amt', f'Mecánica automatizada de {cod[3:]} velocidades')
    if cod.startswith('M'): return ('mecanica', f'Mecánica de {cod[1:]} velocidades')
    if cod == 'AT': return ('automatica', 'Automática')
    if cod.startswith('A'): return ('automatica', f'Automática de {cod[1:]} velocidades')
    if cod == 'CVT': return ('cvt', 'Automática CVT')
    if cod.startswith('DCT'): return ('doble-embrague', f'Automática de doble embrague, {cod[3:]} velocidades')
    raise ValueError(cod)

motores = json.load(open(f'{RAIZ}/data/motores.json'))
ids = {m['id'] for m in motores}
for mid, (nombre, fab, comb, cil, cc, dist) in M.items():
    if mid in ids: continue
    m = {'id': mid, 'nombre': nombre, 'fabricante': fab, 'combustible': comb}
    if cil: m['cilindros'] = cil
    if cc: m['cilindradaCc'] = cc
    if dist: m['distribucion'] = dist
    motores.append(m); ids.add(mid)
MI = {m['id']: m for m in motores}

vehiculos = json.load(open(f'{RAIZ}/data/vehiculos.json'))
vids = {v['id'] for v in vehiculos}
nuevos = 0
def armar_cajas(v, cods):
    termicos = [m for m in v['motores'] if MI[m]['combustible'] in ('bencina', 'diesel')]
    lista = []
    for cod, mots in cods:
        tipo, nombre = caja(cod)
        usa = mots if mots else (termicos if len(termicos) < len(v['motores']) else None)
        for x in usa or []: assert x in v['motores'], (v['id'], x)
        c = {'id': cod.lower(), 'tipo': tipo, 'nombre': nombre}
        if usa: c['motores'] = usa
        lista.append(c)
    hib = [m for m in v['motores'] if MI[m]['combustible'] == 'hibrido']
    ev = [m for m in v['motores'] if MI[m]['combustible'] == 'electrico']
    if hib: lista.append({'id': 'hibrida', 'tipo': 'hibrida', 'nombre': 'Transmisión híbrida e-CVT', **({'motores': hib} if len(hib) < len(v['motores']) else {})})
    if ev: lista.append({'id': 'reductor', 'tipo': 'reductor', 'nombre': 'Reductor de una velocidad', **({'motores': ev} if len(ev) < len(v['motores']) else {})})
    for m in v['motores']:
        assert any('motores' not in c or m in c['motores'] for c in lista), (v['id'], m)
    return lista

def nuevo_id(marca, modelo, gen, d):
    vid = slug(f'{marca}-{modelo}-{d}')
    if vid in vids: vid = slug(f'{marca}-{modelo}-{gen}-{d}')
    assert vid not in vids, vid
    return vid

for (marca, modelo, gen, d, h, mots, trac, carr, susp, freno, cods) in V:
    for x in mots: assert x in ids, x
    v = {'id': nuevo_id(marca, modelo, gen, d), 'marca': marca, 'modelo': modelo, 'generacion': gen, 'anios': [d, h] if h else [d], 'motores': mots, 'traccion': trac, 'carroceria': carr}
    if susp: v['suspensionDelantera'] = susp
    if freno: v['frenoTrasero'] = freno
    v['cajas'] = armar_cajas(v, cods)
    vehiculos.append(v); vids.add(v['id']); nuevos += 1

for (marca, modelo, gen, d, h, mots, clase, cods, extra) in CAM:
    for x in mots: assert x in ids, x
    v = {'id': nuevo_id(marca, modelo, gen, d), 'marca': marca, 'modelo': modelo, 'generacion': gen, 'anios': [d, h] if h else [d], 'motores': mots,
         'tipo': 'camion', 'clase': clase, 'traccion': 'Trasera', 'carroceria': 'camion', **extra}
    v['cajas'] = armar_cajas(v, cods)
    vehiculos.append(v); vids.add(v['id']); nuevos += 1

json.dump(vehiculos, open(f'{RAIZ}/data/vehiculos.json', 'w'), ensure_ascii=False, indent=2); open(f'{RAIZ}/data/vehiculos.json', 'a').write('\n')
json.dump(motores, open(f'{RAIZ}/data/motores.json', 'w'), ensure_ascii=False, indent=2); open(f'{RAIZ}/data/motores.json', 'a').write('\n')
cam = [v for v in vehiculos if v.get('tipo') == 'camion']
print(nuevos, 'nuevos;', len(vehiculos), 'vehiculos,', len(vehiculos) - len(cam), 'autos,', len(cam), 'camiones,', len({v['marca'] for v in vehiculos}), 'marcas,', len(motores), 'motores')
