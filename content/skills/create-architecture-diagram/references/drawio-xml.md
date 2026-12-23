# Draw.io XML

How to write and edit a `.drawio` file so that it opens in draw.io, stays editable and gives a readable diff. What the cells of an architecture diagram mean, their colours, shapes, labels and arrows, is the architecture standard of the agent context and the legend of its C4 level 2 template: this file never overrides them.

## Skeleton

A new file that does not start from the template starts from this skeleton:

```xml
<mxfile host="drawio">
  <diagram id="<page-id>" name="<page name>">
    <mxGraphModel dx="1600" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1960" pageHeight="940" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
```

- Every page is a `<diagram>` with a unique `id` and a `name`, and holds an `<mxGraphModel>` with a `<root>`: never an encoded string. A file that holds an encoded page is compressed: the person saves it uncompressed in draw.io, File > Properties, untick Compressed, before it is edited.
- The first two cells of every page are the roots, `<mxCell id="0" />` and `<mxCell id="1" parent="0" />`. Top-level cells use `parent="1"`.
- A new page in an existing file is a new `<diagram>` element, added after the last one.

## Text

- `value` is an XML attribute that holds HTML, with `html=1` in the style of every cell with text. Escape `&` as `&amp;`, `<` as `&lt;`, `>` as `&gt;` and `"` as `&quot;`: `&lt;b&gt;Customer API&lt;/b&gt;&lt;br&gt;[REST]`.
- A line break inside a label is `&lt;br&gt;`.
- No `--` inside an XML comment. Prefer no comments: draw.io drops them on save.

## Elements

An element is a vertex cell with an `mxGeometry` child:

```xml
<mxCell id="credit-limit-worker" value="&lt;b&gt;Credit Limit Worker&lt;/b&gt;&lt;br&gt;[TypeScript]&lt;br&gt;Checks new orders against the credit limit" style="rounded=0;whiteSpace=wrap;html=1;fontSize=12;fillColor=#dae8fc;strokeColor=#6c8ebf;" vertex="1" parent="1">
  <mxGeometry x="600" y="300" width="240" height="80" as="geometry" />
</mxCell>
```

- On a page built from the template, copy the style of the element's kind from the legend of the page, and change only `value` and `mxGeometry`.
- On a page without the template's legend, build the style from the colour and the shape the standard names for the kind. Where the standard names none, e.g. a new context on the context map, copy the style of the element's peers on the page.
- On a diagram the standard gives no shapes for, use draw.io's native shapes: `rounded=1;` for a state, `ellipse;` for a start or end point, `rhombus;` for a decision, `shape=umlLifeline;` for a participant of a sequence, `swimlane;startSize=30;` for a titled container such as a node of a deployment view. Never guess the name of a vendor shape: a native shape with a clear label is enough.
- Typical sizes, as in the template: component 240x80, queue or topic 260x80, data store 140x100, remark 320x90, open question 260x90.

## Containers

A group, e.g. the boundary of a bounded context, a dashed group inside it, or a node of a deployment view, is either a rectangle drawn around its elements, as the template's boundary is, or a container whose children have `parent="<container-id>"`.

- Keep the form the page already uses. The template's boundary is a plain rectangle: its elements stay `parent="1"`, placed inside its area.
- In a container, the children's `x` and `y` are relative to the container.
- Add `pointerEvents=0;` to a container that must not catch the arrows between its children.

## Arrows

An arrow is an edge cell with a `source`, a `target` and an expanded `mxGeometry`:

```xml
<mxCell id="subscription-api-calls-customer-api" value="calls [HTTPS]" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=classic;endFill=1;fontSize=11;" edge="1" parent="1" source="subscription-api" target="customer-api">
  <mxGeometry relative="1" as="geometry" />
</mxCell>
```

- Never a self-closing edge cell, and never an arrow without `source` and `target`.
- Copy the style of the legend's arrow when the page has one.
- When an element has several arrows on one side, pin their ends and spread them: `exitX`, `exitY`, `entryX`, `entryY`, with `0.25`, `0.5` and `0.75` along the side for three arrows. The sides: top `X=0.5;Y=0`, right `X=1;Y=0.5`, bottom `X=0.5;Y=1`, left `X=0;Y=0.5`.
- When an arrow would cross an element it does not connect, route it around with waypoints:

```xml
<mxGeometry relative="1" as="geometry">
  <Array as="points">
    <mxPoint x="900" y="200" />
  </Array>
</mxGeometry>
```

- Leave at least 20 px of straight line before an arrowhead.

## Layout

- Plan the layout before writing coordinates: what is inside the boundary, what is outside, and which elements are most connected.
- Snap every `x`, `y`, `width` and `height` to a multiple of 10.
- Leave at least 200 px between columns and 150 px between rows, and a corridor of about 80 px between rows or columns for the arrows. Larger diagrams need more.
- Place the most connected element in the middle of its group, and elements that talk to each other in the same row or column.
- On a C4 level 2 page, what the context owns goes inside the boundary, outside elements outside it, clear of the existing ones. Grow the boundary's `width` or `height` when needed.
- Keep labels inside their shapes: grow the shape rather than shrink the text.

## Edit in place

- Read the whole file first. Find the page by its `name`.
- Change only the cells the agreed change needs. Every other line stays as it is, its attributes and their order included: the diff is what the architect reviews.
- Existing cells keep their ids: rename by changing `value`, move by changing `mxGeometry`.
- Removing an element removes its cell, every arrow whose `source` or `target` is that cell, and the children of a container.
- Add new cells just before `</root>` of their page.

## Cell ids

Cell ids are unique per page. Ids of new cells:

- With `ids=<prefix>`: `<prefix>-<n>`, numbered from 1, continuing after the highest `<prefix>-<n>` already on the page, e.g. `E71-F01-1`, `E71-F01-2`.
- Without: a short kebab-case name of the element, e.g. `customer-api`, and `<source>-<verb>-<target>` for an arrow, e.g. `subscription-api-calls-customer-api`, with `-2`, `-3` when it is taken.

## XML check

Run it on each written file, from the feature workspace folder, and fix every line it prints:

```bash
python3 - <file>.drawio <<'EOF'
import sys
import xml.etree.ElementTree as ET

problems = []
root = ET.parse(sys.argv[1]).getroot()
for page in root.iter("diagram"):
    name = page.get("name")
    model = page.find("mxGraphModel")
    if model is None:
        problems.append(f'page "{name}": compressed, or no mxGraphModel')
        continue
    cells = list(model.iter("mxCell"))
    ids = [c.get("id") for c in cells]
    known = set(ids)
    for i in {i for i in ids if ids.count(i) > 1}:
        problems.append(f'page "{name}": id "{i}" used more than once')
    if ids[:2] != ["0", "1"]:
        problems.append(f'page "{name}": the first two cells are not the roots "0" and "1"')
    for c in cells[2:]:
        cid = c.get("id")
        if c.get("parent") not in known:
            problems.append(f'page "{name}": cell "{cid}" has no valid parent')
        geometry = c.find("mxGeometry")
        if c.get("vertex") == "1" and geometry is None:
            problems.append(f'page "{name}": element "{cid}" has no mxGeometry')
        if c.get("edge") == "1":
            if geometry is None or geometry.get("relative") != "1":
                problems.append(f'page "{name}": arrow "{cid}" has no mxGeometry relative="1"')
            for end in ("source", "target"):
                if c.get(end) not in known and not cid.startswith("legend"):
                    problems.append(f'page "{name}": arrow "{cid}" has no valid {end}')
print("\n".join(problems) or "OK")
EOF
```

The sample arrow of the template's legend, an id that starts with `legend`, connects nothing on purpose and is not checked for its ends. A parse error means an attribute is not escaped or a tag is not closed: fix it at the line the error names. The check does not see what only the eye sees: read the page again for labels that overflow and arrows that cross unrelated elements.
