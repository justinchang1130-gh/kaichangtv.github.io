"""Build a small initial face and lazy CJK extensions from the local licensed fonts."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parent
docs=root/'docs'
out=docs/'assets/fonts'
chars=set(''.join((docs/p).read_text() for p in ['index.html','languages.js','site.js','registration.js','class-feed.json']))
chars.update('任何使便僅光加區南及可同問喔基大學安實將就山巷市幫張復意愷我戶提擇材殊求為片用留碼社空素給維群興若行街視路轉述進都醒銀間需項題驗')
css=[]
for weight,n in [('Regular',400),('Bold',700)]:
    src=root/f'swei-spring-main/CJK TC/SweiSpringCJKtc-{weight}.ttf'
    codes=set(TTFont(src).getBestCmap())
    core=codes & set(map(ord,chars))
    groups={}
    for cp in sorted(codes-core):
        if 0x2e80<=cp<=0x9fff or 0xf900<=cp<=0xfaff or 0xff00<=cp<=0xffef or 0x20000<=cp<=0x323af:
            groups.setdefault(cp//2048,set()).add(cp)
    for key,points in [(None,core),*groups.items()]:
        font=TTFont(src,recalcTimestamp=False)
        sub=subset.Subsetter()
        sub.populate(unicodes=points)
        sub.subset(font)
        for record in font['name'].names:
            if record.nameID in (1,3,4,6,16):
                name='Kai Portfolio TC' if record.nameID in (1,16) else 'KaiPortfolioTC-'+weight
                record.string=name.encode(record.getEncoding())
        font.flavor='woff'
        suffix='' if key is None else f'-{key:x}'
        path=out/f'kai-tc-{weight}{suffix}.woff'
        font.save(path)
        assert points<=set(TTFont(path).getBestCmap())
        if key is not None:
            css.append(f'@font-face{{font-family:"Kai TC Extra";src:url("{path.name}") format("woff");font-weight:{n};font-display:swap;unicode-range:U+{key*2048:X}-{key*2048+2047:X}}}')
    print(weight,len(core),sum(map(len,groups.values())),flush=True)
(out/'extended.css').write_text('\n'.join(css)+'\n')
