"""
Trace les cartes des régions (src/lib/map/atlas/*.json).

  python -I scripts/atlas/trace.py DONNEES fond
  python -I scripts/atlas/trace.py DONNEES [region...]

DONNEES contient, hors du dépôt : la délimitation parcellaire des AOC viticoles et les aires géographiques de
l'INAO (licence ouverte), les cours d'eau Carthage du Sandre, le trait de côte GSHHG, Corine Land Cover et les
communes. Les contours sont ceux des parcelles, regroupés et arrondis : une carte pour se repérer, pas un acte.
La Loire reprend les textes de la carte « Trouver la Loire » de Di.Vinalisa.
"""
import csv, glob, json, os, pickle, re, sys, unicodedata, warnings
from collections import Counter, defaultdict
import shapefile, shapely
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
    'macon': 'Mâcon', 'coteaux du layon 1er cru chaume': 'Coteaux du Layon premier cru Chaume', 'entraygues le fel': 'Entraygues - Le Fel', 'banyuls grand cru': 'Banyuls',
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
    if k == 'fiefs vendeens': return unary_union([parcels(d) for d in records if key(d).startswith(k + ' ')]), 'parcelles', None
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
            text += 'M' + 'L'.join(f'{round(x, 2):g} {round(y, 2):g}' for x, y in part.coords)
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


def terroir(geometry, denoms, size):
    """Le terroir d'une appellation : ses communes, là où les vignes ne sont pas loin. C'est la forme que donnent les cartes d'éditeur."""
    reach = min(2200, max(120, size * .1))
    near = blob(geometry, reach / 3).buffer(reach * .75, quad_segs=3)
    codes = {insee for denom in denoms for _, insee in records[denom]}
    shapes = commune_shapes(codes)
    if len(shapes) >= len(codes) * .9 and shapes:
        # Une commune absente de la liste a fusionné avec une autre : ses vignes gardent leur propre contour.
        near = near.intersection(unary_union([*(c for _, c in shapes), geometry.buffer(reach / 3)]).buffer(60))
    round_ = reach / 7
    near = near.buffer(-round_, quad_segs=2).buffer(2 * round_, quad_segs=2).buffer(-round_, quad_segs=2).simplify(max(12, reach / 20))
    near = near.intersection(shore())
    parts = polygons(near); biggest = max(p.area for p in parts)
    return unary_union([Polygon(p.exterior, [i for i in p.interiors if Polygon(i).area > reach ** 2]) for p in parts if p.area > biggest * .01])


def tidy_vines(g, size):
    """Les vraies vignes, au plus près : ce que la carte montre quand on s'approche."""
    grain = max(16, size / 420)
    g = g.buffer(grain, quad_segs=1).buffer(-grain, quad_segs=1).simplify(grain)
    return unary_union([Polygon(p.exterior, [i for i in p.interiors if Polygon(i).area > (6 * grain) ** 2]) for p in polygons(g) if p.area > (3.2 * grain) ** 2])


_halls = None
def town_halls():
    """Code de commune : son nom, sa population et la place de sa mairie."""
    global _halls
    if _halls is None:
        _halls = {c['code']: (c['nom'], c.get('population', 0), c['mairie']['coordinates']) for path in glob.glob(f'{DATA}/base/com/*.json') for c in json.load(open(path)) if c.get('mairie')}
    return _halls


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


# Les grands cours d'eau sont sur le fond commun, plus épais que les autres.
MAIN_RIVERS = {key(n) for n in ('La Loire', 'La Loire Fleuve', 'La Seine', 'La Garonne', 'la Gironde', 'La Dordogne', 'Le Rhône', 'La Saône', 'Le Rhin', 'Rhin')}
GROUND_TOP = 7.2e6


_shore = None
def shore():
    """La terre ferme : un vignoble ne déborde ni sur la mer ni sur l'estuaire."""
    global _shore
    if _shore is None:
        lambert = Transformer.from_crs(4326, 2154, always_xy=True).transform
        reader = shapefile.Reader(glob.glob(f'{DATA}/base/gshhg/*L1.shp')[0]); frame = box(-6, 41, 10, 52)
        _shore = unary_union([make_valid(transform(lambert, make_valid(shape(s.__geo_interface__)).intersection(frame))) for s in reader.iterShapes(bbox=[-6, 41, 10, 52])])
        shapely.prepare(_shore)
    return _shore


def trace_ground():
    """La France entière, ses départements et ses voisins, en kilomètres : la même sous toutes les cartes, donc jamais coupée."""
    lambert = Transformer.from_crs(4326, 2154, always_xy=True).transform
    frame = box(-9, 39, 13, 54)
    shore = shapefile.Reader(glob.glob(f'{DATA}/base/gshhg/*L1.shp')[0])
    land = unary_union([make_valid(transform(lambert, make_valid(shape(s.__geo_interface__)).intersection(frame).segmentize(.2))) for s in shore.iterShapes(bbox=[-9, 39, 13, 54])])
    departments = [make_valid(transform(lambert, shape(f['geometry']))) for f in features(f'{DATA}/base/dep.geojson')]
    country = unary_union([d.buffer(30) for d in departments])
    # La côte vient d'une source, la frontière de l'autre : un écart de quelques centaines de mètres n'est pas un pays.
    outside = land.difference(country)
    abroad = outside.buffer(-1500).buffer(1500).intersection(outside)
    france = land.difference(abroad)
    france = unary_union([p for p in polygons(france) if p.area > 3e5 and p.distance(country) < 100])
    place = lambda g: transform(lambda x, y, z=None: (x / 1000, (GROUND_TOP - y) / 1000), g)
    borders = unary_union([d.boundary for d in departments]).intersection(france.buffer(-2500))
    from shapely.ops import linemerge
    main = defaultdict(list)
    for n, g in rivers():
        if key(n) in MAIN_RIVERS: main[key(n)].append(g)
    return dict(box=[round(v) for v in place(france).bounds], france=path_of(place(france.simplify(170)), 2, False),
                abroad=path_of(place(unary_union([p for p in polygons(abroad) if p.area > 2e7]).simplify(1200)), 1, False),
                departments=line_of(place(linemerge(borders).simplify(700))), rivers=''.join(line_of(place(g.simplify(70))) for gs in main.values() for g in gs))


def towns(wanted, departments):
    path = f'{DATA}/base/towns.json'; known = json.load(open(path)) if os.path.exists(path) else {}
    found = []
    for name in wanted:
        if name in known: found.append((name, known[name])); continue
        same = [(population, code[:2] in departments, at) for code, (n, population, at) in town_halls().items() if key(n) == key(name)]
        if same: found.append((name, max(same, key=lambda t: (t[1], t[0]))[2]))
        else: print('ville inconnue :', name)
    return found


def nearest_area(areas, code, centre):
    for area in areas:
        if code[:2] in area.get('departments', ()): return area['name']
    return min(((Point(x, y).distance(centre), a['name']) for a in areas for x, y in a.get('spots', ())))[1]


def trace(region):
    plan = config[region]; entries = names[region]
    texts = dict(plan.get('texts', {})); areas = []
    for entry in entries:
        if entry['sub'] and entry['sub'] not in areas: areas.append(entry['sub'])
    for area in plan.get('areas', []):
        texts[area['name']] = area['text']
        if area['name'] not in areas: areas.append(area['name'])
    order = [a['name'] for a in plan.get('areas', [])]; areas.sort(key=lambda a: order.index(a) if a in order else 99)

    known, area_facts = loire_model() if region == 'Loire' else ({}, {})
    texts.update({name: text for name, (text, _) in area_facts.items()})
    raw = []
    for entry in entries:
        if entry['key'] == 'quarts de chaume grand cru': continue
        geometry, source, denom = find_shape(entry['name'])
        if geometry is None: print(region, '| sans contour :', entry['name'])
        level = 'local' if entry['key'] in ('arbois', 'chateau chalon', 'l etoile', 'seyssel') else 'regional' if not entry['sub'] else 'grand-cru' if entry['key'] in GRANDS else 'area' if entry['key'] in SOUS else 'local'
        raw.append(dict(name=TITLES.get(entry['key'], entry['name']), area=entry['sub'], level=level, geometry=geometry, source=source, denom=denom, facts=facts(region, entry['name'], denom)))
        if told := known.get(entry['key']):
            item = raw[-1]; item['level'] = 'area' if entry['key'] in ('anjou villages', 'coteaux de saumur') else told['level']
            wines = item['facts'].get('wines', [])
            # Les couleurs du fichier l'emportent ; on n'y ajoute que des parts qui parlent des mêmes vins.
            keeps = wines and 'percent' in wines[0] and {w['style'] for w in wines} == {w['style'] for w in told['wines']}
            item['facts'].update({k: v for k, v in dict(grapes=told['grapes'], note=told['note'], wines=wines if keeps else told['wines']).items() if v})
    # Les crus et lieux qui complètent le nom d'une AOC : « Alsace grand cru Brand », « Vin de Savoie Apremont ».
    for area in plan.get('areas', []):
        if 'crus' not in area: continue
        for denom in sorted(records):
            if not denom.lower().startswith(area['crus'].lower() + ' ') or ' ou Savoie' in denom: continue
            geometry = parcels(denom, area.get('departments'))
            if geometry.is_empty: continue
            name = denom[len(area['crus']) + 1:].split(' ou ')[0]
            parent = 'Alsace Grand Cru' if region == 'Alsace' else 'Vin de Savoie'
            raw.append(dict(name=name, area=area['name'], level='local', within=parent, geometry=geometry, source='parcelles', denom=denom, facts=facts(region, parent, denom)))
            raw[-1]['facts'] = {k: v for k, v in raw[-1]['facts'].items() if k not in ('surface', 'grapes')}
            raw[-1]['facts']['wines'] = wines_of('', denom)
    # Les crus d'une AOC de la Loire ou d'ailleurs : « Fiefs Vendéens Brem », « Côtes d'Auvergne Boudes ».
    for cru in plan.get('crus', []):
        parent = next(i for i in raw if key(i['name']) == key(cru['of']))
        for denom in sorted(records):
            if not key(denom).startswith(key(cru['prefix']) + ' ') or key(denom) in {key(i['denom'] or '') for i in raw}: continue
            name = denom[len(cru['prefix']) + 1:].split(' ou ')[0].strip().replace("'", '’')
            raw.append(dict(name=name, area=parent['area'], level='cru', within=parent['name'], geometry=parcels(denom), source='parcelles', denom=denom,
                            facts={'wines': wines_of('', denom) or parent['facts'].get('wines', [])}))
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

    for item in raw:
        denoms_of = [d for d in records if key(d).startswith('fiefs vendeens ')] if key(item['name']) == 'fiefs vendeens' else [item['denom']] if item.get('denom') else []
        if item['level'] in ('area', 'local') and not item.get('within') and denoms_of and region != 'Champagne':
            item['outline'] = terroir(item['geometry'], denoms_of, extent(item['geometry']))
    drawn_areas = []; taken = Polygon()
    for area in areas:
        parts = [grounds[area]] if area in grounds else [i['geometry'] for i in raw if i['area'] == area]
        if area == 'Savoie': parts = [i['geometry'] for i in raw if i['area'] == area or i['name'] == 'Vin de Savoie']
        if region == 'Alsace': parts += [parcels('Alsace', next(a for a in plan['areas'] if a['name'] == area)['departments'])]
        shapes = [i['outline'] for i in raw if i['area'] == area and 'outline' in i]
        g = make_valid(unary_union(shapes).buffer(300).buffer(-300).simplify(60)) if shapes and area not in grounds and region != 'Alsace' else blob(unary_union(parts), min(1500, max(350, whole * .006)))
        g = make_valid(g.intersection(shore()))
        g = make_valid(g.difference(taken.buffer(120))); taken = taken.union(g)
        g = unary_union([p for p in polygons(g) if p.area > 4e5] or polygons(g))
        drawn_areas.append(dict(slug=slug(area), name=area, text=texts.get(area), **({'grapes': area_facts[area][1]} if area in area_facts else {}), box=box_of(place(g)), anchor=anchor_of(place(g)), path=path_of(place(g))))
    drawn = []; vines = {}
    for item in raw:
        size = extent(item['geometry'])
        if 'outline' in item: g = item['outline']
        else: g = blob(item['geometry'], min(2000, whole * .006) if item['level'] == 'regional' else 30 if item['level'] == 'grand-cru' else 220)
        # Une commune va parfois jusqu'au milieu de l'estuaire ; la vigne s'arrête à la rive.
        g = make_valid(g.intersection(shore()))
        if item['level'] not in ('regional', 'area') and item['source'] == 'parcelles':
            vines.setdefault(slug(item['area'] or 'aoc'), {})[slug(item['name'])] = path_of(place(tidy_vines(item['geometry'], size)), 2)
        g = place(g)
        drawn.append({k: v for k, v in dict(slug=slug(item['name']), name=item['name'], area=slug(item['area']) if item['area'] else None, level=item['level'],
                     within=item.get('within'), **item['facts'], box=box_of(g), anchor=anchor_of(g), path=path_of(g, 2 if extent(g) < 60 else 1)).items() if v is not None})
    for item in unplaced:
        drawn.append({k: v for k, v in dict(slug=slug(item['name']), name=item['name'], area=slug(item['area']) if item['area'] else None, level=item['level'], **item['facts']).items() if v is not None})
    wanted = {key(n) for n in plan['rivers']} - MAIN_RIVERS
    near = box(x0, y0, x1, y1).buffer(9e4)
    water = [place(g.simplify(60)) for n, g in rivers() if key(n) in wanted and g.intersects(near)]
    departments = {i[:2] for item in raw if item.get('denom') for _, i in records[item['denom']]}
    lambert = Transformer.from_crs(4326, 2154, always_xy=True).transform
    at = lambda p: [round(v, 2) for v in place(Point(*lambert(*p))).coords[0][:2]]
    spots = [{'name': n, 'at': at(p)} for n, p in towns(plan['cities'], departments)]
    villages = defaultdict(dict)
    for item in raw:
        if item['level'] in ('regional', 'area') or not item.get('denom'): continue
        for name, _, p in sorted((town_halls()[c] for c in {i for _, i in records[item['denom']]} if c in town_halls()), key=lambda t: -t[1])[:14]: villages[slug(item['area'] or 'aoc')][name] = at(p)
    details = {area: dict(vines={k: v for k, v in vines.get(area, {}).items() if v}, villages=[{'name': n, 'at': p} for n, p in villages[area].items()]) for area in {*vines, *villages}}
    return dict(name=region, unit=round(1 / scale, 3), box=[0, 0, round((x1 - x0) * scale, 1), round((y1 - y0) * scale, 1)],
                origin=[round(x0 / 1000, 4), round((GROUND_TOP - y1) / 1000, 4)],
                rivers=''.join(line_of(g) for g in water if not g.is_empty), cities=spots, areas=drawn_areas, appellations=drawn), details


_loire = None
def loire_model():
    """« Trouver la Loire » de Di.Vinalisa : ses textes, ses cépages et ses notes. Ses formes, schématiques, laissent la place aux vraies."""
    global _loire
    if _loire is None:
        page = open(glob.glob(f'{DATA}/../zips/infos/**/*.html', recursive=True)[0]).read()
        model, _ = json.JSONDecoder().raw_decode(page[page.index('D={"W"') + 2:])
        typo = lambda t: re.sub(r"(\w)'", r'\1’', t or '')
        style = {'blanc': 'white', 'rouge': 'red', 'rosé': 'rose', 'effervescent': 'sparkling', 'moelleux': 'sweet'}
        rename = {'quarts de chaume grand cru': 'quarts de chaume', 'gros plant du pays nantais': 'gros plant du pays nantais'}
        found = {}
        for a in model['aocs']:
            styles = {style[t] for t in a['types']}
            found[rename.get(key(a['name']), key(a['name']))] = dict(
                level='local' if a['level'] == 'locale' else 'area', grapes=grapes_of(a['grapes']), note=typo(a['note']), wines=[{'style': s} for s in ORDER if s in styles])
        area_names = {'nantais': 'Pays nantais', 'anjou': 'Anjou et Saumur', 'touraine': 'Touraine', 'centre': 'Centre-Loire'}
        _loire = found, {area_names[s['id']]: (typo(s['desc']), grapes_of(s['grapes'])) for s in model['subs']}
    return _loire


os.makedirs(f'{OUT}/details', exist_ok=True)


def write(path, content):
    json.dump(content, open(f'{OUT}/{path}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    return f'{os.path.getsize(f"{OUT}/{path}.json") // 1024} ko'


if sys.argv[2:] == ['fond']:
    print('fond', write('../ground', trace_ground())); sys.exit()
for region in sys.argv[2:] or list(config):
    atlas, details = trace(region)
    # Une sous-région dont toutes les AOC sont larges : ce sont elles que la carte numérote.
    for area in atlas['areas']:
        own = [a for a in atlas['appellations'] if a.get('area') == area['slug'] and 'within' not in a]
        if not any(a['level'] == 'local' for a in own):
            for a in own:
                if a['level'] == 'area': a['level'] = 'local'
    print(region, write(slug(region), atlas), '+', [write(f'details/{slug(region)}.{area}', content) for area, content in details.items()], len(atlas['areas']), 'sous-régions,', len(atlas['appellations']), 'appellations', atlas['box'], flush=True)
    pickle.dump(cache, open(CACHE, 'wb'))
