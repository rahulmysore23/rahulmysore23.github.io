"""Refresh public media at build time. Keep each source's last working snapshot on failure."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree
from datetime import date
import hashlib, json, re, subprocess

def get(url):
    return subprocess.check_output(['curl','-fsSL','--proto','=https','--max-time','8','--max-filesize','6000000',url])

def anime():
    rows=json.loads(get('https://myanimelist.net/animelist/Pre5ence/load.json?status=1'))
    return [dict(title=r['anime_title'],url='https://myanimelist.net/anime/'+str(int(r['anime_id'])),
                 watched=int(r['num_watched_episodes']),total=int(r['anime_num_episodes'] or 0),
                 poster=r['anime_image_path']) for r in sorted(rows,key=lambda x:x['updated_at'],reverse=True) if r['status']==1][:8]

def movies():
    root=ElementTree.fromstring(get('https://letterboxd.com/rahulmysore23/rss/'))
    result=[]
    for r in root.findall('channel/item'):
        def field(k):
            return r.findtext('{https://letterboxd.com}'+k)
        if not field('watchedDate') or not field('filmTitle'): continue
        img=re.search(r'<img[^>]+src="([^"]+)"',r.findtext('description') or '')
        url=r.findtext('link')
        if not url.startswith('https://letterboxd.com/rahulmysore23/'): continue
        result.append(dict(title=field('filmTitle'),url=url,watched=field('watchedDate'),
                    rating=field('memberRating'),poster=img[1] if img else ''))
    return sorted(result,key=lambda r:r['watched'],reverse=True)[:4]

def artwork(row):
    url=row.pop('poster')
    if urlparse(url).hostname not in {'cdn.myanimelist.net','a.ltrbxd.com'}: return
    dest=Path('public/shelf')/(hashlib.sha256(url.encode()).hexdigest()[:16]+'.jpg')
    if not dest.exists():
        for src in dict.fromkeys([re.sub(r'/r/192x272/(.*)\?.*',r'/\1',url),url]):
            try:
                body=get(src)
                if body.startswith((b'\xff\xd8',b'\x89PNG',b'RIFF')):
                    dest.write_bytes(body)
                    break
            except subprocess.CalledProcessError: pass
    if dest.exists(): row['image']='/shelf/'+dest.name

def sync(source):
    path=Path(source.__name__+'.json')
    try:
        rows=source()
        if not rows and source==movies: raise ValueError('RSS unavailable')
        with ThreadPoolExecutor(4) as pool: list(pool.map(artwork,rows))
        if path.exists() and any('image' not in r for r in rows):
            for r in rows:
                for old in json.loads(path.read_text())['items']:
                    if old['url']==r['url'] and 'image' in old: r.setdefault('image',old['image'])
        path.write_text(json.dumps(dict(updated=date.today().isoformat(),items=rows),indent=2))
    except Exception as e:
        print('Using cached',source.__name__,e)
if __name__=="__main__":
    with ThreadPoolExecutor(2) as pool: list(pool.map(sync,[anime,movies]))

def github_stats():
    repos=json.loads(get('https://api.github.com/users/rahulmysore23/repos?per_page=100'))
    refs={p['links']['GitHub'].split('/')[4].lower() for p in json.loads(Path('projects.json').read_text()) if 'GitHub' in p['links']}
    data={r['name'].lower():dict(stars=r['stargazers_count'],forks=r['forks_count'],pushed=r['pushed_at'][:10])
          for r in repos if r['name'].lower() in refs}
    if data:
        Path('repos.json').write_text(json.dumps({'checked':date.today().isoformat(),'data':data},indent=2))

if __name__=='__main__':
    try: github_stats()
    except Exception as err: print('GitHub unavailable. Retaining cached stats.',err)
