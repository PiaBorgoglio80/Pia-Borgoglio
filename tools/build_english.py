"""Regenerate the English portfolio from the canonical Spanish page.
Run from the repository root: python tools/build_english.py
Update translations.json for new or changed phrases; missing text fails the build.
"""
import json
from pathlib import Path
from lxml import html

root_dir = Path(__file__).resolve().parent.parent
source = root_dir / 'dist/index.html'
destination = root_dir / 'dist/en/index.html'
translations = json.loads((root_dir / 'tools/translations.json').read_text(encoding='utf-8'))
root = html.parse(str(source)).getroot()

def translate(value):
    raw = str(value)
    text = raw.strip()
    if not text:
        return raw
    if text not in translations['texts']:
        raise ValueError(f'Missing English translation for: {text}')
    return raw[:len(raw)-len(raw.lstrip())] + translations['texts'][text] + raw[len(raw.rstrip()):]

for text in root.xpath('//text()[not(ancestor::script or ancestor::style)]'):
    parent = text.getparent()
    if text.is_text:
        parent.text = translate(text)
    elif text.is_tail:
        parent.tail = translate(text)
for calendar in root.xpath('//div[@class="cal-grid"]'):
    for element, day in zip(calendar.xpath('./span'), ['M','T','W','T','F']):
        element.text = day
for element in root.iter():
    for key, value in list(element.attrib.items()):
        if key in ('aria-label', 'alt', 'placeholder', 'content'):
            if key in ('aria-label', 'alt', 'placeholder') and value not in translations['attributes']:
                raise ValueError(f'Missing English accessible label: {value}')
            element.set(key, translations['attributes'].get(value, value))
root.set('lang', 'en')
head = root.find('head')
head.xpath('link[@rel="canonical"]')[0].set('href','https://pia-borgoglio.netlify.app/en/')
head.xpath('meta[@property="og:url"]')[0].set('content','https://pia-borgoglio.netlify.app/en/')
for anchor in root.xpath('//div[@class="language-switch"]/a'):
    if anchor.get('hreflang') == 'en':
        anchor.set('aria-current','page')
    else:
        anchor.attrib.pop('aria-current', None)
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text('<!doctype html>\n' + html.tostring(root, encoding='unicode', method='html', pretty_print=False) + '\n', encoding='utf-8')
print(f'Generated {destination.relative_to(root_dir)}')
