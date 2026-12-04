import re
p='js/data/sequence-hard-boards.js'
t=open(p,encoding='utf8').read()
def fix(m):
    s=m.group(1)
    if re.search(r"(?<!\)\[(\[]", s):
        return "r`"+s+"`"
    return m.group(0)
out=[]
for line in t.split('\n'):
    out.append(re.sub(r"(?<![`\w])'((?:[^'\\n]|\.)*)'", fix, line))
open(p,'w',encoding='utf8').write('\n'.join(out))
