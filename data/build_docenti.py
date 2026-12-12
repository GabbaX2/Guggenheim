#!/usr/bin/env python3
"""Genera data/docenti.json da data/docenti_src.txt in formato tabellare compatibile con data/orari.json."""
import json
import os
import sys

here = os.path.dirname(os.path.abspath(__file__))
orari = json.load(open(os.path.join(here, 'orari.json'), encoding='utf-8'))

F = {
    'LUN': orari['fasce_orarie']['lunedi_giovedi'],
    'MAR': orari['fasce_orarie']['lunedi_giovedi'],
    'MER': orari['fasce_orarie']['lunedi_giovedi'],
    'GIO': orari['fasce_orarie']['lunedi_giovedi'],
    'VEN': orari['fasce_orarie']['venerdi'],
}
DAYS = {
    'LUN': 'Lunedì',
    'MAR': 'Martedì',
    'MER': 'Mercoledì',
    'GIO': 'Giovedì',
    'VEN': 'Venerdì',
}
SEDE = {'C': 'Carmini', 'P': 'Popolo', 'R': 'Rielta'}

docenti = []
cur = None

for ln in open(os.path.join(here, 'docenti_src.txt'), encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'):
        continue
    if ln.startswith('@'):
        name, _page = [x.strip() for x in ln[1:].split('|')]
        idx = len(docenti)
        cur = {
            'id': f'docenti-{idx // 10}-{idx % 10}',
            'name': name,
            'schedule': {d: [] for d in DAYS.values()},
        }
        docenti.append(cur)
        continue
    head, *rest = [x.strip() for x in ln.split('|')]
    day, slots = head.split()
    a, b = (slots.split('-') + [slots])[:2] if '-' in slots else (slots, slots)
    a, b = int(a), int(b)
    fa, fb = F[day][a - 1], F[day][b - 1]
    orario = f"{fa.split('-')[0]}-{fb.split('-')[1]}"
    if rest[0] == 'DISP':
        entry = {
            'orario': orario,
            'tipo': 'disponibilita',
            'materia': 'Disponibilità',
            'sede': SEDE[rest[1]],
            'aula': f"Disp. {rest[1]}",
        }
    else:
        entry = {
            'orario': orario,
            'tipo': 'lezione',
            'classe': rest[0],
            'aula': rest[1],
            'materia': rest[2],
        }
    cur['schedule'][DAYS[day]].append(entry)

for d in docenti:
    for day in DAYS.values():
        d['schedule'][day].sort(key=lambda e: e['orario'])

output = {
    'scuola': orari['scuola'],
    'fasce_orarie': orari['fasce_orarie'],
    'docenti_rilevati': [d['name'] for d in docenti],
    'docenti': docenti,
}

out_path = os.path.join(here, 'docenti.json')
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

total_entries = sum(
    len(entries)
    for d in docenti
    for entries in d['schedule'].values()
)
print(f"Generato {out_path}: {len(docenti)} docenti, {total_entries} blocchi settimanali.", file=sys.stderr)
