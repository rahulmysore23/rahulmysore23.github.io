"""Serve static output plus a request-driven, shared public feed cache."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, urlparse
from threading import Lock
from datetime import datetime, timezone
import json, time, argparse, hashlib
from pathlib import Path
from sync import anime, movies

class Feed:
    def __init__(self, loader):
        self.loader=loader
        self.lock=Lock()
        self.expiry=0
        self.snapshot=json.loads(Path(loader.__name__+'.json').read_text())
    def read(self):
        with self.lock:
            if time.monotonic() >= self.expiry:
                try:
                    rows=self.loader()
                    if not rows and self.loader==movies: raise ValueError('Empty RSS')
                    for row in rows:
                        src=row.pop('poster')
                        if urlparse(src).hostname not in {'cdn.myanimelist.net','a.ltrbxd.com'}: continue
                        path='/shelf/'+hashlib.sha256(src.encode()).hexdigest()[:16]+'.jpg'
                        row['image']=path if Path('dist'+path).is_file() else src
                    self.snapshot=dict(items=rows,checked=datetime.now(timezone.utc).isoformat())
                except Exception as e:
                    self.snapshot['stale']=True
                    print(self.loader.__name__,e,flush=True)
                self.expiry=time.monotonic()+45
            return json.dumps(self.snapshot).encode()

feeds={'/api/anime':Feed(anime),'/api/movies':Feed(movies)}
class Handler(SimpleHTTPRequestHandler):
    def list_directory(self,path):
        self.send_error(404)
    def send_error(self,code,message=None,explain=None):
        if code==404:
            prefix='studio/' if self.path.startswith('/studio/') and Path(self.directory,'studio').exists() else ''
            page=Path(self.directory,prefix+'404.html')
            if page.is_file():
                data=page.read_bytes()
                self.send_response(404)
                self.send_header('Content-Type','text/html; charset=utf-8')
                self.send_header('Content-Length',str(len(data)))
                self.end_headers()
                if self.command!='HEAD': self.wfile.write(data)
                return
        super().send_error(code,message,explain)
    def do_GET(self):
        path=urlsplit(self.path).path
        if path.startswith('/studio/api/'): path=path[7:]
        if path not in feeds: return super().do_GET()
        data=feeds[path].read()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--directory',default='dist')
    parser.add_argument('--port',type=int,default=3000)
    parser.add_argument('--bind',default='127.0.0.1')
    args=parser.parse_args()
    ThreadingHTTPServer((args.bind,args.port),lambda *a: Handler(*a,directory=args.directory)).serve_forever()
