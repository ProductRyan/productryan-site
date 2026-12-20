---
title: "About"
date: 2017-02-17 03:00:44
permalink: /about/
layout: builder
description: "About Ryan O'Connell — EdTech product leader, hands-on AI builder, speaker, and proud Hoosier based in Reading, MA."
---

{%- assign gh_meta = site.data.github_contributions.meta -%}

<div class="builder-page">
  <div class="builder-container">

    <!-- ABOUT HERO -->
    <section class="builder-hero subpage-hero" aria-labelledby="about-title">
      <p class="builder-eyebrow">Sheet 02 &middot; Ryan O&rsquo;Connell &middot; About &amp; Bio</p>
      <h1 id="about-title" class="builder-title subpage-title about-headline">Product leader, builder, and proud Hoosier.</h1>
      <div class="about-hero-grid">
        <div class="about-bio-copy">
          <p class="builder-lead">
            Ryan is a proud <a class="inline-accent-link" href="http://en.wikipedia.org/wiki/Hoosier" target="_blank" rel="noopener">Hoosier</a> living in Reading, MA who improves the lives of students, educators, and families through EdTech during the day and tries his darnedest to be a superhero to his family all the time.
          </p>
          <div class="builder-hero-actions">
            <a href="{{ '/' | relative_url }}" class="btn-primary">View Builder Portfolio</a>
            <a href="https://www.linkedin.com/in/productryan/" class="btn-secondary" target="_blank" rel="noopener">Connect on LinkedIn</a>
            <a href="{{ gh_meta.profileUrl }}" class="btn-ghost" target="_blank" rel="noopener">GitHub @{{ gh_meta.username }} &rarr;</a>
          </div>
        </div>
        <div class="about-portrait">
          <img src="{{ '/assets/images/ryan-headshot.jpg' | relative_url }}" alt="Illustrated portrait of Ryan O'Connell" width="1024" height="1024">
        </div>
      </div>
    </section>

    <!-- PRODUCT LEADERSHIP AT SCALE (MOVED FROM HOME) -->
    <section id="impact" class="builder-section" aria-labelledby="impact-heading">
      <div class="section-header">
        <div>
          <span class="section-fig-label">Fig. 01 &middot; Track Record</span>
          <h2 id="impact-heading" class="section-title">Product Leadership at Scale</h2>
          <p class="section-subtitle">
            Hands-on building grounded in a decade and a half of leading mission-critical EdTech platforms, teams, and P&amp;Ls.
          </p>
        </div>
      </div>

      <div class="impact-grid">
        {%- for item in site.data.career_impact -%}
        <a href="{{ item.url }}" class="impact-card" target="_blank" rel="noopener">
          <span class="impact-metric">{{ item.metric }}</span>
          <h3 class="impact-org">{{ item.org }}</h3>
          <p class="impact-role">{{ item.role }}</p>
          <p class="impact-summary">{{ item.summary }}</p>
        </a>
        {%- endfor -%}
      </div>
    </section>

    <!-- BACKGROUND & COMMUNITY -->
    <section class="builder-section builder-section--last" aria-labelledby="background-heading">
      <div class="section-header">
        <div>
          <span class="section-fig-label">Fig. 02 &middot; Outside the Roadmap</span>
          <h2 id="background-heading" class="section-title">Background &amp; Community</h2>
          <p class="section-subtitle">
            A few highlights from outside the roadmap &mdash; education, public speaking, and civic roots.
          </p>
        </div>
      </div>

      <div class="approach-grid">
        <div class="approach-item">
          <span class="approach-num">Education</span>
          <h3 class="approach-title">Florida State &amp; Indiana University</h3>
          <p class="approach-text">
            M.S. in Higher Education &amp; Student Affairs from Florida State University, and B.A. in Media Production from Indiana University.
          </p>
        </div>
        <div class="approach-item">
          <span class="approach-num">Speaking</span>
          <h3 class="approach-title">100+ Public Talks</h3>
          <p class="approach-text">
            Trusted conference speaker on product strategy, EdTech operations, and building durable teams &mdash; including the HBS Tech Conference.
          </p>
        </div>
        <div class="approach-item">
          <span class="approach-num">Civic</span>
          <h3 class="approach-title">Reading, MA &amp; Philanthropy</h3>
          <p class="approach-text">
            Active local election poll worker in Reading, MA and philanthropic leader with the 1914 Scholarship Fund.
          </p>
        </div>
      </div>

      <div class="builder-cta-bar">
        <p class="builder-cta-text">
          <strong>Want to see what I&rsquo;m shipping?</strong> Explore my latest AI-assisted builds and GitHub activity.
        </p>
        <div class="builder-cta-links">
          <a href="{{ '/' | relative_url }}" class="btn-primary">Builder Portfolio</a>
          <a href="{{ '/blog/' | relative_url }}" class="btn-secondary">Read the Blog</a>
          <a href="https://www.linkedin.com/in/productryan/" class="btn-ghost" target="_blank" rel="noopener">LinkedIn &rarr;</a>
        </div>
      </div>
    </section>

  </div>
</div>
