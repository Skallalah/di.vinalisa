"""
Trace les cartes des régions (src/lib/map/atlas/*.json).

  python -I scripts/atlas/trace.py DONNEES [region...]

DONNEES contient, hors du dépôt : la délimitation parcellaire des AOC viticoles et les aires géographiques de
l'INAO (licence ouverte), les cours d'eau Carthage du Sandre, le trait de côte GSHHG, Corine Land Cover et les
communes. Les contours sont ceux des parcelles, regroupés et arrondis : une carte pour se repérer, pas un acte.
La Loire reprend tels quels les tracés et les textes de la carte « Trouver la Loire » de Di.Vinalisa.
"""
import csv, glob, json, os, pickle, re, sys, unicodedata, warnings
from collections import Counter, defaultdict
import shapefile
from pyproj import Transformer
from shapely import make_valid
from shapely.geometry import MultiPolygon, Point, Polygon, box, shape
from shapely.ops import transform, unary_union

warnings.filterwarnings('ignore', category=DeprecationWarning)
DATA = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../../src/lib/map/atlas')
config = json.load(open(f'{HERE}/regions.json'))
names = json.load(open(f'{DATA}/names.json'))
wiki, pages = {}, {}
for part in (f'{DATA}/wiki0.json', f'{DATA}/x/wiki.json'):
    if os.path.exists(part):
        found = json.load(open(part)); wiki.update(found['match']); pages.update(found['pages'])
to_degrees = Transformer.from_crs(2154, 4326, always_xy=True)


def key(text):
    text = unicodedata.normalize('NFD', text.lower().replace('œ', 'oe').replace('’', "'")).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', ' ', text).strip()


def slug(text):
    return key(text).replace(' ', '-')


# --- Les parcelles de l'INAO -------------------------------------------------------------------------------------
ALIAS = {
    'cotes de bourg': 'Côtes de Bourg, Bourg et Bourgeais', 'moulis en medoc': 'Moulis ou Moulis-en-Médoc',
    'cotes de blaye': 'Côtes de Blaye', 'blaye': 'Blaye', 'blaye cotes de bordeaux': 'Côtes de Bordeaux Blaye',
    'castillon cotes de bordeaux': 'Côtes de Bordeaux Castillon', 'francs cotes de bordeaux': 'Côtes de Bordeaux Francs',
    'cadillac cotes de bordeaux': 'Côtes de Bordeaux Cadillac', 'cotes de bordeaux saint macaire': 'Côtes de Bordeaux-Saint-Macaire',
    'coteaux bourguignons': 'Coteaux Bourguignons ou Bourgogne grand ordinaire ou Bourgogne ordinaire',
    'cote de nuits villages': 'Côte de Nuits-Villages ou Vins fins de la Côte de Nuits',
    'marsannay': 'Marsannay (rouge et blanc)', 'clos de vougeot': 'Clos de Vougeot ou Clos Vougeot', 'blagny': 'Blagny ou Blagny Côte de Beaune',
    'corse': 'Vin de Corse ou Corse', 'corse calvi': 'Vin de Corse Calvi ou Corse Calvi', 'corse sartene': 'Vin de Corse Sartène ou Corse Sartène',
    'corse figari': 'Vin de Corse ou Corse Figari', 'corse porto vecchio': 'Vin de Corse Porto-Vecchio ou Corse Porto-Vecchio',
    'corse coteaux du cap corse': 'Vin de Corse Coteaux du Cap Corse ou Corse Coteaux du Cap Corse',
    'corbieres boutenac': 'Boutenac', 'minervois la liviniere': 'La Livinière',
    'muscat de frontignan': 'Muscat de Frontignan ou Frontignan ou Vin de Frontignan', 'languedoc': 'Languedoc (Rouge et Rosé)',
    'hermitage': "Hermitage ou Ermitage ou l'Hermitage ou l'Ermitage", 'crozes hermitage': 'Crozes-Hermitage ou Crozes-Ermitage',
    'rasteau': 'Rasteau Vin Tranquille', 'vin de savoie': 'Vin de Savoie ou Savoie', 'cremant de savoie': 'Vin de Savoie ou Savoie',
    'macon': 'Mâcon', 'entraygues le fel': 'Entraygues - Le Fel', 'banyuls grand cru': 'Banyuls',
}
SOUS = {key(n) for n in (
    'Médoc', 'Haut-Médoc', 'Graves', 'Graves supérieures', 'Blaye', 'Côtes de Bourg', 'Entre-deux-Mers', 'Premières Côtes de Bordeaux',
    'Petit Chablis', 'Côte de Beaune', 'Côte de Beaune-Villages', 'Côte de Nuits-Villages', 'Mâcon', 'Beaujolais', 'Beaujolais-Villages',
    'Languedoc', 'Corbières', 'Minervois', 'Côtes du Roussillon', 'Côtes du Roussillon Villages', 'Rivesaltes', 'Muscat de Rivesaltes',
    'Grand Roussillon', 'Côtes-du-Rhône Villages', 'Bergerac', 'Côtes de Bergerac', 'Béarn', 'Muscat du Cap Corse', 'Bugey',
    'Roussette du Bugey', 'Blaye Côtes de Bordeaux', 'Côtes de Blaye')}
GRANDS = {key(n) for r in ('Côte de Nuits', 'Côte de Beaune') for n in (
    'Chambertin', 'Chambertin-Clos de Bèze', 'Chapelle-Chambertin', 'Charmes-Chambertin', 'Griotte-Chambertin', 'Latricières-Chambertin',
    'Mazis-Chambertin', 'Mazoyères-Chambertin', 'Ruchottes-Chambertin', 'Clos de la Roche', 'Clos Saint-Denis', 'Clos des Lambrays',
    'Clos de Tart', 'Bonnes-Mares', 'Musigny', 'Clos de Vougeot', 'Échezeaux', 'Grands-Échezeaux', 'Richebourg', 'Romanée-Conti',
    'La Romanée', 'Romanée-Saint-Vivant', 'La Tâche', 'La Grande Rue', 'Corton', 'Corton-Charlemagne', 'Charlemagne', 'Montrachet',
    'Chevalier-Montrachet', 'Bâtard-Montrachet', 'Bienvenues-Bâtard-Montrachet', 'Criots-Bâtard-Montrachet', 'Chablis Grand Cru')}

reader = shapefile.Reader(glob.glob(f'{DATA}/shp/*.shp')[0], encoding='utf-8')
records = defaultdict(list)
cvi = defaultdict(set)
for index, record in enumerate(reader.iterRecords(fields=['type_prod', 'denom', 'insee', 'cvi'])):
    if record['type_prod'] == 'Vins':
        records[record['denom']].append((index, record['insee']))
        cvi[record['denom']] |= {code.strip() for code in record['cvi'].split(',')}
denoms = {key(name): name for name in records}
for name in list(records):  # « Beaune ou Beaune Côte de Beaune »
    denoms.setdefault(key(name.split(' ou ')[0]), name)

CACHE = f'{DATA}/cache-{"-".join(map(slug, sys.argv[2:])) or "all"}.pickle'
cache = pickle.load(open(CACHE, 'rb')) if os.path.exists(CACHE) else {}


def rings_of(raw):
    """Dans un fichier shape, un contour tourne dans le sens horaire et un trou dans l'autre."""
    outer, holes = [], []
    for start, end in zip(raw.parts, [*raw.parts[1:], len(raw.points)]):
        ring = raw.points[start:end]
        if len(ring) < 4: continue
        turn = sum((b[0] - a[0]) * (b[1] + a[1]) for a, b in zip(ring, ring[1:]))
        (outer if turn > 0 else holes).append(make_valid(Polygon(ring)))
    return unary_union(outer).difference(unary_union(holes)) if holes else unary_union(outer)


def parcels(denom, departments=None):
    """Les parcelles d'une appellation, en Lambert 93, à une vingtaine de mètres près."""
    tag = (denom, tuple(departments or ()))
    if tag not in cache:
        pieces = []
        for index, insee in records[denom]:
            if departments and insee[:2] not in departments: continue
            geometry = make_valid(rings_of(reader.shape(index)).simplify(12))
            pieces.append(geometry.buffer(10, quad_segs=1).simplify(10))
        cache[tag] = unary_union(pieces)
    return cache[tag]


communes = {}
rows = defaultdict(set)
for row in csv.DictReader(open(f'{DATA}/com/aires.csv', encoding='latin1'), delimiter=';'):
    rows[key(row['Aire géographique'])].add(row['CI'])


def commune_shapes(codes):
    lambert = Transformer.from_crs(4326, 2154, always_xy=True).transform
    for department in {code[:2] for code in codes}:
        path = f'{DATA}/base/c{department}.geojson'
        if department in communes or not os.path.exists(path): continue
        communes[department] = {f['properties']['code']: (f['properties']['nom'], make_valid(transform(lambert, shape(f['geometry']))))
                                for f in json.load(open(path))['features']}
    return [communes[c[:2]][c] for c in codes if c in communes.get(c[:2], {})]


def find_shape(name):
    k = key(name)
    if ALIAS.get(k) in records: return parcels(ALIAS[k]), 'parcelles', ALIAS[k]
    if k in denoms: return parcels(denoms[k]), 'parcelles', denoms[k]
    if k in rows and (found := commune_shapes(rows[k])): return unary_union([g for _, g in found]), 'communes', None
    return None, None, None


# --- Les faits : couleurs, cépages, climat, sols, surface ----------------------------------------------------------
def field(text, name):
    start = text.find('{{Infobox Région viticole'); text = text[max(start, 0):]
    found = re.search(r'\|\s*' + name + r'\s*=(.*?)(?=\n\s*\|\s*[\w éèîàç-]+\s*=|\|\s*superficie plantée|\n\s*\}\})', text, re.S)
    if not found: return ''
    value = re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>', '', found[1], flags=re.S)
    value = re.sub(r'\{\{unité\|([^|}]*)(\|[^}]*)?\}\}', lambda m: m[1] + (' ' + m[2][1:] if m[2] else ''), value)
    value = re.sub(r'\{\{1er\|cru\}\}', 'premier cru', value)
    while '{{' in value and (shorter := re.sub(r'\{\{[^{}]*\}\}', '', value)) != value: value = shorter
    value = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]', r'\1', value)
    value = re.sub(r'<br ?/?>', ' ', value); value = re.sub(r"<[^>]+>|'{2,}", '', value)
    return re.sub(r'\s+', ' ', value).replace(' ,', ',').strip(' ,;')


STYLES = [('sparkling', r'effervescent|mousseu|pétillant|crémant'), ('sweet', r'moelleu|liquoreu|doux|paille|vendanges tardives'),
          ('rose', r'rosé'), ('red', r'rouge'), ('white', r'blanc|jaune|\bsecs?\b')]
ORDER = ['red', 'white', 'rose', 'sparkling', 'sweet']


def wines_of(text, denom):
    shares, seen = [], []
    for piece in re.split(r',(?!\d)|\bet\b|\bou\b', text.replace('\xa0', ' ')):
        style = next((s for s, pattern in STYLES if re.search(pattern, piece, re.I)), None)
        percent = re.search(r'(\d+(?:,\d+)?)\s*%', piece)
        if style: seen.append(style)
        if percent and style: shares.append((style, float(percent[1].replace(',', '.'))))
    total = Counter()
    for style, percent in shares: total[style] += percent
    if total and 96 <= sum(total.values()) <= 104:
        shares = {s: max(1, round(total[s])) for s in ORDER if total[s]}
        top = max(shares, key=shares.get); shares[top] += 100 - sum(shares.values())
        return [{'style': s, **({'percent': v} if len(shares) > 1 else {})} for s, v in shares.items()]
    if not seen:
        for code in cvi.get(denom, ()):
            m = re.match(r'\d([RSB])\d+\s*([A-Z]?)', code)
            if m: seen.append('sparkling' if m[2] == 'M' else {'R': 'red', 'S': 'rose', 'B': 'white'}[m[1]])
    return [{'style': s} for s in ORDER if s in seen]


GRAPES = {'cot': 'Malbec', 'chenin': 'Chenin blanc', 'sauvignon': 'Sauvignon blanc', 'melon': 'Melon de Bourgogne', 'carignan n': 'Carignan',
          'colombard': 'Colombard', 'piquepoul blanc': 'Piquepoul', 'piquepoul': 'Piquepoul', 'syrah n': 'Syrah', 'rolle': 'Vermentino', 'nielluccio': 'Nielluccio',
          'sciacarello': 'Sciaccarello', 'sciaccarello': 'Sciaccarello', 'muscat blanc a petits grains': 'Muscat à petits grains',
          'muscat a petits grains': 'Muscat à petits grains', 'muscat a petits grains blanc': 'Muscat à petits grains', 'muscat': 'Muscat',
          'melon b': 'Melon de Bourgogne', 'len de l el': 'Len de l’el', 'loin de l oeil': 'Len de l’el', 'grenache noir': 'Grenache',
          'pineau d aunis': 'Pineau d’Aunis', 'meunier': 'Meunier', 'pinot meunier': 'Meunier', 'cabernet sauvignon': 'Cabernet Sauvignon',
          'manseng gros': 'Gros manseng', 'manseng petit': 'Petit manseng', 'tourbat': 'Tourbat', 'fer': 'Fer servadou', 'menu pineau': 'Menu pineau',
          'savagnin rose': 'Savagnin rose', 'grolleau noir': 'Grolleau', 'gamay noir': 'Gamay', 'malvoisie': 'Malvoisie', 'pinot poir': 'Pinot noir', 'braucol': 'Fer servadou', 'cinsaut': 'Cinsault', 'de petit manseng': 'Petit manseng',
          'picpoul': 'Piquepoul', 'courbu blanc': 'Courbu', 'macabeo': 'Macabeu'}


def grapes_of(text):
    found = []
    for piece in re.split(r',|\bet\b|\bou\b|/|;', re.sub(r'\([^)]*\)', '', text)):
        name = re.sub(r'\b(etc|N|B|Rs|Rg|G|blancs?:|rouges?:|principalement|surtout)\b\.?', '', piece).split(':')[-1].strip(' .%0123456789')
        if not name or len(name) > 28 or re.search(r'cépage|vin|rouge$|dont|pour|le rosé', name, re.I): continue
        name = GRAPES.get(key(name), name[0].upper() + name[1:])
        if name not in found: found.append(name)
    return found[:9]


def tidy(text):
    text = re.sub(r'\s*\([^)]*$', '', text).strip(' .')
    text = re.sub(r'^[Ss]ols? |, etc$|\s*\(altitude[^)]*\)', '', text).replace("'", '’').replace('montagnarde (mont', 'montagnarde (mont')
    return text[0].upper() + text[1:] if 3 < len(text) < 190 else None


def surface_of(text):
    found = re.search(r'(\d[\d\s\xa0]*(?:,\d+)?)\s*(?:ha\b|hectares?)', text); year = re.search(r'(?:\ben|-) ?(20\d\d)\b', text)
    if not found: return None
    value = float(re.sub(r'\s', '', found[1]).replace(',', '.'))
    return {'hectares': round(value), **({'year': int(year[1])} if year else {})} if value >= 1 else None


# Ce que la source dit mal en un mot : les vins doux naturels, les bulles, les vins de liqueur.
WINES = {**{key(n): ['sweet'] for n in ('Banyuls', 'Banyuls Grand Cru', 'Muscat de Frontignan', 'Rivesaltes', 'Grand Roussillon', 'Muscat de Beaumes-de-Venise', 'Macvin du Jura')},
         **{key(n): ['sparkling'] for n in ('Clairette de Die', 'Champagne', 'Crémant d’Alsace', 'Crémant de Bordeaux', 'Crémant de Bourgogne', 'Crémant du Jura', 'Crémant de Loire')},
         'maury': ['red', 'sweet'], key('Côtes de Provence Fréjus'): ['red', 'rose']}
# Une dénomination complémentaire partage le climat de son AOC.
INHERIT = {**{key('Corse ' + n): ('Corse', 'climate', 'grapes') for n in ('Calvi', 'Sartène', 'Figari', 'Porto-Vecchio', 'Coteaux du Cap Corse')},
           key('Côtes de Provence Fréjus'): ('Côtes-de-provence', 'climate'), key('Côtes de Provence La Londe'): ('Côtes-de-provence', 'climate'),
           key('Banyuls Grand Cru'): ('Banyuls', 'climate', 'soils', 'grapes'), key('Coteaux du Layon 1er Cru Chaume'): ('Coteaux du Layon', 'climate', 'soils'),
           key('Saumur Puy-Notre-Dame'): ('Saumur', 'climate'), key('Touraine Chenonceaux'): ('Touraine', 'climate'), key('Touraine Oisly'): ('Touraine', 'climate')}
TITLES = {'cotes de bordeaux': 'Côtes de Bordeaux', 'cotes de provence': 'Côtes de Provence', 'corse': 'Vin de Corse', 'cotes du rhone': 'Côtes du Rhône',
          'cotes du rhone villages': 'Côtes du Rhône Villages', 'savoie': 'Vin de Savoie'}


def facts(region, name, denom):
    title = wiki.get(f'{region}/{key(name)}'); text = pages.get(title, '')
    result = {'wines': wines_of(field(text, 'vins'), denom), 'grapes': grapes_of(field(text, 'cépages')),
              'climate': tidy(field(text, 'climat')), 'soils': tidy(field(text, 'sol')), 'surface': surface_of(field(text, 'superficieplantée'))}
    k = key(name)
    if k in WINES: result['wines'] = [{'style': style} for style in WINES[k]]
    if k in INHERIT:
        parent = facts(region, *INHERIT[k][:1], None)
        for trait in INHERIT[k][1:]: result[trait] = result[trait] or parent.get(trait)
    if k == 'marc du jura': result['note'] = 'Une eau-de-vie de marc, pas un vin.'
    return {k: v for k, v in result.items() if v}


# --- Le dessin -----------------------------------------------------------------------------------------------------
def polygons(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [p for part in getattr(g, 'geoms', []) for p in polygons(part)]


def rounded(ring, digits):
    """Coins arrondis : une passe de Chaikin."""
    points = list(ring.coords)[:-1]
    if len(points) < 4: return points
    smooth = []
    for a, b in zip(points, points[1:] + points[:1]):
        smooth += [(a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75)]
    return smooth


def path_of(g, digits=1, is_rounded=True):
    text = ''
    for p in sorted(polygons(g), key=lambda p: -p.area):
        for ring in [p.exterior, *p.interiors]:
            points = rounded(ring, digits) if is_rounded else list(ring.coords)[:-1]
            steps = []
            for x, y in points:
                step = f'{round(x, digits):g} {round(y, digits):g}'
                if not steps or steps[-1] != step: steps.append(step)
            if len(steps) > 2: text += 'M' + 'L'.join(steps) + 'Z'
    return text


def line_of(g):
    text = ''
    for part in getattr(g, 'geoms', [g]):
        if part.geom_type == 'LineString' and len(part.coords) > 1:
            text += 'M' + 'L'.join(f'{x:.1f} {y:.1f}'.replace('.0', '') for x, y in part.coords)
    return text


def extent(g):
    x0, y0, x1, y1 = g.bounds
    return max(x1 - x0, y1 - y0)


def blob(g, radius):
    """Des parcelles éparses à une tache lisible : on soude ce qui est proche, on oublie les miettes."""
    g = g.simplify(radius / 6).buffer(radius, quad_segs=3).buffer(-radius * .72, quad_segs=3)
    parts = polygons(g)
    biggest = max(p.area for p in parts)
    g = MultiPolygon([Polygon(p.exterior, [i for i in p.interiors if Polygon(i).area > (2.4 * radius) ** 2]) for p in parts if p.area > biggest * .012])
    return make_valid(g.simplify(radius / 2.8))


def anchor_of(g):
    biggest = max(polygons(g), key=lambda p: p.area)
    spot = biggest.centroid if biggest.contains(biggest.centroid) else biggest.representative_point()
    return [round(spot.x, 2), round(spot.y, 2)]


def box_of(g):
    x0, y0, x1, y1 = g.bounds
    return [round(v, 2) for v in (x0, y0, x1, y1)]


def features(path): return json.load(open(path))['features']


_rivers = None
def rivers():
    global _rivers
    if _rivers is None:
        _rivers = [(f['properties']['NomEntiteHydrographique'] or '', shape(f['geometry'])) for c in '12' for f in features(f'{DATA}/base/riv{c}.json') if f['geometry']]
        _rivers = [(n, g) for n, g in _rivers if 0 < g.bounds[0] < 1.4e6 and 6e6 < g.bounds[1] < 7.2e6]
    return _rivers


_land = None
def land():
    global _land
    if _land is None:
        frame = box(-6, 41, 10, 52)
        shore = shapefile.Reader(glob.glob(f'{DATA}/base/gshhg/*L1.shp')[0])
        _land = [make_valid(shape(s.__geo_interface__)).intersection(frame) for s in shore.iterShapes(bbox=[-6, 41, 10, 52]) if True]
    return _land


def towns(wanted):
    path = f'{DATA}/base/towns.json'; known = json.load(open(path)) if os.path.exists(path) else {}
    missing = [n for n in wanted if n not in known]
    if missing: print('villes sans coordonnées :', missing)
    return [(n, known[n]) for n in wanted if n in known]


def nearest_area(areas, code, centre):
    for area in areas:
        if code[:2] in area.get('departments', ()): return area['name']
    return min(((Point(x, y).distance(centre), a['name']) for a in areas for x, y in a.get('spots', ())))[1]


def trace(region):
    if region == 'Loire': return trace_loire()
    plan = config[region]; entries = names[region]
    texts = dict(plan.get('texts', {})); areas = []
    for entry in entries:
        if entry['sub'] and entry['sub'] not in areas: areas.append(entry['sub'])
    for area in plan.get('areas', []):
        texts[area['name']] = area['text']
        if area['name'] not in areas: areas.append(area['name'])
    order = [a['name'] for a in plan.get('areas', [])]; areas.sort(key=lambda a: order.index(a) if a in order else 99)

    raw = []
    for entry in entries:
        geometry, source, denom = find_shape(entry['name'])
        if geometry is None: print(region, '| sans contour :', entry['name'])
        level = 'local' if entry['key'] in ('arbois', 'chateau chalon', 'l etoile', 'seyssel') else 'regional' if not entry['sub'] else 'grand-cru' if entry['key'] in GRANDS else 'area' if entry['key'] in SOUS else 'local'
        raw.append(dict(name=TITLES.get(entry['key'], entry['name']), area=entry['sub'], level=level, geometry=geometry, source=source, facts=facts(region, entry['name'], denom)))
    # Les crus et lieux qui complètent le nom d'une AOC : « Alsace grand cru Brand », « Vin de Savoie Apremont ».
    for area in plan.get('areas', []):
        if 'crus' not in area: continue
        for denom in sorted(records):
            if not denom.lower().startswith(area['crus'].lower() + ' ') or ' ou Savoie' in denom: continue
            geometry = parcels(denom, area.get('departments'))
            if geometry.is_empty: continue
            name = denom[len(area['crus']) + 1:].split(' ou ')[0]
            parent = 'Alsace Grand Cru' if region == 'Alsace' else 'Vin de Savoie'
            raw.append(dict(name=name, area=area['name'], level='local', within=parent, geometry=geometry, source='parcelles', facts=facts(region, parent, denom)))
            raw[-1]['facts'] = {k: v for k, v in raw[-1]['facts'].items() if k not in ('surface', 'grapes')}
            raw[-1]['facts']['wines'] = wines_of('', denom)
    grounds = {}
    if region == 'Champagne':
        lambert = Transformer.from_crs(4326, 2154, always_xy=True).transform
        vines = unary_union([make_valid(shape(f['geometry'])) for f in features(f'{DATA}/base/clc.json')])
        found = [(c, *communes_entry) for c in sorted(rows['champagne']) for communes_entry in commune_shapes([c])]
        spots = {key(n): (g.representative_point().x, g.representative_point().y) for _, n, g in found}
        for area in plan['areas']: area['spots'] = [spots[key(s)] for s in area.get('seeds', ()) if key(s) in spots]
        split = defaultdict(list)
        for code, _, g in found:
            piece = g.intersection(vines)
            if not piece.is_empty: split[nearest_area(plan['areas'], code, g.representative_point())].append(piece)
        grounds = {a: unary_union(g) for a, g in split.items()}
        for item in raw:
            if item['level'] == 'regional': item['geometry'] = unary_union(list(grounds.values()))
            else: item['geometry'] = item['geometry'].intersection(vines.buffer(300))

    if region == 'Alsace':
        next(i for i in raw if i['name'] == 'Alsace Grand Cru')['geometry'] = unary_union([i['geometry'] for i in raw if i.get('within')])
    unplaced = [item for item in raw if item['geometry'] is None]
    raw = [item for item in raw if item['geometry'] is not None]
    whole = extent(unary_union([box(*item['geometry'].bounds) for item in raw]))
    # Le repère : Lambert 93 ramené à 1000 unités, le nord en haut.
    everything = unary_union([box(*item['geometry'].bounds) for item in raw if item['level'] != 'regional'] or [box(*i['geometry'].bounds) for i in raw])
    if grounds: everything = box(*unary_union(list(grounds.values())).bounds)
    if region == 'Jura': everything = unary_union([box(*i['geometry'].bounds) for i in raw])
    x0, y0, x1, y1 = everything.bounds; scale = 1000 / max(x1 - x0, y1 - y0)
    place = lambda g: transform(lambda x, y, z=None: ((x - x0) * scale, (y1 - y) * scale), g)

    area_size = {}
    for area in areas:
        parts = [grounds[area]] if area in grounds else [i['geometry'] for i in raw if i['area'] == area]
        area_size[area] = extent(unary_union([box(*p.bounds) for p in parts])) if parts else whole
    drawn_areas = []; taken = Polygon()
    for area in areas:
        parts = [grounds[area]] if area in grounds else [i['geometry'] for i in raw if i['area'] == area]
        if area == 'Savoie': parts = [i['geometry'] for i in raw if i['area'] == area or i['name'] == 'Vin de Savoie']
        if region == 'Alsace': parts += [parcels('Alsace', next(a for a in plan['areas'] if a['name'] == area)['departments'])]
        g = blob(unary_union(parts), max(350, whole * .006))
        g = make_valid(g.difference(taken.buffer(120))); taken = taken.union(g)
        g = unary_union([p for p in polygons(g) if p.area > 4e5] or polygons(g))
        drawn_areas.append(dict(slug=slug(area), name=area, text=texts.get(area), box=box_of(place(g)), anchor=anchor_of(place(g)), path=path_of(place(g))))
    drawn = []
    for item in raw:
        size = extent(item['geometry']); around = area_size.get(item['area'], whole)
        radius = whole * .006 if item['level'] == 'regional' else 30 if item['level'] == 'grand-cru' else min(around * .008, max(45, size * .035))
        g = place(blob(item['geometry'], radius))
        drawn.append({k: v for k, v in dict(slug=slug(item['name']), name=item['name'], area=slug(item['area']) if item['area'] else None, level=item['level'],
                     within=item.get('within'), **item['facts'], box=box_of(g), anchor=anchor_of(g), path=path_of(g, 2 if extent(g) < 60 else 1, item['level'] != 'regional')).items() if v is not None})
    for item in unplaced:
        drawn.append({k: v for k, v in dict(slug=slug(item['name']), name=item['name'], area=slug(item['area']) if item['area'] else None, level=item['level'], **item['facts']).items() if v is not None})
    view = box(-420, -420, (x1 - x0) * scale + 420, (y1 - y0) * scale + 420)
    lambert = Transformer.from_crs(4326, 2154, always_xy=True).transform
    corner = transform(to_degrees.transform, transform(lambda x, y: (x / scale + x0, y1 - y / scale), view)).buffer(.2)
    ground = [place(transform(lambert, g.intersection(corner).simplify(.0008))).intersection(view) for g in land() if g.intersects(corner)]
    ground = [p for g in ground for p in polygons(g) if p.area > 6]
    wanted = {key(n) for n in plan['rivers']}
    water = [place(g).intersection(view).simplify(.5) for n, g in rivers() if key(n) in wanted]
    spots = [{'name': n, 'at': [round(v, 1) for v in place(Point(*lambert(*p))).coords[0][:2]]} for n, p in towns(plan['cities'])]
    return dict(name=region, unit=round(1 / scale), box=[0, 0, round((x1 - x0) * scale, 1), round((y1 - y0) * scale, 1)],
                land=path_of(unary_union(ground), 1, False), rivers=''.join(line_of(g) for g in water if not g.is_empty), cities=spots, areas=drawn_areas, appellations=drawn)


def trace_loire():
    page = open(glob.glob(f'{DATA}/../zips/infos/**/*.html', recursive=True)[0]).read()
    start = page.index('D={"W"') + 2
    model, _ = json.JSONDecoder().raw_decode(page[start:])
    typo = lambda t: re.sub(r"(\w)'", r'\1’', t or '')
    style = {'blanc': 'white', 'rouge': 'red', 'rosé': 'rose', 'effervescent': 'sparkling', 'moelleux': 'sweet'}
    rename = {'quarts de chaume grand cru': 'Quarts de Chaume', 'anjou villages brissac': 'Anjou Brissac'}
    official = {e['key']: e for e in names['Loire']}
    area_names = {'nantais': 'Pays nantais', 'anjou': 'Anjou et Saumur', 'touraine': 'Touraine', 'centre': 'Centre-Loire'}
    square = lambda b: [round(v, 2) for v in (b[0], b[1], b[0] + b[2], b[1] + b[3])]
    def soft(d):
        """Les mêmes contours, aux coins arrondis comme ceux des autres régions."""
        shapes = [[tuple(map(float, pair)) for pair in re.findall(r'(-?\d+\.?\d*),(-?\d+\.?\d*)', ring)] for ring in (d if isinstance(d, str) else ''.join(d)).split('M')]
        return MultiPolygon([Polygon(rounded(Polygon(ring).exterior, 1)) for ring in shapes if len(ring) > 3])
    areas = [dict(slug=slug(area_names[s['id']]), name=area_names[s['id']], text=typo(s['desc']), grapes=grapes_of(s['grapes']), box=square(s['bbox']),
                  anchor=anchor_of(soft(s['d'])), path=path_of(soft(s['d']), 1)) for s in model['subs']]
    by_id = {a['id']: a for a in model['aocs']}; drawn = []; seen = set()
    def add(**item): drawn.append({k: v for k, v in item.items() if v not in (None, '', [])})
    for a in model['aocs']:
        k = rename.get(key(a['name']), a['name']); entry = official.get(key(k))
        if not entry: print('Loire | hors liste :', a['name'])
        name = entry['name'] if entry else typo(a['name']); seen.add(key(name))
        known = facts('Loire', name, None); known.pop('grapes', None)
        styles = [style[t] for t in a['types']]
        percents = known.pop('wines', [])
        wines = percents if {w['style'] for w in percents} == set(styles) and 'percent' in percents[0] else [{'style': s} for s in ORDER if s in styles]
        outline = a.get('d') or by_id[a['same']]['d']
        xs = [float(v) for v in re.findall(r'-?\d+\.?\d*', outline if isinstance(outline, str) else ''.join(outline))]
        add(slug=slug(name), name=name, area=slug(area_names[a['sub']]) if a.get('sub') in area_names and a['level'] != 'x' else None,
            level={'régionale': 'area', 'sous-régionale': 'area', 'locale': 'local'}[a['level']], wines=wines, grapes=grapes_of(a['grapes']), note=typo(a['note']), **known,
            box=[min(xs[::2]), min(xs[1::2]), max(xs[::2]), max(xs[1::2])], anchor=[round(v, 1) for v in a['anchor']], path=path_of(soft(outline), 1))
    # L'Auvergne n'est pas sur la carte d'origine : on l'ajoute dans le même repère.
    into = lambda x, y, z=None: (lambda lon, lat: (136.035 * lon + .00723 * lat + 374.2156, -.01056 * lon - 199.9968 * lat + 9609.874))(*to_degrees.transform(x, y))
    parts = []
    for name in (e['name'] for e in names['Loire'] if e['sub'] == 'Auvergne'):
        geometry, _, denom = find_shape(name); parts.append(geometry); seen.add(key(name))
        g = transform(into, blob(geometry, 420))
        add(slug=slug(name), name=name, area='auvergne', level='local', **facts('Loire', name, denom), box=box_of(g), anchor=anchor_of(g), path=path_of(g, 2))
    g = transform(into, blob(unary_union(parts), 1500))
    areas.append(dict(slug='auvergne', name='Auvergne', text=config['Loire']['texts']['Auvergne'], box=box_of(g), anchor=anchor_of(g), path=path_of(g)))
    print('Loire | absentes :', [e['name'] for e in names['Loire'] if e['key'] not in seen])
    for name in ('Crémant de Loire', 'Rosé de Loire'):
        drawn.append(dict(slug=slug(name), name=name, level='regional', **facts('Loire', name, denoms.get(key(name)))))
    height = round(g.bounds[3] + 14)
    wanted = {key(n) for n in config['Loire']['rivers']}
    water = [transform(into, r).intersection(box(-420, -420, 1270, height + 420)).simplify(.4) for n, r in rivers() if key(n) in wanted]
    spots = [{'name': c['n'], 'at': [round(v, 1) for v in c['p']]} for c in model['cities']]
    for n, p in towns(['Clermont-Ferrand', 'Moulins', 'Roanne']): spots.append({'name': n, 'at': [round(136.035 * p[0] + .00723 * p[1] + 374.2156, 1), round(-.01056 * p[0] - 199.9968 * p[1] + 9609.874, 1)]})
    view = box(-420, -420, 1270, height + 420); degrees = lambda x, y, z=None: (136.035 * x + .00723 * y + 374.2156, -.01056 * x - 199.9968 * y + 9609.874)
    ground = [transform(degrees, g.simplify(.003)).intersection(view) for g in land()]
    ground = [p for g in ground for p in polygons(g) if p.area > 6]
    return dict(name='Loire', unit=556, box=[20, 8, 830, height], land=path_of(unary_union(ground), 1, False), rivers=''.join(line_of(w) for w in water if not w.is_empty),
                cities=spots, areas=areas, appellations=drawn)


os.makedirs(OUT, exist_ok=True)
for region in sys.argv[2:] or list(config):
    atlas = trace(region)
    # Une sous-région dont toutes les AOC sont larges : ce sont elles que la carte numérote.
    for area in atlas['areas']:
        own = [a for a in atlas['appellations'] if a.get('area') == area['slug'] and 'within' not in a]
        if not any(a['level'] == 'local' for a in own):
            for a in own:
                if a['level'] == 'area': a['level'] = 'local'
    path = f'{OUT}/{slug(region)}.json'
    json.dump(atlas, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(region, f'{os.path.getsize(path) // 1024} ko', len(atlas['areas']), 'sous-régions,', len(atlas['appellations']), 'appellations', atlas['box'])
    pickle.dump(cache, open(CACHE, 'wb'))
