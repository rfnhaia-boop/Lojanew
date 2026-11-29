"""Build the extensible reference catalog. Photos are illustrative, never lot evidence."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://ceagesp.gov.br/hortiescolha/hortipedia/'
SOURCE = {
    'Tomate': BASE + 'tomate/', 'Manga': BASE + 'manga/',
    'Abacaxi': BASE + 'abacaxi-2/', 'Banana': BASE + 'banana/',
    'Mamão': BASE + 'mamao/', 'Laranja': BASE + 'laranja/',
    'Uva': BASE + 'uva/',
}
items = []

def add(family, names, photos=None, *, unit='kg', packaging='caixa, solto', aliases=None):
    for index, name in enumerate(names):
        photo = photos[index] if photos and index < len(photos) else None
        items.append({
            'id': f"{family.lower().replace('ã','a').replace('ç','c')}-{len(items)+1:03d}",
            'family': family, 'name': name, 'unit': unit,
            'packagingOptions': [p.strip() for p in packaging.split(',')],
            'source': SOURCE[family], 'aliases': aliases.get(name, []) if aliases else [],
            'image': photo, 'imageKind': 'ilustrativa-gerada' if photo else 'pendente',
            'offerStatus': 'sob_consulta', 'sellerOffers': [], 'lotPhotos': [],
        })

def sheet(sheet_name, cols, index):
    return {'url': f'assets/variedades/{sheet_name}.png', 'cols': cols,
            'rows': 2 if sheet_name == 'abacaxis' else 3,
            'x': index % cols, 'y': index // cols}

tomatoes = [
    'Tomate italiano vermelho', 'Tomate italiano verde', 'Tomate italiano de vez',
    'Tomate salada vermelho', 'Tomate salada verde', 'Tomate salada de vez',
    'Tomate cereja vermelho', 'Tomate grape vermelho', 'Tomate caqui vermelho',
    'Tomate Débora', 'Tomate Carmen', 'Tomate mini italiano', 'Tomate pera',
    'Tomate red grape', 'Tomate caqui verde',
]
add('Tomate', tomatoes, [sheet('tomates', 3, i) for i in range(9)],
    aliases={'Tomate salada de vez':['tomate verde e vermelho','tomate meio verde'],
             'Tomate italiano de vez':['tomate italiano verde e vermelho'],
             'Tomate salada verde':['tomate verde'],
             'Tomate salada vermelho':['tomate vermelho']})

mangoes = [
    'Manga Palmer verde', 'Manga Palmer madura', 'Manga Tommy Atkins madura',
    'Manga Kent', 'Manga Keitt', 'Manga Rosa', 'Manga Haden', 'Manga Van Dyke',
    'Manga Tommy Atkins verde', 'Manga Bourbon', 'Manga Coquinho', 'Manga Espada',
]
add('Manga', mangoes, [sheet('mangas', 3, i) for i in range(9)],
    aliases={'Manga Tommy Atkins madura':['manga tommy'], 'Manga Palmer madura':['manga palmer']})

pineapples = [
    'Abacaxi Pérola maduro', 'Abacaxi Havaí', 'Abacaxi MD-2 Gold',
    'Abacaxi Jupi', 'Abacaxi BRS Imperial', 'Abacaxi Pérola verde',
]
add('Abacaxi', pineapples, [sheet('abacaxis', 3, i) for i in range(6)], unit='un.',
    packaging='solto, caixa', aliases={'Abacaxi Pérola maduro':['abacaxi pérola']})

add('Banana', ['Banana prata','Banana nanica','Banana maçã','Banana ouro','Banana terra','Banana figo'],
    packaging='cacho solto, caixa')
add('Mamão', ['Mamão formosa redondo','Mamão formosa comprido','Mamão Calimosa',
              'Mamão Havaí Sunrise','Mamão Havaí Golden'], packaging='caixa, solto')
add('Laranja', ['Laranja pera','Laranja lima','Laranja Bahia','Laranja valência',
                'Laranja seleta'], packaging='saco, caixa, solto')
add('Uva', ['Uva Niágara','Uva Itália','Uva Brasil','Uva Crimson',
            'Uva Thompson','Uva Rubi','Uva Vitória','Uva Benitaka'],
    packaging='caixa, bandeja')

# Famílias listadas no guia oficial. Estas entradas ampliam a descoberta, mas
# permanecem sem imagem e sem oferta até validação da variedade pelo Box.
generic = '''Abacate|Acelga|Acerola|Agrião|Alcachofra|Alecrim|Alho|Alho-poró|Almeirão|Ameixa|Atemoia|Batata|Batata-doce|Berinjela|Beterraba|Brócolis|Caju|Caqui|Carambola|Cebola|Cenoura|Chicória|Chuchu|Coco seco|Coco verde|Coentro|Couve|Couve-flor|Ervilha|Escarola|Espinafre|Figo|Fruta do conde|Gengibre|Goiaba|Hortelã|Inhame|Jabuticaba|Jaca|Jiló|Kiwi|Lichia|Limão|Maçã|Mandioca|Mandioquinha|Manjericão|Maracujá|Maxixe|Melancia|Melão|Mexerica|Milho verde|Morango|Mostarda|Nabo|Nectarina|Nêspera|Orégano|Pepino|Pera|Pêssego|Pimenta|Pimentão|Pinhão|Pitaya|Quiabo|Rabanete|Repolho|Rúcula|Salsa|Salsão|Tangerina|Tomilho|Vagem|Alface|Abóbora|Abobrinha'''.split('|')
for name in generic:
    items.append({'id': f'familia-{len(items)+1:03d}', 'family': name,
                  'name': name, 'unit': 'a confirmar', 'packagingOptions': ['a confirmar pelo Box'],
                  'source': 'https://ceagesp.gov.br/hortiescolha/guia-de-variedades/',
                  'aliases': [], 'image': None, 'imageKind': 'pendente',
                  'offerStatus': 'sob_consulta', 'sellerOffers': [], 'lotPhotos': []})

assert len({item['id'] for item in items}) == len(items)
assert all(item['source'] and item['imageKind'] in ('ilustrativa-gerada', 'pendente') for item in items)
output = {'schemaVersion': 1, 'kind': 'catalogo_referencia_nao_comercial',
          'description': 'Variedade, maturação, apresentação e lote são campos distintos. Sem preço ou estoque fictício.',
          'sources': SOURCE, 'items': items}
(ROOT / 'dist/catalogo-ceasa.json').write_text(json.dumps(output, ensure_ascii=False, indent=2) + '\n')
print(f"{len(items)} referências, {sum(bool(x['image']) for x in items)} com ilustração")
