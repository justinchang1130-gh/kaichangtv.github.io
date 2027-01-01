"""Refresh the Traditional Chinese web fonts after copy changes."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parent
docs=root/'docs'
chars=set(''.join((docs/p).read_text() for p in ['index.html','languages.js','site.js','registration.js']))
for weight in ['Regular','Bold']:
    font=TTFont(root/f'swei-spring-main/CJK TC/SweiSpringCJKtc-{weight}.ttf')
    subsetter=subset.Subsetter()
    subsetter.populate(text=''.join(chars))
    subsetter.subset(font)
    for record in font['name'].names:
        if record.nameID in (1,3,4,6,16):
            name='Kai Portfolio TC' if record.nameID in (1,16) else 'KaiPortfolioTC-'+weight
            record.string=name.encode(record.getEncoding())
    font.flavor='woff'
    font.save(docs/f'assets/fonts/kai-tc-{weight}.woff')
