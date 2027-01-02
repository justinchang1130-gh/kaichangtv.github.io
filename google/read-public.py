"""Read visible schedule sections and choices only. Never persist the full form."""
import json, re, sys
from html.parser import HTMLParser

class Schedule(HTMLParser):
    def __init__(self):
        super().__init__()
        self.depth=0
        self.header=False
        self.partial=False
        self.description=[]
        self.intro_depth=0
        self.lines=[]
        self.chunks=[]
        self.choices=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='div':
            if attrs.get('aria-level')=='1' and attrs.get('role')=='heading':
                self.header=True
            if self.intro_depth: self.intro_depth+=1
            elif self.header and 'cBGGJ' in attrs.get('class','').split():
                self.intro_depth=1
            if self.depth: self.depth+=1
            elif 'data-item-id' in attrs:
                self.depth=1
                self.lines=[]
        if self.intro_depth and tag in ['div','br','p']: self.description.append('\n')
        if self.depth and tag in ['div','br','p']: self.lines.append('\n')
        if attrs.get('role')=='checkbox':
            name=attrs.get('data-answer-value',attrs.get('aria-label',''))
            if re.search(r'\d+/\d+',name): self.choices.append(name)
    def handle_data(self,data):
        if self.intro_depth:self.description.append(data)
        if self.depth:self.lines.append(data)
    def handle_endtag(self,tag):
        if tag=='div' and self.intro_depth: self.intro_depth-=1
        if tag=='div' and self.depth:
            self.depth-=1
            if not self.depth:
                block=''.join(self.lines)
                if re.search(r'✅\s*\d+/\d+|地點.*費用',block,re.S): self.partial=True
                if '地點' in block and '費用' in block and '✅' in block:
                    self.chunks.append(block)
page=sys.stdin.buffer.read().decode()
parser=Schedule()
parser.feed(page)
if not parser.chunks:
    if 'is no longer accepting responses' in page or '不再接受回覆' in page:
        print('null')
    elif parser.header and '<form ' in page and 'F9yp7e' in page and not parser.choices and not parser.partial:
        print(json.dumps(['', [], ''.join(parser.description).strip()]))
    else: sys.exit('No public schedule found. Check the form layout.')
else:
    print(json.dumps(['\n'.join(parser.chunks),parser.choices]))
