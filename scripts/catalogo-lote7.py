"""Lote 7: modelos vendidos en Chile que faltaban. Uso: python3 scripts/catalogo-lote7.py <raiz-del-repo>"""
import json, re, sys, unicodedata
RAIZ = sys.argv[1]
def slug(s):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

# id: (nombre, fabricante, combustible, cilindros, cc, distribucion)
M = {
 'kia-carens-15': ('1.5 MPi Smartstream', 'Kia', 'bencina', 4, 1497, 'cadena'),
 'hyundai-15-tgdi': ('1.5 T-GDi Smartstream', 'Hyundai', 'bencina', 4, 1482, 'cadena'),
 'hyundai-16-hev': ('1.6 GDi híbrido', 'Hyundai', 'hibrido', 4, 1580, 'cadena'),
 'kia-ev5-ev': ('Eléctrico EV5', 'Kia', 'electrico', 0, None, None),
 'kia-ev9-ev': ('Eléctrico EV9', 'Kia', 'electrico', 0, None, None),
 'hyundai-inster-ev': ('Eléctrico Inster', 'Hyundai', 'electrico', 0, None, None),
 'hyundai-gamma-14': ('1.4 Gamma MPI', 'Hyundai', 'bencina', 4, 1396, 'cadena'),
 'hyundai-10-tgdi': ('1.0 T-GDi Kappa', 'Hyundai', 'bencina', 3, 998, 'cadena'),
 'hyundai-20-theta': ('2.0 Theta II', 'Hyundai', 'bencina', 4, 1998, 'cadena'),
 'hyundai-25-smartstream': ('2.5 Smartstream', 'Hyundai', 'bencina', 4, 2497, 'cadena'),
 'toyota-wa-ve': ('1.2 WA-VE', 'Toyota', 'bencina', 3, 1198, None),
 'toyota-g16e-gts': ('1.6 Turbo G16E-GTS', 'Toyota', 'bencina', 3, 1618, None),
 'toyota-2nr-fbe': ('1.5 2NR-FBE', 'Toyota', 'bencina', 4, 1496, 'cadena'),
 'chevrolet-18-spin': ('1.8 SPE/4', 'Chevrolet', 'bencina', 4, 1796, 'correa'),
 'chevrolet-36-v6': ('3.6 V6 LFY', 'Chevrolet', 'bencina', 6, 3564, 'cadena'),
 'chevrolet-bolt-ev': ('Eléctrico Bolt', 'Chevrolet', 'electrico', 0, None, None),
 'chevrolet-16-corsa': ('1.6 8V', 'Chevrolet', 'bencina', 4, 1598, 'correa'),
 'suzuki-k15c': ('1.5 K15C mild hybrid', 'Suzuki', 'bencina', 4, 1462, 'cadena'),
 'nissan-vq35dd': ('3.5 V6 VQ35DD', 'Nissan', 'bencina', 6, 3498, 'cadena'),
 'renault-h5h': ('1.3 TCe H5H', 'Renault', 'bencina', 4, 1332, 'cadena'),
 'honda-20-zrv': ('2.0 i-VTEC', 'Honda', 'bencina', 4, 1996, 'cadena'),
 'mazda-skyd-33': ('3.3 e-Skyactiv D', 'Mazda', 'diesel', 6, 3283, 'cadena'),
 'fiat-22-multijet': ('2.2 Multijet', 'FPT', 'diesel', 4, 2184, None),
 'byd-dolphin-mini-ev': ('Eléctrico Dolphin Mini', 'BYD', 'electrico', 0, None, None),
 'byd-han-ev': ('Eléctrico Han', 'BYD', 'electrico', 0, None, None),
 'byd-15t-dmo': ('1.5 Turbo DM-O híbrido enchufable', 'BYD', 'hibrido', 4, 1497, None),
 'mg-13t': ('1.3 Turbo', 'MG', 'bencina', 4, 1349, None),
 'mg-20t': ('2.0 Turbo', 'MG', 'bencina', 4, 1997, None),
 'changan-14t': ('1.4 Turbo BlueCore', 'Changan', 'bencina', 4, 1395, None),
 'changan-19-diesel': ('1.9 Turbo diésel', 'Changan', 'diesel', 4, 1910, None),
 'chery-10t': ('1.0 Turbo', 'Chery', 'bencina', 3, 998, None),
 'chery-20t': ('2.0 Turbo', 'Chery', 'bencina', 4, 1998, None),
 'jac-16': ('1.6', 'JAC', 'bencina', 4, 1590, None),
 'maxus-20-diesel': ('2.0 diésel', 'Maxus', 'diesel', 4, 1996, None),
 'maxus-15t': ('1.5 Turbo', 'Maxus', 'bencina', 4, 1490, None),
 'dfsk-18': ('1.8', 'DFSK', 'bencina', 4, 1798, None),
 'baic-15t': ('1.5 Turbo', 'BAIC', 'bencina', 4, 1499, None),
 'baic-20t': ('2.0 Turbo', 'BAIC', 'bencina', 4, 1998, None),
 'gac-15t': ('1.5 Turbo', 'GAC', 'bencina', 4, 1490, None),
 'dongfeng-15t': ('1.5 Turbo', 'Dongfeng', 'bencina', 4, 1499, None),
 'kgm-15t': ('1.5 Turbo e-XGi', 'KGM', 'bencina', 4, 1497, 'cadena'),
 'volvo-ex30-ev': ('Eléctrico EX30', 'Volvo', 'electrico', 0, None, None),
 'omoda-e5-ev': ('Eléctrico E5', 'Omoda', 'electrico', 0, None, None),
}
D, T, A, TI = 'Delantera', 'Trasera o 4x4', 'Integral', 'Trasera o integral'
MP, DH, ER, ML = 'mcpherson', 'doble-horquilla', 'eje-rigido', 'multibrazo'
V = [
 ('Kia','K3','BL7',2024,None,['kia-kappa-14','hyundai-gamma-16'],D,'sedan',MP,None,[('M6',None),('A6',None)]),
 ('Kia','K3 Cross','BL7',2024,None,['kia-kappa-14','hyundai-gamma-16'],D,'hatchback',MP,None,[('M6',None),('A6',None)]),
 ('Kia','Carens','KY',2023,None,['kia-carens-15','hyundai-15-tgdi'],D,'van',MP,None,[('M6',['kia-carens-15']),('CVT',['kia-carens-15']),('DCT7',['hyundai-15-tgdi'])]),
 ('Kia','Niro','SG2',2023,None,['hyundai-16-hev'],D,'suv',MP,'disco',[]),
 ('Kia','EV5','OV',2024,None,['kia-ev5-ev'],TI,'suv',MP,'disco',[]),
 ('Kia','EV9','MV',2024,None,['kia-ev9-ev'],A,'suv',MP,'disco',[]),
 ('Kia','Morning','TA',2011,2016,['kia-kappa-10'],D,'hatchback',MP,'tambor',[('M5',None),('A4',None)]),
 ('Kia','Rio','UB',2011,2017,['hyundai-gamma-14','hyundai-gamma-16'],D,'sedan',MP,'tambor',[('M6',None),('A4',None)]),
 ('Kia','Cerato','YD',2013,2018,['hyundai-gamma-16'],D,'sedan',MP,None,[('M6',None),('A6',None)]),
 ('Kia','Sportage','SL',2010,2015,['hyundai-20-theta'],A,'suv',MP,'disco',[('M6',None),('A6',None)]),
 ('Hyundai','Accent','BN7',2023,None,['hyundai-15-mpi'],D,'sedan',MP,None,[('M6',None),('CVT',None)]),
 ('Hyundai','Accent','RB',2011,2017,['hyundai-gamma-14','hyundai-gamma-16'],D,'sedan',MP,'tambor',[('M6',None),('A4',None)]),
 ('Hyundai','i20','BC3',2021,None,['hyundai-gamma-14','hyundai-10-tgdi'],D,'hatchback',MP,'tambor',[('M6',None),('A6',['hyundai-gamma-14']),('DCT7',['hyundai-10-tgdi'])]),
 ('Hyundai','Creta Grand','Primera generación',2022,None,['hyundai-20-mpi'],D,'suv',MP,'disco',[('M6',None),('A6',None)]),
 ('Hyundai','Santa Fe','MX5',2024,None,['hyundai-25-smartstream'],A,'suv',MP,'disco',[('A8',None)]),
 ('Hyundai','Inster','AX1',2025,None,['hyundai-inster-ev'],D,'hatchback',MP,'disco',[]),
 ('Hyundai','Tucson','LM (ix35)',2010,2015,['hyundai-20-theta'],A,'suv',MP,'disco',[('M6',None),('A6',None)]),
 ('Hyundai','Elantra','MD',2011,2015,['hyundai-gamma-16'],D,'sedan',MP,'disco',[('M6',None),('A6',None)]),
 ('Hyundai','Santa Fe','CM',2006,2012,['hyundai-22-crdi'],A,'suv',MP,'disco',[('M5',None),('A5',None)]),
 ('Toyota','Yaris','Yaris sedán y Sport (2023)',2023,None,['toyota-2nr-fbe'],D,'sedan',MP,'tambor',[('M5',None),('CVT',None)]),
 ('Toyota','GR Yaris','Primera generación',2021,None,['toyota-g16e-gts'],'Integral','hatchback',MP,'disco',[('M6',None)]),
 ('Chevrolet','Spin','Primera generación',2013,None,['chevrolet-18-spin'],D,'van',MP,'tambor',[('M5',None)]),
 ('Chevrolet','Traverse','Tercera generación',2018,2023,['chevrolet-36-v6'],A,'suv',MP,'disco',[('A9',None)]),
 ('Chevrolet','Blazer','Tercera generación',2019,None,['chevrolet-36-v6'],A,'suv',MP,'disco',[('A9',None)]),
 ('Chevrolet','Suburban','Duodécima generación',2021,None,['chevrolet-53-v8'],T,'suv',DH,'disco',[('A10',None)]),
 ('Chevrolet','Bolt EUV','Primera generación',2022,2023,['chevrolet-bolt-ev'],D,'suv',MP,'disco',[]),
 ('Chevrolet','Corsa','Corsa B / Classic',1995,2010,['chevrolet-16-corsa'],D,'sedan',MP,'tambor',[('M5',None)]),
 ('Suzuki','Grand Vitara','Hybrid (2023)',2023,None,['suzuki-k15c'],D,'suv',MP,'disco',[('M5',None),('A6',None)]),
 ('Suzuki','Swift Sport','ZC33S',2018,2024,['suzuki-k14c'],D,'hatchback',MP,'disco',[('M6',None),('A6',None)]),
 ('Nissan','Pathfinder','R53',2022,None,['nissan-vq35dd'],A,'suv',MP,'disco',[('A9',None)]),
 ('Renault','Arkana','Primera generación',2021,None,['renault-h5h'],D,'suv',MP,'tambor',[('DCT7',None)]),
 ('Ford','Bronco Sport','Primera generación',2021,None,['ford-15-ecoboost','ford-20-ecoboost'],A,'suv',MP,'disco',[('A8',None)]),
 ('Ford','Expedition','Cuarta generación',2018,None,['ford-35-ecoboost'],T,'suv',DH,'disco',[('A10',None)]),
 ('Honda','ZR-V','Primera generación',2023,None,['honda-20-zrv'],D,'suv',MP,'disco',[('CVT',None)]),
 ('Mazda','CX-60','Primera generación',2023,None,['mazda-skyd-33'],A,'suv',DH,'disco',[('A8',None)]),
 ('Jeep','Gladiator','JT',2020,None,['fca-36-pentastar'],T,'pickup',ER,'disco',[('A8',None)]),
 ('RAM','700','Segunda generación',2021,None,['fiat-13-firefly'],D,'pickup',MP,'tambor',[('M5',None),('CVT',None)]),
 ('Fiat','Fastback','Primera generación',2023,None,['fca-13t'],D,'suv',MP,'tambor',[('A6',None)]),
 ('Fiat','Titano','Primera generación',2024,None,['fiat-22-multijet'],T,'pickup',DH,'tambor',[('M6',None),('A6',None)]),
 ('BYD','Dolphin Mini','Primera generación',2024,None,['byd-dolphin-mini-ev'],D,'hatchback',MP,'disco',[]),
 ('BYD','Han','Primera generación',2022,None,['byd-han-ev'],TI,'sedan',MP,'disco',[]),
 ('BYD','Shark','Primera generación',2025,None,['byd-15t-dmo'],A,'pickup',DH,'disco',[]),
 ('MG','MG5','Segunda generación',2021,None,['mg-15'],D,'sedan',MP,'disco',[('M5',None),('CVT',None)]),
 ('MG','ZX','Primera generación',2022,None,['mg-15','mg-13t'],D,'suv',MP,'disco',[('M5',['mg-15']),('CVT',['mg-15']),('A6',['mg-13t'])]),
 ('MG','RX5','Primera generación',2018,None,['mg-15t','mg-20t'],D,'suv',MP,'disco',[('M6',['mg-15t']),('DCT7',['mg-15t']),('A6',['mg-20t'])]),
 ('MG','ONE','Primera generación',2022,None,['mg-15t'],D,'suv',MP,'disco',[('CVT',None)]),
 ('Changan','UNI-T','Primera generación',2021,None,['changan-15t'],D,'suv',MP,'disco',[('DCT7',None)]),
 ('Changan','UNI-K','Primera generación',2022,None,['changan-20t'],D,'suv',MP,'disco',[('A8',None)]),
 ('Changan','CS55','Primera generación',2018,2021,['changan-15t'],D,'suv',MP,'disco',[('M6',None),('A6',None)]),
 ('Changan','X7 Plus','Primera generación',2021,None,['changan-15t'],D,'suv',MP,'disco',[('M6',None),('DCT7',None)]),
 ('Chery','Tiggo 2 Pro','Primera generación',2022,None,['chery-15','chery-10t'],D,'suv',MP,'disco',[('M5',None),('CVT',None)]),
 ('Chery','Tiggo 3 Pro','Primera generación',2023,None,['chery-15','chery-15t'],D,'suv',MP,'disco',[('M5',['chery-15']),('CVT',None)]),
 ('Chery','Tiggo 8','Primera generación',2020,None,['chery-15t'],D,'suv',MP,'disco',[('M6',None),('DCT6',None)]),
 ('Omoda','E5','Primera generación',2024,None,['omoda-e5-ev'],D,'suv',MP,'disco',[]),
 ('Jetour','X90 Plus','Primera generación',2022,None,['chery-16t','chery-20t'],D,'suv',MP,'disco',[('DCT7',None)]),
 ('JAC','JS3','Primera generación',2017,None,['jac-16'],D,'suv',MP,'disco',[('M5',None),('CVT',None)]),
 ('JAC','JS6','Primera generación',2022,None,['jac-15t'],D,'suv',MP,'disco',[('M6',None),('DCT6',None)]),
 ('Maxus','T90','Primera generación',2022,None,['maxus-20-diesel'],T,'pickup',DH,'tambor',[('M6',None),('A8',None)]),
 ('Maxus','Deliver 9','Primera generación',2021,None,['maxus-20-diesel'],D,'van',MP,'disco',[('M6',None)]),
 ('Maxus','D60','Primera generación',2020,None,['maxus-15t'],D,'suv',MP,'disco',[('M6',None),('DCT7',None)]),
 ('DFSK','500','Primera generación',2019,None,['dfsk-15'],D,'suv',MP,'tambor',[('M5',None)]),
 ('DFSK','560','Primera generación',2017,None,['dfsk-18'],D,'suv',MP,'tambor',[('M5',None)]),
 ('BAIC','X55','Primera generación',2019,None,['baic-15t'],D,'suv',MP,'disco',[('M6',None),('DCT7',None)]),
 ('BAIC','BJ40','BJ40 Plus',2020,None,['baic-20t'],T,'suv',ER,'disco',[('A8',None)]),
 ('GAC','GS3','GS3 Power',2023,None,['gac-15t'],D,'suv',MP,'disco',[('DCT7',None)]),
 ('GAC','GS4','Segunda generación',2021,None,['gac-15t'],D,'suv',MP,'disco',[('M6',None),('DCT7',None)]),
 ('Dongfeng','T5 EVO','Primera generación',2021,None,['dongfeng-15t'],D,'suv',MP,'disco',[('DCT7',None)]),
 ('KGM','Torres','Primera generación',2023,None,['kgm-15t'],D,'suv',MP,'disco',[('A6',None)]),
 ('Volvo','EX30','Primera generación',2024,None,['volvo-ex30-ev'],'Trasera','suv',MP,'disco',[]),
 ('Lexus','NX','AZ20',2022,None,['toyota-a25a-fxs'],A,'suv',MP,'disco',[]),
]
CAM = [
 ('DFSK','C31','Truck CS',2015,None,['dfsk-15'],'liviano',[('M5',None)],{'frenos':'hidraulico','frenoTrasero':'tambor','voltaje':12}),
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
