"""Exercise both Windows x64 shortcuts using an isolated local profile."""
from contextlib import contextmanager
import hashlib
import hmac
from http.cookiejar import CookieJar
import json
import os
from pathlib import Path
import secrets
import subprocess
from tempfile import TemporaryDirectory
from urllib.request import build_opener, HTTPCookieProcessor, Request


def verify_connected(package):
    origin = 'http://localhost:43101'
    jar = CookieJar()
    client = build_opener(HTTPCookieProcessor(jar))

    def api(path, method='GET', data=None, extra=None):
        headers = {'Origin': origin, **(extra or {})}
        headers.update({'X-CSRF-Token': c.value for c in jar if c.name == 'cm_csrf'})
        if data is not None:
            headers['Content-Type'] = 'application/json'
        req = Request(origin + path, json.dumps(data).encode() if data is not None else None,
                      headers=headers, method=method)
        with client.open(req, timeout=10) as response:
            return json.load(response)

    def command(shortcut):
        return f'"{os.environ["COMSPEC"]}" /d /s /c ""{package / shortcut}""'

    with TemporaryDirectory(prefix='carsmotion-connected-') as profile:
        env = os.environ | {'LOCALAPPDATA': profile, 'CARSMOTION_NO_BROWSER': '1'}
        env['PATH'] = os.path.dirname(env['COMSPEC']) + ';' + os.environ['SystemRoot']

        @contextmanager
        def running(shortcut):
            with subprocess.Popen(command(shortcut), env=env, stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, stderr=subprocess.STDOUT) as proc:
                try:
                    # Wait for our own process to announce readiness.
                    from queue import Queue, Empty
                    from threading import Thread
                    lines = Queue()
                    def collect():
                        for line in proc.stdout:
                            lines.put(line)
                        lines.put(None)
                    Thread(target=collect, daemon=True).start()
                    output = []
                    while True:
                        try:
                            line = lines.get(timeout=90)
                        except Empty:
                            raise RuntimeError(output)
                        if line is None:
                            raise RuntimeError(output)
                        output.append(line)
                        if (origin + '/').encode() in line:
                            break
                    yield
                finally:
                    if proc.poll() is None:
                        proc.stdin.write(b'\r\n')
                        proc.stdin.flush()
                        proc.stdin.close()
                        proc.wait(timeout=30)

        web = 'Abrir CarsMotion.cmd'
        panel = 'Abrir Panel de Administracion.cmd'
        with running(web):
            key = json.loads((Path(profile)/'CarsMotion-Demo/conexion.json').read_text())['app']
            token = hmac.new(key.encode(), b'carsmotion-portable-setup', hashlib.sha256).hexdigest()
            assert api('/api/portable/status', extra={'x-carsmotion-setup': token})['needsSetup']
            subprocess.run(command(panel), env=env, stdin=subprocess.DEVNULL, check=True, timeout=20)
            login = {'email': 'demo@example.test', 'password': secrets.token_urlsafe(24)}
            api('/api/portable/setup','POST',dict(login, name='Demo', token=token))
            api('/api/auth/login','POST',login)
            public = api('/api/public/vehicles')['items']
            admin = api('/api/admin/vehicles')['items']
            assert len(admin) == 11 and {v['id'] for v in admin} == {v['id'] for v in public}
            ads = api('/api/public/vehicles?view=catalog&facets=true')['showcase']
            edition = api('/api/admin/showcase')
            assert [s['id'] for s in ads] == ['porsche-911', 'mercedes-a200-progressive', 'ford-mustang']
            assert [a['vehicleId'] for a in edition['applied']['images']] == [s['id'] for s in ads]
            for ad, asset in zip(ads, ['showcase/911', 'showcase/a200', 'showcase/mustang']):
                for field, width in [('src', 1600), ('small', 800)]:
                    path = ad['photo'][field]
                    assert path.startswith('/media/showcase/')
                    with client.open(origin + path) as photo:
                        assert photo.read() == (package / f'dist/media/{asset}-{width}.webp').read_bytes()
            with client.open(origin + '/') as page:
                assert b'name="carsmotion-inventory" content="connected"' in page.read()
            sheets = {file.stem: json.loads(file.read_text(encoding='utf-8'))
                      for file in (package / 'shared/configurators').glob('*.json')}
            assert len(sheets) >= 10
            assert {v['id'] for v in public if v['configuratorUrl']} == set(sheets)
            for v in public:
                if (definition := sheets.get(v['id'])) is not None:
                    published = api('/api/public/vehicles/' + v['id'] + '/configurator')
                    assert published['definition']['market'] == definition['market']
                    assert published['definition']['stages'] == []
                    standard = [option['id'] for stage in published['definition']['stages']
                                for option in stage['options'] if option['standard']]
                    result = api('/api/public/vehicles/' + v['id'] + '/configurator/quote', 'POST',
                                 {'revision': published['revision'], 'selected': standard})
                    assert result['estimated'] and result['total'] == definition['basePrice']
                if v['id'] == 'mercedes-a200-progressive':
                    assert v['condition'] == 'new' and v['configuratorUrl']
                    config = api('/api/public/vehicles/' + v['id'] + '/configurator')
                    assert config['definition']['estimated'] and not v['images']
                    continue
                with client.open(origin + v['images'][0]['src']) as photo:
                    if v['id'] == 'porsche-911':
                        assert photo.read() == (package / 'dist/media/catalog/studio/porsche-911-gt3-touring-frontal-1600.webp').read_bytes()
                    else:
                        assert photo.read(4) == b'RIFF'
            unit = admin[0]
            api('/api/admin/vehicles/' + unit['id'], 'DELETE', {'revision':unit['revision']})
            assert len(api('/api/public/vehicles')['items']) == 10
            form = {'identity': {'brand':'BMW','model':'Unidad de prueba','version':None},
                    'condition':'new','price':18000,'currency':'USD'}
            added = api('/api/admin/vehicles','POST',form)['id']
            endpoint = '/api/admin/vehicles/' + added
            assert added not in {v['id'] for v in api('/api/public/vehicles')['items']}
            image = (package/'dist/media/catalog/studio/bmw-x2-800.webp').read_bytes()
            body = (b'--test-photo\r\nContent-Disposition: form-data; name="file"; filename="auto.webp"\r\n'
                    b'Content-Type: image/webp\r\n\r\n' + image + b'\r\n--test-photo--\r\n')
            upload = Request(origin + endpoint + '/photos?revision=1&alt=BMW', body, headers={
                'Origin':origin, 'Content-Type':'multipart/form-data; boundary=test-photo',
                'X-CSRF-Token':next(c.value for c in jar if c.name == 'cm_csrf')})
            with client.open(upload) as photo:
                assert json.load(photo)['id']
            api(endpoint,'PUT',dict(form,revision=2,publication='published'))
            api(endpoint,'PUT',dict(form,revision=3,price=17500))
        with running(panel):
            subprocess.run(command(web), env=env, stdin=subprocess.DEVNULL, timeout=20, check=True)
            remaining = api('/api/public/vehicles')['items']
            assert len(remaining) == 11 and all(v['id'] != unit['id'] for v in remaining)
            assert next(v for v in remaining if v['id'] == added)['price'] == 17500
            assert api('/api/public/vehicles?view=catalog&facets=true')['showcase'] == [
                s for s in ads if s['id'] != unit['id']]


if __name__ == '__main__':
    import sys
    verify_connected(Path(sys.argv[1]).resolve())
