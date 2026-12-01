import { App, Component, Keymap, MarkdownRenderer, getIcon } from "obsidian";
import type { NoteMark } from "./actions";
import type { AppState } from "./excalidraw";

const MARK = 9; // radius of a mark, in screen pixels
const MARK_ICON = "sticky-note";
const GAP = 12; // between the card and the mark it opens from
const MARGIN = 8; // between the card and the edges of the drawing

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The note open on the drawing: the topic it is of, and whether it is being written. */
export interface OpenNote {
  id: string;
  edit: boolean;
}

export interface NoteHandlers {
  toggle: (id: string) => void; // a mark was clicked
  edit: (id: string) => void; // the note shown was clicked, outside its links
  finish: () => void; // Mod+Enter in the editor: keep what is written and show it
}

/**
 * The notes of topics, which are not drawn: over the canvas, a small mark at the outer top corner of every shown topic
 * that has one, and the note of one of them as a sticky note next to its mark, rendered as Markdown, its links opening
 * what they point to, or a text field while it is being written. Neither is drawn on the canvas, so neither is exported.
 * Both follow the topic as the view scrolls and zooms; only the marks and the card take the pointer.
 */
export class NoteLayer {
  private readonly svg: SVGSVGElement;
  private readonly marks = new Map<string, SVGGElement>(); // kept between updates, so a click lands on the mark it began on
  private readonly card: HTMLElement;
  private readonly body: HTMLElement;
  private editor: HTMLTextAreaElement | null = null;
  private editing = ""; // the topic whose note the editor is for
  private shown = ""; // what the card shows, not to render it again for every change of the drawing
  private shownId = ""; // the topic whose note the card shows rendered
  private path = ""; // of the drawing, which the links of the note shown are resolved from
  private anchor: Rect | null = null; // the mark the card opens from, over the drawing
  private component?: Component; // of what is rendered, unloaded when it is rendered again

  constructor(private readonly app: App, private readonly h: NoteHandlers) {
    this.svg = createSvg("svg", { cls: "mm-note-marks" });
    this.svg.addEventListener("pointerdown", (e) => {
      if (e.target instanceof Element && e.target.closest(".mm-note-mark")) e.stopPropagation(); // not for Excalidraw
    });
    this.svg.addEventListener("click", (e) => {
      const id = e.target instanceof Element ? e.target.closest(".mm-note-mark")?.getAttribute("data-id") : null;
      if (!id) return;
      e.preventDefault();
      e.stopPropagation();
      this.h.toggle(id);
    });

    this.card = createDiv({ cls: "mm-note mm-hidden" });
    this.card.addEventListener("pointerdown", (e) => e.stopPropagation());
    this.body = this.card.createDiv({ cls: "mm-note-body markdown-rendered" });
    this.body.addEventListener("click", (e) => {
      const a = e.target instanceof HTMLElement ? e.target.closest("a") : null;
      if (!a) {
        // A click, not the end of selecting text, writes the note.
        if (!this.body.win.getSelection()?.toString() && this.shownId) this.h.edit(this.shownId);
        return;
      }
      const internal = a.hasClass("internal-link");
      const href = internal ? a.getAttr("data-href") ?? a.getAttr("href") : null;
      if (!internal || !href) return; // other links the browser opens
      e.preventDefault();
      void this.app.workspace.openLinkText(href, this.path, Keymap.isModEvent(e));
    });
  }

  mount(parent: HTMLElement) {
    if (this.svg.parentElement !== parent) parent.appendChild(this.svg);
    if (this.card.parentElement !== parent) parent.appendChild(this.card);
  }

  /** What is written in the editor, or null when no note is being written. */
  draft(): string | null {
    return this.editor ? this.editor.value : null;
  }

  /**
   * Draws the marks of the topics, the one open lit, and the note open next to its mark. The marks are in drawing
   * coordinates; the canvas element says where the drawing is over the host.
   */
  update(marks: NoteMark[], open: OpenNote | null, st: AppState, host: HTMLElement, canvas: Element | null, path: string) {
    const z = st.zoom?.value ?? 1;
    const hr = host.getBoundingClientRect();
    const cr = canvas?.getBoundingClientRect() ?? hr;
    const px = (x: number, y: number) => ({ x: cr.left - hr.left + (x + st.scrollX) * z, y: cr.top - hr.top + (y + st.scrollY) * z });
    const seen = new Set<string>();
    let anchor: Rect | null = null;
    for (const m of marks) {
      const p = px(m.left ? m.box.x : m.box.x + m.box.w, m.box.y);
      seen.add(m.id);
      const g = this.mark(m.id);
      g.setAttribute("transform", `translate(${p.x} ${p.y})`);
      g.toggleClass("is-open", m.id === open?.id);
      g.setAttribute("aria-label", m.id === open?.id ? "Hide note" : "Show note");
      if (m.id === open?.id) anchor = { x: p.x - MARK, y: p.y - MARK, w: 2 * MARK, h: 2 * MARK };
    }
    for (const [id, g] of this.marks) {
      if (seen.has(id)) continue;
      g.remove();
      this.marks.delete(id);
    }
    const note = open && anchor ? marks.find((m) => m.id === open.id)! : null;
    this.render(note, !!open?.edit, path);
    this.anchor = note ? anchor : null;
    this.place();
  }

  /** The mark of the topic, made the first time it has one. */
  private mark(id: string): SVGGElement {
    let g = this.marks.get(id);
    if (g) return g;
    g = this.svg.createSvg("g", { cls: "mm-note-mark", attr: { "data-id": id, role: "button" } });
    g.createSvg("circle", { cls: "mm-note-mark-dot", attr: { cx: 0, cy: 0, r: MARK } });
    const icon = getIcon(MARK_ICON);
    if (icon) {
      const size = MARK * 1.2;
      icon.addClass("mm-note-mark-icon");
      for (const [k, v] of Object.entries({ x: -size / 2, y: -size / 2, width: size, height: size })) icon.setAttribute(k, String(v));
      g.appendChild(icon);
    }
    this.marks.set(id, g);
    return g;
  }

  /** Shows the note rendered, or the editor for it; nothing for null. */
  private render(note: NoteMark | null, edit: boolean, path: string) {
    if (note && edit) {
      if (this.editor && this.editing === note.id) return; // what is being written stays
      this.clear();
      this.editing = note.id;
      this.shown = `edit:${note.id}`;
      this.card.addClass("is-editing");
      const ta = (this.editor = this.card.createEl("textarea", { cls: "mm-note-editor", attr: { placeholder: "Markdown supported note", spellcheck: "true" } }));
      ta.value = note.note;
      ta.addEventListener("input", () => this.place());
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && Keymap.isModEvent(e)) {
          e.preventDefault();
          e.stopPropagation();
          this.h.finish();
        } else if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
          // Indents, as in a note, instead of leaving the field.
          e.preventDefault();
          ta.setRangeText("\t", ta.selectionStart, ta.selectionEnd, "end");
          this.place();
        }
      });
      // Once it is placed, at the end of what is written.
      ta.win.requestAnimationFrame(() => {
        if (this.editor !== ta) return;
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      });
      return;
    }
    const key = note ? JSON.stringify([note.id, note.note, path]) : "";
    if (key === this.shown && !this.editor) return;
    this.clear();
    this.shown = key;
    if (!note) return;
    this.shownId = note.id;
    this.path = path;
    const component = (this.component = new Component());
    component.load();
    // Placed again once rendered, at the size it has then.
    void MarkdownRenderer.render(this.app, note.note, this.body, path, component).then(() => {
      if (this.component === component) this.place();
    });
    this.body.scrollTop = 0;
  }

  private clear() {
    this.component?.unload();
    this.component = undefined;
    this.body.empty();
    this.editor?.remove();
    this.editor = null;
    this.editing = "";
    this.shownId = "";
    this.shown = "";
    this.card.removeClass("is-editing");
  }

  /**
   * Next to its mark: on its right, else on its left, else below or above it, kept on the drawing. Hidden while the
   * mark is out of view, unless the note is being written.
   */
  private place() {
    const host = this.card.parentElement;
    const a = this.anchor;
    const w = host?.clientWidth ?? 0;
    const h = host?.clientHeight ?? 0;
    const inView = !!a && a.x + a.w > 0 && a.y + a.h > 0 && a.x < w && a.y < h;
    const visible = !!a && !!this.shown && (inView || !!this.editor);
    this.card.toggleClass("mm-hidden", !visible);
    if (!visible || !a) return;
    const cw = this.card.offsetWidth;
    const ch = this.card.offsetHeight;
    const clamp = (v: number, max: number) => Math.max(MARGIN, Math.min(v, max - MARGIN));
    const room = (space: number, size: number) => space - GAP - MARGIN >= size;
    let x = a.x;
    let y = a.y;
    if (room(w - a.x - a.w, cw)) x = a.x + a.w + GAP;
    else if (room(a.x, cw)) x = a.x - GAP - cw;
    else y = room(h - a.y - a.h, ch) || !room(a.y, ch) ? a.y + a.h + GAP : a.y - GAP - ch;
    this.card.setCssProps({ "--mm-note-x": `${clamp(x, w - cw)}px`, "--mm-note-y": `${clamp(y, h - ch)}px` });
  }

  destroy() {
    this.clear();
    this.svg.remove();
    this.card.remove();
  }
}
