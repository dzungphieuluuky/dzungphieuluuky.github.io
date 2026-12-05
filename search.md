---
layout: page
title: Search writing
permalink: /search/
---

<form class="search-field" data-search-page action="{{ '/search/' | relative_url }}" data-index-url="{{ '/assets/data/searchcorpus.json' | relative_url }}">
  {% include site-icon.html name="search" %}
  <label class="visually-hidden" for="search-page-query">Search posts</label>
  <input id="search-page-query" type="search" name="q" placeholder="Search titles, topics, or text" autocomplete="off">
  <button type="submit" class="button button-primary">Search</button>
</form>
<p class="search-status" data-search-page-status role="status"></p>
<div class="search-results" data-search-page-results></div>
<noscript><a href="{{ '/blog/' | relative_url }}">Browse all posts</a></noscript>
