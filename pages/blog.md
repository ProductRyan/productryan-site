---
title: "Blog"
date: 2017-02-17 03:00:42
permalink: /blog/
layout: builder
description: "Personal blog articles by Ryan O'Connell on product management, travel, technology, and life."
---

<div class="builder-page">
  <div class="builder-container">

    <!-- BLOG HERO -->
    <section class="builder-hero subpage-hero" aria-labelledby="blog-title">
      <div class="builder-hero-copy">
        <p class="builder-eyebrow">Sheet 03 &middot; Ryan O&rsquo;Connell &middot; Writing Archive</p>
        <h1 id="blog-title" class="builder-title subpage-title">Blog</h1>
        <p class="builder-lead">
          Thoughts, observations, and stories on product management, travel, technology, and life.
        </p>
        <div class="builder-hero-actions">
          <a href="{{ '/feed.xml' | relative_url }}" class="btn-secondary">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2zm1.5 11a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm0-4.5a6 6 0 0 1 6 6H7.75a4.25 4.25 0 0 0-4.25-4.25V6.5zm0-3.5A9.5 9.5 0 0 1 13 12.5h-1.75A7.75 7.75 0 0 0 3.5 4.75V3z"/></svg>
            Subscribe via RSS
          </a>
          <span class="subpage-count">{{ site.posts | size }} articles</span>
        </div>
      </div>
    </section>

    <!-- ARTICLES LIST -->
    <section class="builder-section builder-section--last" aria-labelledby="articles-heading">
      <div class="section-header">
        <div>
          <span class="section-fig-label">Fig. 01 &middot; Published Essays</span>
          <h2 id="articles-heading" class="section-title">Articles</h2>
          <p class="section-subtitle">
            Archive of posts spanning EdTech, travel tips, hardware tinkering, and personal essays.
          </p>
        </div>
      </div>

      {%- if site.posts.size > 0 -%}
      <div class="blog-list">
        {%- for post in site.posts -%}
        {%- assign date_format = site.minima.date_format | default: "%b %-d, %Y" -%}
        <a href="{{ post.url | relative_url }}" class="blog-card">
          <div class="blog-card-meta">
            <time datetime="{{ post.date | date_to_xmlschema }}" class="blog-date">{{ post.date | date: date_format }}</time>
            {%- if post.categories and post.categories.size > 0 -%}
              <span class="blog-category">{{ post.categories | first }}</span>
            {%- endif -%}
          </div>
          <h3 class="blog-card-title">{{ post.title | escape }}</h3>
          {%- assign clean_excerpt = post.excerpt | replace: "</p>", " " | replace: "</h1>", " " | replace: "</h2>", " " | replace: "</h3>", " " | replace: "</h4>", " " | replace: "</li>", " " | replace: "<br>", " " | replace: "<br />", " " | strip_html | normalize_whitespace | truncatewords: 28 -%}
          {%- if clean_excerpt != "" -%}
          <p class="blog-card-excerpt">{{ clean_excerpt }}</p>
          {%- endif -%}
          <span class="blog-card-cta">Read article &rarr;</span>
        </a>
        {%- endfor -%}
      </div>
      {%- endif -%}

      <div class="builder-cta-bar">
        <p class="builder-cta-text">
          <strong>Looking for my recent software work?</strong> Head back to the Builder Portfolio or read my bio.
        </p>
        <div class="builder-cta-links">
          <a href="{{ '/' | relative_url }}" class="btn-primary">Builder Portfolio</a>
          <a href="{{ '/about/' | relative_url }}" class="btn-secondary">About &amp; Leadership</a>
        </div>
      </div>
    </section>

  </div>
</div>
