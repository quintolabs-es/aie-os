# Architecture Files

How to find the architecture in the given folders and change it in place. What the diagrams and ADRs hold, and where each change goes, is the "Solution Architecture" rules in the "Architecture" section of the agent context. Every change follows them. The rules name their templates by their place in the feature workspace folder: the C4 level 2 template, `.aie-os/templates/architecture/c4-l2.drawio`, and the ADR template, `.aie-os/templates/architecture/adr.md`. The architect approves every change through the PR.

## Find the architecture

Read the given folders and recognize each part by its content. The rules put the Solution Architecture of each repo in `/architecture/`; in repos made before them, folder and file names vary.

| Part | Recognized by | Often found in |
|---|---|---|
| Context map | One entry per bounded context with the entities it owns and its capabilities, e.g. `Entities:` and `Capabilities:` lists, or `Capabs:` on older maps | A draw.io page; a Markdown document |
| Relationships between contexts | Links between contexts with what they carry and, when stated, the consistency they need | The context map; a communication model; solution-space documents; the context pages |
| Context page | A draw.io C4 level 2 page: the context boundary with what the context owns, and the outside elements it accesses | The architecture of the context |
| Cross-context data view | Systems of record across contexts, replication, hot and cold paths | The platform architecture |
| ADR folder | Files named `<nnnn>-<problem>.md` with the sections the rules name for an ADR | Next to the platform architecture and next to each context's architecture |

- Name the path where each part was found.
- A diagram may keep earlier versions, e.g. dated pages or a draft next to the current page. Ask which one is current when the content does not say, and change only that one.
- A part the feature needs and the folders do not show: ask where it is.
- A change with no file yet, e.g. a context without a page or an ADR folder: agree the path with the developer, where the rules place it ("Where it lives"). A new page is a copy of the C4 level 2 template ("Edit a page").
- When the rules leave unclear whether a change goes to the platform or to a context, ask.

## Older notation

A page made before the rules may use an older notation, e.g. arrows labelled `http`, `PUB` or `SUB`, a legend with other element kinds, or another context drawn as a plain rectangle.

- Name each page in an older notation in the play-back, with what differs from the rules.
- Before the changes are agreed, the developer decides for each page the change touches whether this change brings it to the rules. On a yes, the conversion is part of the proposal and of the diff the architect reviews.
- On a no, only the new and changed cells follow the rules; every other cell stays as it is. The page mixes both notations until a later change brings it to the rules.
- Never convert a page, or a part of it, without that decision.

## Edit a page

The page holds the agreed changes. An open question that holds back part of the change on the page, e.g. a product gap, gets a red note with its owner, as the rules say; the change that answers it removes the note. Every other open item stays in the conversation.

A new page:

1. Copy the C4 level 2 template to the agreed path. For a new page in an existing file, copy the template's `<diagram>` element into that file instead, with a new diagram `id`.
2. Complete it as the "C4 level 2 diagram" rules say for a page built from the template, with the agreed elements and arrows.

An existing page:

1. Read the whole file. Find the page by its `name`. A compressed page holds an encoded string instead of an `<mxGraphModel>`: the developer re-saves it uncompressed, as the rules say, before the skill edits it.
2. Add, change or remove the cells the agreed change needs, and leave every other line as it is: the diff is what the architect reviews.
3. Give each new cell the style of its kind in the legend of the page. On a page without the template's legend, build it from the colour and the shape the "Elements" rules name, as the example below does.
4. Place what the context owns inside the boundary and the outside elements outside it, clear of existing ones. Grow the boundary's `width` or `height` when needed. Typical sizes, as in the template: component 240x80, queue or topic 260x80, data store 140x100, remark 320x90, open question 260x90.

In the XML of every page:

- The first two cells are the draw.io roots, `<mxCell id="0"/>` and `<mxCell id="1" parent="0"/>`. Top-level cells use `parent="1"`.
- `value` is an XML attribute holding HTML: escape `<` as `&lt;`, `>` as `&gt;`, `"` as `&quot;`, `&` as `&amp;`.
- Existing cells keep their ids: rename by changing `value`, move by changing `mxGeometry`.
- New cells get the id `<feature-id>-<n>`, numbered from 1 per feature: `E71-F01-1`, `E71-F01-2`. A revisit continues the numbering.
- Removing an element removes its cell and every arrow whose `source` or `target` is that cell.
- On the context map, a new context is a rectangle in the style of the others.

## Example: an outside element and its arrow

E71-F01 makes the Subscription API call the Customer API to check a new order against the credit limit. On the `Subscriptions` page, the new cells go just before `</root>`; `<subscription-api-id>` is the id of the existing Subscription API cell:

```xml
<mxCell id="E71-F01-1" value="&lt;b&gt;Customer API&lt;/b&gt;&lt;br&gt;[REST]&lt;br&gt;Owned by Customers" style="rounded=0;whiteSpace=wrap;html=1;fontSize=12;fillColor=#e1d5e7;strokeColor=#9673a6;" vertex="1" parent="1">
  <mxGeometry x="1600" y="360" width="240" height="80" as="geometry"/>
</mxCell>
<mxCell id="E71-F01-2" value="calls [HTTPS]" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=classic;endFill=1;fontSize=11;" edge="1" parent="1" source="<subscription-api-id>" target="E71-F01-1">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="E71-F01-3" value="Call, not event: R-3 needs the current limit." style="shape=note;strokeWidth=2;size=20;whiteSpace=wrap;html=1;fontSize=12;align=left;verticalAlign=top;spacingLeft=6;spacingRight=6;fillColor=#fff2cc;strokeColor=#d6b656;fontColor=#666600;" vertex="1" parent="1">
  <mxGeometry x="1600" y="470" width="320" height="90" as="geometry"/>
</mxCell>
```

The `Customers` page shows the Customer API as an interface element that names its contract. When it has none yet, the change adds it there too.
