"""Drives Safari's engine through WebKitWebDriver. Needs: apt-get install webkit2gtk-driver xvfb. See serve.js."""
import json, os, subprocess, time, base64, urllib.request, urllib.error, glob
HERE = os.path.dirname(os.path.abspath(__file__))
class Safari:
    def __init__(s, who='admin', w=440, h=900, port=4470):
        s.p = []; n = port - 4400; s.B = f'http://127.0.0.1:{port + 1000}'
        env = dict(os.environ, WHO=who, PORT=str(port))
        q = subprocess.Popen(['node', HERE + '/serve.js'], env=env, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True); s.p.append(q)
        assert 'ready' in q.stdout.readline()
        s.p.append(subprocess.Popen(['Xvfb', f':{n}', '-screen', '0', '1500x1100x24'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)); time.sleep(.7)
        e2 = {k: v for k, v in os.environ.items() if 'proxy' not in k.lower()}; e2.update(DISPLAY=f':{n}', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1', LIBGL_ALWAYS_SOFTWARE='1')
        s.p.append(subprocess.Popen(['WebKitWebDriver', f'--port={port + 1000}'], env=e2, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)); time.sleep(.7)
        b = glob.glob('/usr/lib/*/webkit2gtk-4.1/MiniBrowser')[0]
        v = s.rq('POST', '/session', {'capabilities': {'alwaysMatch': {'acceptInsecureCerts': True, 'webkitgtk:browserOptions': {'binary': b, 'args': ['--automation', '--ignore-tls-errors', f'--proxy=http://127.0.0.1:{port}', f'--geometry={w}x{h}']}}}})
        s.i = v['sessionId']; s.rq('POST', f'/session/{s.i}/window/rect', {'width': w, 'height': h})
    def rq(s, m, p, b=None):
        r = urllib.request.Request(s.B + p, method=m, data=None if b is None else json.dumps(b).encode(), headers={'content-type': 'application/json'})
        try: return json.load(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r, timeout=50))['value']
        except urllib.error.HTTPError as e: return {'ERR': e.read().decode()[:500]}
    def go(s, u): return s.rq('POST', f'/session/{s.i}/url', {'url': u})
    def js(s, c, *a): return s.rq('POST', f'/session/{s.i}/execute/sync', {'script': c, 'args': list(a)})
    def wait(s, c, t=20):
        e = time.time() + t
        while time.time() < e:
            v = s.js('return ' + c)
            if v and not (isinstance(v, dict) and 'ERR' in v): return v
            time.sleep(.15)
        return None
    def tap(s, css, text=''):
        """A real press by the browser, on the first visible match."""
        r = s.js("var t=arguments[1].toLowerCase(),L=[].slice.call(document.querySelectorAll(arguments[0])).filter(function(e){return e.getClientRects().length&&(!t||(e.textContent||'').toLowerCase().indexOf(t)>-1)});if(!L[0])return null;L[0].scrollIntoView({block:'nearest'});var b=L[0].getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]", css, text)
        if not isinstance(r, list): return False
        s.rq('POST', f'/session/{s.i}/actions', {'actions': [{'type': 'pointer', 'id': 'm', 'parameters': {'pointerType': 'mouse'}, 'actions': [{'type': 'pointerMove', 'duration': 0, 'x': int(r[0]), 'y': int(r[1])}, {'type': 'pointerDown', 'button': 0}, {'type': 'pause', 'duration': 40}, {'type': 'pointerUp', 'button': 0}]}]})
        return True
    def shot(s, p): open(p, 'wb').write(base64.b64decode(s.rq('GET', f'/session/{s.i}/screenshot')))
    def quit(s):
        try: s.rq('DELETE', f'/session/{s.i}')
        except Exception: pass
        for x in reversed(s.p): x.terminate()
    def portal(s, sec='home'):
        s.go('https://myorbuni.com/app/#x/' + sec)
        return s.wait("document.documentElement.classList.contains('ox-on')&&!!(window.OX&&OX.el)", 25)
