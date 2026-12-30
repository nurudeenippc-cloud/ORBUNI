#!/usr/bin/env python3
"""Makes cf-overrides/calm.css: the still version of the new look (owner, 30 Dec 2026: "I hate the animation … make it look like X").
Every entrance, pop, bounce and shake is replaced by its last picture, so things are simply there. Only things that say "working" (endless loops) and the two
movements X itself has (a page sliding in, a sheet coming up: those are transitions) stay. Run again after adding a keyframe: python3 tests/tools-calm.py [folder with orb-x*.css]"""
import re,glob,sys,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','cf-overrides')
files=sorted(glob.glob(R+'/*.css')+glob.glob(R+'/app/*.css'))
if len(sys.argv)<2: sys.exit('Give the folder with the orb-x*.css of the live app, or six movements come back (30 Dec)')
if len(sys.argv)>1: files+=sorted(glob.glob(sys.argv[1]+'/orb-x*.css'))
STILL={'npInL','npInR','aixFloat','lpFloat','ocFloat','ocFly','ocNudge'}  # loops or renamed ones that only decorate
KEEP={'ofxPre'}  # the logo while the app opens
frames={};loops=set()
def block(s,i):
    d=0
    for j in range(i,len(s)):
        if s[j]=='{': d+=1
        elif s[j]=='}':
            d-=1
            if not d: return j
    return len(s)-1
for f in files:
    if f.endswith('calm.css'): continue
    s=re.sub(r'/\*.*?\*/','',open(f).read(),flags=re.S)
    for m in re.finditer(r'@(?:-webkit-)?keyframes\s+([\w-]+)\s*\{',s):
        e=block(s,m.end()-1);body=s[m.end():e];last=''
        for k in re.finditer(r'([^{}]+)\{([^{}]*)\}',body):
            if re.search(r'(^|,)\s*(to|100%)\s*(,|$)',k[1].strip()): last=k[2].strip().rstrip(';')
        frames[m[1]]=last
    for m in re.finditer(r'animation(?:-name)?\s*:\s*([^;}]*)',s):
        for part in re.split(r',(?![^(]*\))',m[1]):
            if 'infinite' in part: loops.update(re.findall(r'[\w-]+',part))
    for m in re.finditer(r'\{[^{}]*animation-name\s*:\s*([\w-]+)[^{}]*\}',s):
        if 'animation-iteration-count' not in m[0] and 'none' not in m[1]: loops.add(m[1])  # a renamed loop: keep, to be safe
js=''.join(open(f).read() for f in glob.glob(R+'/*.js'))
for m in re.finditer(r'animation:([\w-]+)[^;"\'}]*infinite',js): loops.add(m[1])
out=['/* made by tests/tools-calm.py, do not edit by hand. Only in the new look (look.js adds it last). */']
n=0
for k,v in sorted(frames.items()):
    if (k in loops and k not in STILL) or k in KEEP: continue
    n+=1;out.append('@keyframes %s{%s}'%(k,'from,to{'+v+'}' if v else ''))
out.append(open(os.path.join(R,'calm-rules.css')).read().strip())
open(R+'/calm.css','w').write('\n'.join(out)+'\n');print(n,'stilled,',len([k for k in frames if k in loops]),'loops kept:',' '.join(sorted(k for k in frames if k in loops)))
