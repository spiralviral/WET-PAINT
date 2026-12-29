# WET-PAINT Scene Art Studio — Production Workflow

Scene Art Studio is a local-first vector composition editor. Its editable source document is authoritative during creation; SVG and PNG are export artifacts, not editable project files and not automatically approved runtime art.

## 1. Choose a production target

Open Scene Art Studio and select a scene from the target selector. The list is read from public/manifest/wet-paint-art-manifest.json, copied from public/assets/art/manifest.json in the pinned WET-PAINT source commit. The manifest sidecar records the exact repository, source path and commit. The document stores both the target scene ID and its story art ID.

Targets without an approved runtime asset remain available for production work. A target selection is not evidence that an illustration is complete or accepted.

## 2. Establish the composition

Choose 16:9, 4:3, 1:1, 9:16 or Custom dimensions. Set the canvas to the framing required by the game scene. New documents begin with a layered harbour composition: Atmosphere, Architecture, Water and ground, and Foreground. The starter is a composition base, not finished approved artwork.

Compose complete environments: establish depth, weather, horizon, architecture, foreground framing and negative space. Do not constrain production to icons, cards or pixel portraits.

## 3. Build and edit the scene

- Add rectangles, ellipses, paths, polygons, lines and text. Paths and polygon points remain editable vector geometry.
- Select one or several objects on the canvas. Shift-click to build a multi-selection. Drag to move, use the resize handle or numeric geometry controls to scale and position, and use rotation where appropriate.
- Change object names, fill, stroke, stroke width, text content, font size and geometry in the inspector. Path data and polygon points can be edited directly.
- Group and ungroup related objects. Bring selected objects to the front or send them to the back. Delete selected editable objects.
- Add layers, rename the active layer, change opacity, reorder layers, toggle visibility and lock layers. Locked layers and objects are protected from canvas edits.
- Reuse the bundled archway, warehouse, lamp, tree and crane assemblies. They are inserted as grouped editable elements and can be repositioned and recoloured.
- Apply the document palette to selected objects. Palette and element colours are stored in the editable document.

## 4. Save and resume editable source

Use Save source to persist the complete document locally in browser storage. It retains canvas dimensions, target IDs, provenance, layer names/order/visibility/lock/opacity, vector geometry, object IDs, groups, styles, ordering and timestamps.

Use Open saved editable source to resume a local document. Use Open .sceneart.json to import an exported source file or a source file from another machine. Use Source JSON to download an editable .sceneart.json file for backup, versioning or collaboration. Do not use an SVG or PNG export as a substitute for this source file.

## 5. Export a candidate asset package

- SVG exports preserve vector geometry, dimensions, layer groups, object IDs and group IDs. They are scalable production candidates.
- PNG exports rasterize the same SVG at 2× the document width and height.
- Export asset-package metadata to record the target scene ID, story art ID, title, dimensions, output filenames, source document identity, editor version and source-manifest provenance.

The editable source JSON is a separate file from runtime SVG/PNG assets. Keep all three files together when handing off a candidate package.

## 6. Review and promote deliberately

Export does not approve artwork and does not write to public/assets/art/manifest.json. Review the composition against the scene brief, established WET-PAINT visual direction, legibility at in-game scale, aspect-ratio crops, palette consistency and asset licensing/provenance. Review SVG and PNG at intended display size.

Only after explicit human art approval should an asset be added to the game art manifest through the separately reviewed production asset workflow. Keep the editable source document and metadata with the approved runtime asset. Rejected experiments stay outside the accepted asset manifest.

Original Gemini illustrations remain immutable reference material. Rejected Koru vector art and rejected dither, stipple, engraving and threshold treatments are not accepted runtime art.

## 7. Naming and provenance

Export filenames use a lowercase slug made from the scene title and target ID, followed by .sceneart.json, .svg, .png or .asset.json. Package metadata records the exact scene target and source-manifest commit so that a candidate can be traced to the WET-PAINT manifest revision used while it was created.

## 8. Local operation

Scene Art Studio runs inside the standalone local Wet Paint Studio. It uses browser localStorage for working documents and browser SVG/canvas APIs for export. It has no Gemini, Google AI Studio, paid model API, cloud backend, external AI service or API-key requirement.
