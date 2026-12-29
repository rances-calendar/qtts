"""Apply the hand-reviewed multiple-choice options and useful hints to the local catalog."""

import json
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / 'content/questions.json'
BACKUP = ROOT / 'content/questions.before-choice-review.json'
REVIEW = ROOT / 'scripts/choice-review.tsv'
WORKBOOK = ROOT / 'outputs/qtts-preguntas/preguntas-sugeridas-con-niveles-y-modos.xlsx'


def main():
    if BACKUP.exists():
        raise FileExistsError(BACKUP)
    data = json.loads(CATALOG.read_text(encoding='utf-8'))
    reviewed = {}
    for line in REVIEW.read_text(encoding='utf-8').splitlines():
        if not line or line.startswith('#'):
            continue
        parts = line.split('|')
        if len(parts) != 6 or parts[0] in reviewed:
            raise ValueError(f'Revisión inválida: {line}')
        reviewed[parts[0]] = parts[1:]
    choice = [q for q in data if q['status'] == 'active' and q['mode'] == 'choice']
    if set(reviewed) != {q['id'] for q in choice}:
        raise ValueError('La revisión no cubre exactamente las preguntas de selección múltiple')
    rows = {f'xl-{number:03d}': row for number, row in enumerate(list(load_workbook(WORKBOOK, read_only=True, data_only=True).active.values)[1:], start=2)}
    for question in data:
        if question['status'] != 'active':
            continue
        variant = question['variants'][0]
        if question['mode'] == 'choice':
            correct, *rest = reviewed[question['id']]
            distractors, hint = rest[:3], rest[3]
            original_index = variant['options'].index(variant['answer'])
            options = list(distractors)
            options.insert(original_index, correct)
            if len({option.casefold() for option in options}) != 4:
                raise ValueError(f'Opciones repetidas: {question["id"]}')
            variant.update(answer=correct, options=options, hint=hint)
        else:
            meaning = str(rows[question['id']][1]).strip().rstrip('.')
            if question['mode'] == 'word':
                variant['hint'] = 'Vehículo de dos ruedas impulsado por pedales.' if question['id'] == 'xl-060' else f'En este contexto significa: {meaning}.'
            elif question['mode'] == 'write':
                answer = variant['answer']
                variant['hint'] = f'Empieza con «{answer[0].upper()}» y tiene {sum(letter.isalpha() for letter in answer)} letras.'
            elif question['mode'] == 'phrase':
                answer = variant['answer']
                if answer.casefold() not in meaning.casefold():
                    variant['hint'] = f'La expresión se usa para: {meaning}.'
                else:
                    variant['hint'] = f'La palabra que falta empieza con «{answer[0].upper()}».'
    BACKUP.write_text(json.dumps(json.loads(CATALOG.read_text(encoding='utf-8')), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    CATALOG.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Revisadas {len(choice)} preguntas de selección múltiple y pistas de {len(data) - len(choice) - 4} preguntas activas más')


if __name__ == '__main__':
    main()
