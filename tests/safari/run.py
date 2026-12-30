"""Every pop-up that opens a page, in Safari's engine: the page must stay open. python3 tests/safari/run.py [admin|partner|student]"""
import sys, time, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wk import Safari
who = sys.argv[1] if len(sys.argv) > 1 else 'admin'; out = os.environ.get('OUT', ''); bad = 0
s = Safari(who, port=4470 + ['admin', 'partner', 'student', 'staff'].index(who))
def ok(n, v):
    global bad
    print(('ok   ' if v else 'FAIL ') + n); bad += 0 if v else 1
def pic(n):
    if out: s.shot(f'{out}/{who}-{n}.png')
try:
    ok('portal opens', s.portal('home')); time.sleep(1)
    if who in ('admin', 'staff'):
        s.js("OX.go('spaces')"); s.wait("document.querySelector('.cx-new')", 6); time.sleep(.5); pic('space')
        ok('white button', s.tap('.cx-new')); s.wait("document.querySelector('#oxm-nl a')", 5); time.sleep(.5); pic('people')
        ok('person tapped', s.tap('#oxm-nl a', 'godfrey')); time.sleep(1.6); pic('chat')
        ok('chat stays open  ' + str(s.js('return location.hash')), s.js("return /spaces\\/./.test(location.hash)&&!!document.querySelector('#oxm .oxm-f')"))
        s.tap('.oxm-back'); time.sleep(1); ok('back shows the list', s.js("return location.hash==='#x/spaces'"))
        if s.js("return !!document.querySelector('.cx-sug:not([hidden]) [data-p] button')"):
            s.tap('.cx-sug [data-p] button'); time.sleep(1.5); ok('Chat button on a suggested person', s.js("return /spaces\\/./.test(location.hash)"))
        else: print('--   no suggested people on this screen')
    # the generic rule: any page opened right after a pop-up closes
    for sec in {'admin': ['leads', 'finance'], 'staff': ['leads'], 'partner': ['students', 'spaces'], 'student': ['journey', 'space']}[who]:
        s.js("OX.go('home')"); time.sleep(.7); s.js("OX.sheet('<p>x</p>',{title:'t'})"); time.sleep(.6); s.js("OX.closeSheet();OX.go(arguments[0])", sec); time.sleep(.9)
        ok('pop-up -> ' + sec, s.js('return location.hash').startswith('#x/' + sec))
    e = s.js('return window.__err'); print('errors', e)
finally: s.quit()
print('FAILED %d' % bad if bad else 'all good'); sys.exit(1 if bad else 0)
