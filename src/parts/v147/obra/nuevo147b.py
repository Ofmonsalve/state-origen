import re,sys
p='/home/claude/state-origen/src/parts/v147/vivo147.js'
s=open(p,encoding='utf-8').read()
lines=s.split('\n')
def span(name):
    st=[i for i,l in enumerate(lines) if l.startswith('function '+name+'(')]
    assert len(st)==1,(name,st); a=st[0]; b=a+1
    while b<len(lines) and not re.match(r'^(function |const |/\* |\(function)',lines[b]): b+=1
    return a,b
def swap(name,code):
    global lines
    a,b=span(name); lines=lines[:a]+code.strip('\n').split('\n')+lines[b:]
def after(name,code):
    global lines
    a,b=span(name); lines=lines[:b]+code.strip('\n').split('\n')+lines[b:]
import importlib.util
def rep_line(old, new):
    global lines
    idx = [i for i, l in enumerate(lines) if l.startswith(old)]
    assert len(idx) == 1, (old, idx); lines[idx[0]] = new
for n in ['cambios6']: exec(open('/home/claude/w146/'+n+'.py',encoding='utf-8').read())
s='\n'.join(lines)
open(p,'w',encoding='utf-8').write(s)
print('ok')
