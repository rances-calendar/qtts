"""Import the reviewed workbook as draft catalog entries. Run with --apply to write."""

import argparse
import json
import re
from collections import Counter
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parents[1]
WORKBOOK = ROOT / 'outputs/qtts-preguntas/preguntas-sugeridas-con-niveles-y-modos.xlsx'
CATALOG = ROOT / 'content/questions.json'
BACKUP = ROOT / 'content/questions.before-bulk-import.json'
MODES = {
    'Completar palabra': 'word',
    'Completar frase': 'phrase',
    'Escribir respuesta': 'write',
    'Selección múltiple': 'choice',
}
CHOICE = re.compile(r'^(.*?)\s+A\)\s+(.*?)\s+·\s+B\)\s+(.*?)\s+·\s+C\)\s+(.*?)\s+·\s+D\)\s+(.*)$')


def import_rows():
    sheet = load_workbook(WORKBOOK, read_only=True, data_only=True).active
    entries = []
    for row_number, row in enumerate(list(sheet.values)[1:], start=2):
        base, meaning, level, _, _, _, _, mode_label, example, correct, *_ = row
        if not all((base, meaning, level, mode_label, example, correct)):
            raise ValueError(f'Fila {row_number}: faltan datos')
        mode = MODES[mode_label]
        prompt = str(example).strip()
        variant = {'prompt': prompt, 'answer': str(correct).strip()}
        if mode == 'choice':
            match = CHOICE.fullmatch(prompt)
            if not match:
                raise ValueError(f'Fila {row_number}: opciones inválidas')
            variant['prompt'] = match.group(1).strip()
            variant['options'] = list(match.groups()[1:])
            if variant['answer'] not in variant['options']:
                raise ValueError(f'Fila {row_number}: respuesta ausente en opciones')
            variant['hint'] = 'Leé las cuatro opciones y elegí la que mejor corresponda.'
        elif mode == 'word':
            if '_' not in prompt or variant['answer'].casefold() != str(base).strip().casefold():
                raise ValueError(f'Fila {row_number}: palabra para completar inválida')
            variant['hint'] = 'Completá las letras que faltan en la palabra.'
        elif mode == 'phrase':
            if '_' not in prompt:
                raise ValueError(f'Fila {row_number}: frase para completar inválida')
            variant['hint'] = 'Contá las rayitas para saber cuántas letras faltan.'
        else:
            variant['hint'] = 'Pensá en el significado de la expresión.'
        entries.append({
            'id': f'xl-{row_number:03d}',
            'status': 'draft',
            'difficulty': int(level),
            'mode': mode,
            'variants': [variant],
        })
    bases = Counter(str(row[0]).strip().casefold() for row in list(sheet.values)[1:])
    for entry, row in zip(entries, list(sheet.values)[1:]):
        base = str(row[0]).strip().casefold()
        if bases[base] > 1:
            entry['baseId'] = base
    return entries


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    imported = import_rows()
    current = json.loads(CATALOG.read_text(encoding='utf-8'))
    existing = {entry['id'] for entry in current}
    if any(entry['id'] in existing for entry in imported):
        raise ValueError('Ya hay fichas importadas; se detuvo para evitar duplicados')
    if args.apply:
        if BACKUP.exists():
            raise FileExistsError(f'Ya existe la copia: {BACKUP}')
        BACKUP.write_text(json.dumps(current, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        CATALOG.write_text(json.dumps(current + imported, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    counts = Counter(entry['difficulty'] for entry in imported)
    print(f'{"Importadas" if args.apply else "Preparadas"}: {len(imported)} fichas en borrador')
    print('Niveles: ' + ', '.join(f'{level}: {counts[level]}' for level in range(1, 6)))


if __name__ == '__main__':
    main()
