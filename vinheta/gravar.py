"""Grava a vinheta (index.html) em MP4, quadro a quadro, usando o Chrome sem janela.

Uso:  python vinheta/gravar.py            (gera vinheta/video-sem-som.mp4, depois rode som.py)
      python vinheta/gravar.py fundo.html "caixas=3" fundo-loop-3-caixas.mp4   (fundo em loop)
Precisa: Chrome, ffmpeg e o pacote websocket-client (pip install websocket-client).
"""
import base64, json, os, subprocess, sys, tempfile, time, urllib.request
import websocket  # pip install websocket-client

AQUI = os.path.dirname(os.path.abspath(__file__))
FPS = int(os.environ.get('FPS', 30))
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
PORTA = 9333
arq, extra, saida = (sys.argv[1:4] + [None] * 3)[:3]
pagina = 'file:///' + os.path.join(AQUI, arq or 'index.html').replace('\\', '/') + '?gravar' + ('&' + extra if extra else '')
saida_video = os.path.join(AQUI, saida or 'video-sem-som.mp4')

perfil = tempfile.mkdtemp()
chrome = subprocess.Popen([CHROME, '--headless=new', f'--remote-debugging-port={PORTA}', f'--user-data-dir={perfil}',
                           '--window-size=1920,1080', '--force-device-scale-factor=1', '--hide-scrollbars',
                           '--allow-file-access-from-files', '--disable-gpu-vsync', 'about:blank'])
try:
    for _ in range(200):
        try:
            alvos = json.load(urllib.request.urlopen(f'http://127.0.0.1:{PORTA}/json'))
            break
        except Exception:
            time.sleep(.2)
    alvo = next(a for a in alvos if a['type'] == 'page')
    ws = websocket.create_connection(alvo['webSocketDebuggerUrl'], max_size=None)
    n = [0]

    def cmd(metodo, **params):
        n[0] += 1
        ws.send(json.dumps({'id': n[0], 'method': metodo, 'params': params}))
        while True:
            r = json.loads(ws.recv())
            if r.get('id') == n[0]:
                if 'error' in r:
                    raise RuntimeError(r['error'])
                return r.get('result', {})

    cmd('Page.enable')
    cmd('Emulation.setDeviceMetricsOverride', width=1920, height=1080, deviceScaleFactor=1, mobile=False)
    cmd('Page.navigate', url=pagina)
    time.sleep(2.5)
    cmd('Runtime.evaluate', expression='document.fonts.ready', awaitPromise=True)
    dur = cmd('Runtime.evaluate', expression='DUR')['result']['value']
    total = int(dur * FPS)

    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                           saida_video], stdin=subprocess.PIPE)
    for i in range(total):
        cmd('Runtime.evaluate', expression=f'render({i / FPS})')
        img = cmd('Page.captureScreenshot', format='png')['data']
        ff.stdin.write(base64.b64decode(img))
        if i % FPS == 0:
            print(f'{i // FPS}s / {dur}s', flush=True)
    ff.stdin.close(); ff.wait()
    ws.close()
finally:
    chrome.kill()
print('ok:', saida_video)
