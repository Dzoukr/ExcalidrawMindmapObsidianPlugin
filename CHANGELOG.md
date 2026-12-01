# Changelog

## 1.10.1

### Fixed

- While a topic's text is typed, the map is laid out again as the topic grows, so the text no longer covers the topics next to it until editing ends.
- A callout's long text wraps, and a callout wider than its topic no longer covers other topics: it starts at the topic's edge toward its parent, and the subtopics go beyond it.
- A resized callout goes back to the size of its text.

## 1.10.0

### New

- **Notes**: Markdown kept with a topic and not drawn, like the notes of the C4 plugin. A topic with a note has a small yellow mark at its outer top corner; click it and the note opens as a sticky note next to the topic, rendered, its links opening what they point to. Write one with Ctrl+Shift+N, the **Note** button in the panel, the command "Add or edit note of selected topic", or a click on the note shown: Escape or a click elsewhere keeps it, Ctrl+Enter keeps it and shows it. Notes go along with Duplicate, and with Ctrl+C and Ctrl+V as a blockquote in the topic's Markdown item. The marks are not drawn, so exported images don't show them.

## 1.9.2

### Fixed

- Typing over a topic's selected text replaces it again. With Excalidraw 2.29.4, the first key put the old text back and typing went in after its first letter.

## 1.9.0

### New

- **Ask what a new drawing is for**, a setting, off by default: on, the plugin asks even when it is alone. A drawing with no kind and no topics shows the row "Use this drawing for: Mind map · Excalidraw" instead of the panel.

## 1.8.0

### New

- **Next to other diagram plugins.** A drawing belongs to one plugin drawing its own kind of diagram in Excalidraw, so their panels and keys don't collide. Its kind is in its frontmatter, `dzoukr-diagram-kind: mindmap` for mind maps, and the plugins enabled find each other in `window.dzoukrDiagramKinds` with the version of these conventions they follow; the conventions only change in ways older plugins still work with, and an incompatible change raises the version. On a drawing of another kind the panel is hidden and the plugin stays out of the way. With another such plugin enabled, a drawing that has no kind and no topics shows no panel, only a **Mind map** button in a row the plugins share; it, the command "Use this drawing for mind maps" or any mind map command takes the drawing over. The row's **Excalidraw** button, or the command "Keep this drawing plain Excalidraw" on any drawing, keeps it plain: its kind becomes `excalidraw`, which every such plugin leaves alone. Drawings with mind maps get the kind written when opened. Alone, the plugin works in every drawing as before.

## 1.7.0

### Changed

- **A topic widens with its text as you type**, so the text stays on one line instead of wrapping and growing taller. The edge toward its parent stays put: topics on the right grow to the right, on the left to the left, and the central topic both ways. The rest of the map makes room once you finish editing.

### Fixed

- Pasted and duplicated topics show their links as Excalidraw does, with the display text and at its width, instead of the `[[link]]` source.

## 1.6.0

### New

- **Keyboard shortcuts in the settings.** Change the keys of every action in the drawing on the new **Keyboard shortcuts** page: add child and sibling, edit, delete, duplicate, collapse, select, move among siblings and between levels, and finish editing. Each action can have several keys or none; restore one action's defaults or all of them. The panel's tooltips show the keys you set.

## 1.5.0

### New

- **Highlight.** Make topics stand out in the theme's highlight colors, with a thicker border and a soft halo around them: from the panel or with the command "Highlight selected topics, or turn their highlight off". The highlight stays through theme changes, Reset all, promote and demote, and Duplicate. Every theme has highlight colors, set on its page in the settings.

## 1.4.0

### New

- **Duplicate (Ctrl+D, Cmd+D on Mac)** copies the selected topics with everything under them, right below the original: subtopics, summaries, boundaries, colors and collapsed topics. The copy joins the boundaries and summaries the original is in. On the central topic, it duplicates the whole map next to it. Relationships stay with the original. Also in the panel and the command palette.
- **Control panel position.** Dock the panel as a row at the bottom or top of the drawing, or as a column on its left or right side, in the settings. Its menus open toward the drawing.
- **Callouts.** Add a short note in a solid-colored bubble right above a topic, pointing down at it, like XMind's callout: from the panel or with the command "Add callout to selected topic". Its bubble and tail are grouped; it moves with its topic and the map makes room for it. Select it and press Space or Enter to edit it, or Delete to remove it; a callout edited to no text is removed too. Duplicating a topic copies its callout.
- **Themes.** Each map has its own theme: Classic, Pastel, Ocean, Sunset, Forest, Monochrome, or one of your own. Pick it from the panel's new **Theme** button or with the command "Change theme of the mind map"; the map is recolored at once and keeps its layout. New maps get the theme set in the settings.
- **Your own themes.** The **Colors** settings page is now **Themes**: add themes starting from any theme, reorder them, and rename, delete or set the colors of each on its page. Your earlier colors become the **Custom** theme, which existing maps keep.
- **Import and export themes** as JSON: copy all your themes to the clipboard or save them as a file in the vault, and import them from the clipboard or a file.
- **Control panel style.** Choose how the panel looks in the settings: Default, Accent color, High contrast, Translucent or Colorful icons.
- Callout colors in every theme.

### Changed

- A new boundary's frame and title are grouped, so they are selected and moved together. To resize the frame alone, double-click into the group. Space, Enter and F2 still edit the title.
- A narrower panel on phones and tablets, to fit the screen: the bar keeps New mind map and the buttons that add, edit and delete topics, summaries, boundaries and relationships. Copy, paste, duplicate, promote, demote, collapse, the layout settings and pause are in its **⋯** menu. On desktop every button stays in the bar.
- The four selection arrow buttons are gone from the panel; tap a topic to select it, or use the arrow keys.

## 1.3.0

### New

- **Drag a topic onto another topic** to make it a subtopic there, with its subtopics. The topic it will land on is outlined while dragging; dropped near a topic's top or bottom edge, it goes between topics as before. Dropped on the central topic, it becomes a main topic on that side. It leaves the boundaries and summaries it was in and takes the colors of its new branch.
- **Drop between maps.** Drop a topic on a topic of another map to move it, with its subtopics, boundaries and summaries, into that map. Drag a map's central topic onto another map's topic to make the whole map a branch there: its main topics become subtopics and take the look of their new level. Relationships stay connected.

### Changed

- A central topic with no other topics can be deleted even when deleting the central topic is off in the settings. Deleting a whole selected map still needs the setting.

## 1.2.0

### New

- **Structures.** Each map has its own structure: **Balanced** (main topics split evenly between the right and left side, clockwise, like XMind), **Free** (each main topic stays on the side you put it on), **Right** or **Left** (all main topics on one side). Pick it from the panel's layout settings or with the command "Change structure of the mind map". When the drawing has only one map, nothing needs to be selected. New maps get the structure set in the settings.
- **Auto-align.** With auto-align on, every topic keeps its automatic place, evenly spaced, and dropping a topic moves it among its siblings by the height you drop it at. With it off, a dropped topic stays where you put it. Each map has its own, toggled from the panel's layout settings or the command palette; new maps take the default from the settings, which is on.
- **Drag a main topic across the central topic** to move it to the other side, in a balanced or free map.
- **Boundaries by dragging.** Drag a topic out of a boundary's frame to take it out, or drag a sibling in to add it. Resize the frame to take in exactly the topics inside it. Move the frame to move its topics along, even to the other side of the central topic.
- **Summaries by dragging.** Drag a topic above or below a summary's brace to take it out of the summary, or next to the brace to add it.
- **Alt+Up / Alt+Down on a boundary** moves the boundary with its topics among their siblings.
- **Relationships to boundaries.** A relationship can connect topics and boundaries in any combination. Drag either end onto another topic or boundary to reconnect it.
- **Layout settings** in the panel replace the Reset layout button: structure, auto-align, Reset layout and Reset all in one menu.

### Changed

- Every drop lays out the map, so subtopics follow their topic right away. Moving the central topic brings the whole map along.
- Alt+Up / Alt+Down never changes what a topic belongs to: it stays in its boundaries and summaries, and moves past one it isn't in as a whole. Dragging takes a topic in or out.
- A promoted topic joins the boundaries and summaries its old parent is in.
- In a balanced map, a boundary or summary of main topics keeps them on one side, even if that leaves the sides a topic or two apart.
- "Reset sizes only" left the panel menu; the command "Refresh mind map layout" still does it.

### Fixed

- Connectors of a topic that changed sides stay glued to the facing sides instead of being pulled back to the old ones when a topic is dragged.
- A reconnected relationship no longer snaps back to its old topic.
- Summaries stay whole when their topics leave or join a boundary, or change sides.
- Topics no longer slip into a boundary or summary by being moved next to it, or out of one by being moved within it.

### Compatibility

- Maps made with earlier versions open as **Free** with auto-align **off**, so they look and behave as before. The only difference is that a drop now lays out the map.
- Undoing a drag takes two steps: the layout after the drop, then the drag itself.
- An earlier version of the plugin opening a map made with this one shows it as a two-sided free map, and deletes relationships connected to a boundary the next time it lays the map out.
