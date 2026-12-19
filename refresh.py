"""Refresh each public list independently for GitHub Pages."""
from datetime import datetime, timezone
import json
from pathlib import Path
from urllib.parse import urlparse
from sync import anime, movies

failed = []
for loader in (anime, movies):
    name = loader.__name__
    try:
        rows = loader()
        if loader is movies and not rows:
            raise ValueError("No movies in RSS")
        for row in rows:
            poster = row.pop("poster")
            if urlparse(poster).hostname in {"cdn.myanimelist.net", "a.ltrbxd.com"} and poster.startswith("https://"):
                row["image"] = poster
        data = dict(items=rows, checked=datetime.now(timezone.utc).isoformat())
        Path("cache", name + ".json").write_text(json.dumps(data, indent=2))
        print(name, len(rows), "items")
    except Exception as error:
        print(name, type(error).__name__, "keeping previous data")
        failed.append(name)
if failed:
    raise SystemExit("Refresh failed for " + ", ".join(failed))
