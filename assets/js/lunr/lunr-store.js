---
layout: none
---

var store = [
  {%- for c in site.collections -%}
    {%- if forloop.last -%}
      {%- assign l = true -%}
    {%- endif -%}
    {%- assign docs = c.docs | where_exp:'doc','doc.search != false' -%}
    {%- for doc in docs -%}
      {%- if doc.header.teaser -%}
        {%- capture teaser -%}{{ doc.header.teaser }}{%- endcapture -%}
      {%- else -%}
        {%- assign teaser = site.teaser -%}
      {%- endif -%}
      {
        "title": {{ doc.title | jsonify }},
        "excerpt":
          {%- if site.search_full_content == true -%}
            {{ doc.content | newline_to_br |
              replace:"<br />", " " |
              replace:"</p>", " " |
              replace:"</h1>", " " |
              replace:"</h2>", " " |
              replace:"</h3>", " " |
              replace:"</h4>", " " |
              replace:"</h5>", " " |
              replace:"</h6>", " "|
            strip_html | strip_newlines | jsonify }},
          {%- else -%}
            {{ doc.content | newline_to_br |
              replace:"<br />", " " |
              replace:"</p>", " " |
              replace:"</h1>", " " |
              replace:"</h2>", " " |
              replace:"</h3>", " " |
              replace:"</h4>", " " |
              replace:"</h5>", " " |
              replace:"</h6>", " "|
            strip_html | strip_newlines | truncatewords: 50 | jsonify }},
          {%- endif -%}
        "categories": {{ doc.categories | jsonify }},
        "tags": {{ doc.tags | jsonify }},
        "url": {{ doc.url | relative_url | jsonify }},
        "teaser": {{ teaser | relative_url | jsonify }}
      }{%- unless forloop.last and l -%},{%- endunless -%}
    {%- endfor -%}
  {%- endfor -%}
{%- comment -%} Pages, papers, projects, theses and courses. Posts are above. {%- endcomment -%}
{%- assign plist = site.pages | where_exp: "p", "p.search != false" -%}
{%- for p in plist -%}
  {%- assign ptext = p.description | default: p.excerpt -%}
  {%- if p.title == nil or ptext == nil or p.layout == "redirect" -%}{%- continue -%}{%- endif -%}
  ,{"title": {{ p.title | jsonify }}, "excerpt": {{ ptext | markdownify | strip_html | strip_newlines | jsonify }}, "categories": [], "tags": [], "url": {{ p.url | replace: "index.html", "" | relative_url | jsonify }}, "teaser": null}
{%- endfor -%}
{%- for p in site.data.research.papers -%}
  ,{"title": {{ p.title | jsonify }}, "excerpt": {{ p.authors | append: " (" | append: p.year | append: ") " | append: p.venue | append: ". " | append: p.abstract | strip_newlines | jsonify }}, "categories": ["publication"], "tags": [], "url": {{ "/lab/research/#publications" | relative_url | jsonify }}, "teaser": null}
{%- endfor -%}
{%- for p in site.data.research.projects -%}
  ,{"title": {{ p.title | jsonify }}, "excerpt": {{ p.years | append: ". " | append: p.abstract | strip_newlines | jsonify }}, "categories": ["project"], "tags": [], "url": {{ "/lab/research/#projects" | relative_url | jsonify }}, "teaser": null}
{%- endfor -%}
{%- for a in site.data.lab.alumni -%}
  ,{"title": {{ a.thesis | jsonify }}, "excerpt": {{ a.name | append: ", " | append: a.degree | append: " thesis, " | append: a.year | append: ". " | append: a.abstract | strip_newlines | jsonify }}, "categories": ["thesis"], "tags": [], "url": {{ "/lab/research/#theses" | relative_url | jsonify }}, "teaser": null}
{%- endfor -%}
{%- for l in site.data.courses -%}{%- for c in l[1] -%}
  ,{"title": {{ c.code | append: " " | append: c.name | jsonify }}, "excerpt": {{ c.name_tr | jsonify }}, "categories": ["course"], "tags": [], "url": {{ c.url | default: "/courses/" | relative_url | jsonify }}, "teaser": null}
{%- endfor -%}{%- endfor -%}
]
