# VERSION: 1.00
# AUTHORS: Lamphouse
# Searches the Internet Archive's curated film collections from inside qBittorrent.
# Only shows films up to 1977 marked public domain or Creative Commons that offer a torrent.

import json
import re
from datetime import datetime, timezone
from urllib.parse import quote, unquote, urlencode

from helpers import retrieve_url
from novaprinter import prettyPrinter


class internetarchive:
    url = "https://archive.org"
    name = "Internet Archive films"
    supported_categories = {"all": "all", "movies": "movies"}

    collections = "feature_films OR silent_films OR short_films OR prelinger OR classic_cartoons"
    # Uploaders choose the licence label and some get it wrong, so stay with older films.
    newest = 1977
    page_size = 100
    max_pages = 3

    def search(self, what, cat="all"):
        # Keep plain words only, so nothing typed can change the query below.
        words = re.findall(r"\w+", unquote(what))
        if not words:
            return
        title = " AND ".join(f'"{w}"' for w in words)
        query = (
            f"title:({title}) AND mediatype:movies AND collection:({self.collections}) "
            'AND format:"Archive BitTorrent" '
            f"AND year:[1880 TO {self.newest}] "
            "AND licenseurl:(*publicdomain* OR *creativecommons*)"
        )
        for page in range(1, self.max_pages + 1):
            params = [("q", query), ("rows", self.page_size), ("page", page), ("output", "json"), ("sort[]", "downloads desc")]
            params += [("fl[]", f) for f in ("identifier", "title", "year", "item_size", "publicdate")]
            text = retrieve_url(f"{self.url}/advancedsearch.php?{urlencode(params)}", unescape_html_entities=False)
            try:
                found = json.loads(text)["response"]
            except (ValueError, KeyError):
                return
            for item in found["docs"]:
                self.show(item)
            if page * self.page_size >= found["numFound"]:
                return

    def show(self, item):
        ident = quote(item["identifier"])
        title, year = str(item.get("title", ident)), str(item.get("year", ""))
        try:
            added = int(datetime.strptime(item["publicdate"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc).timestamp())
        except (KeyError, ValueError):
            added = -1
        prettyPrinter({
            "link": f"{self.url}/download/{ident}/{ident}_archive.torrent",
            "name": title if not year or year in title else f"{title} ({year})",
            "size": int(item.get("item_size", -1)),
            "seeds": -1,  # The Archive does not report these; its own servers seed.
            "leech": -1,
            "engine_url": self.url,
            "desc_link": f"{self.url}/details/{ident}",
            "pub_date": added,
        })
