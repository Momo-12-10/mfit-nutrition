#!/usr/bin/env python3
# Builds data/produkte.txt from the official Open Food Facts export (ODbL 1.0).
# usage: build.py export.csv.gz data/produkte.txt
# Every product sold in Austria with a name and plausible calories; what the old list had beyond that stays.
import sys, csv, gzip, re, datetime
GROUPS = ['Milch & Käse', 'Getränke', 'Snacks & Süßes', 'Saucen', 'Frühstück', 'Aufstriche', 'Würzen', 'Brot']
# only exact category tags: "plant-based-foods-and-beverages" is not a drink
RULES = [(5, {'en:spreads'}), (0, {'en:dairies', 'en:cheeses', 'en:yogurts', 'en:milks'}), (4, {'en:breakfasts', 'en:breakfast-cereals', 'en:mueslis'}),
         (3, {'en:sauces', 'en:dressings'}), (7, {'en:breads'}), (2, {'en:snacks', 'en:sweet-snacks', 'en:salty-snacks', 'en:chocolates', 'en:biscuits-and-cakes', 'en:desserts', 'en:candies', 'en:crisps'}),
         (6, {'en:condiments', 'en:spices', 'en:seasonings', 'en:salts'}), (1, {'en:beverages', 'en:waters', 'en:fruit-juices', 'en:sodas'})]
NONE = 8  # no group: an empty field would count as the first one

def clean(s, n):
    return re.sub(r'\s+', ' ', re.sub(r'[|<>#\x00-\x1f]', ' ', s or '')).strip()[:n]

def num(row, key, top):
    try:
        v = float(row.get(key) or '')
    except ValueError:
        return None
    return v if 0 <= v <= top else None

def short(v):
    return '' if v is None else ('%.1f' % v).rstrip('0').rstrip('.')

def line(row):
    code = re.sub(r'\D', '', row.get('code') or '')
    name = clean(row.get('product_name'), 80)
    kcal = num(row, 'energy-kcal_100g', 900)
    if kcal is None:
        kj = num(row, 'energy-kj_100g', 3800)
        kcal = None if kj is None else kj / 4.184
    if not (8 <= len(code) <= 14) or len(name) < 2 or kcal is None:
        return None
    n = [num(row, k + '_100g', 100) for k in ('proteins', 'carbohydrates', 'fat', 'fiber', 'sugars')]
    if None in n[:3] or sum(n[:3]) > 105 or (kcal == 0 and sum(n[:3]) > 1):
        return None
    cats = set((row.get('categories_tags') or '').split(','))
    group = next((g for g, tags in RULES if cats & tags), NONE)
    size = row.get('quantity') or ''
    # powders and beans are filed under drinks too: weight on the pack or many calories means grams
    liquid = bool(re.search(r'\d\s*(ml|cl|l)\b', size, re.I)) or (group == 1 and kcal <= 120 and not re.search(r'\d\s*(g|kg)\b', size, re.I))
    serving = num(row, 'serving_quantity', 999)
    brand = clean((row.get('brands') or '').split(',')[0], 40)
    return code, '|'.join([name, brand, short(kcal), short(n[0]), short(n[1]), short(n[2]), short(n[3]), short(n[4]),
                           short(serving or 100), 'm' if liquid else '', code, str(group), 'A'])

def main(dump, out):
    csv.field_size_limit(10 ** 9)
    found = {}
    with gzip.open(dump, 'rt', encoding='utf-8', errors='replace', newline='') as f:
        for row in csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE):
            if 'en:austria' in (row.get('countries_tags') or '').split(','):
                r = line(row)
                if r:
                    found[r[0].lstrip('0')] = r[1]
    if len(found) < 5000:
        sys.exit('only %d products, the old list is kept' % len(found))
    old = [l for l in open(out, encoding='utf-8').read().split('\n') if l and not l.startswith('#')]
    keep = [l for l in old if l.split('|')[10].lstrip('0') not in found]
    head = ['# Markenprodukte aus Oesterreich und Deutschland, Stand ' + datetime.date.today().strftime('%m/%Y'),
            '# Contains data from Open Food Facts (https://world.openfoodfacts.org), made available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/',
            '# Auswahl, Bereinigung und Format: MFit. Diese abgeleitete Datenbank steht ebenfalls unter der ODbL 1.0.',
            '# name|marke|kcal|eiweiss|kohlenhydrate|fett|ballaststoffe|zucker|portion|m=ml|barcode|gruppe|A=Oesterreich   (Werte je 100 g oder 100 ml)',
            '#gruppen ' + '|'.join(GROUPS)]
    open(out, 'w', encoding='utf-8').write('\n'.join(head + sorted(found.values()) + keep) + '\n')
    print('Austria:', len(found), 'kept from before:', len(keep))

if __name__ == '__main__':
    main(*sys.argv[1:3])
