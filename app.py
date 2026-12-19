"""Production entry point for the standalone site."""
from pathlib import Path
from whitenoise import WhiteNoise
from serve import feeds

missing = Path('dist/404.html').read_bytes()

def endpoint(environ, start_response):
    feed = feeds.get(environ['PATH_INFO'])
    if not feed:
        status, content, body = '404 Not Found', 'text/html', missing
    elif environ['REQUEST_METHOD'] not in ('GET', 'HEAD'):
        start_response('405 Method Not Allowed', [('Allow', 'GET, HEAD')])
        return []
    else:
        status, content, body = '200 OK', 'application/json', feed.read()
    start_response(status, [('Content-Type', content + '; charset=utf-8'),
                            ('Cache-Control', 'no-store'),
                            ('Content-Length', str(len(body)))])
    return [] if environ['REQUEST_METHOD']=='HEAD' else [body]

app = WhiteNoise(endpoint, root='dist', index_file='index.html')
