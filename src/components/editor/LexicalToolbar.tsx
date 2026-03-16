import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  FORMAT_ELEMENT_COMMAND,
  UNDO_COMMAND,
  REDO_COMMAND,
  $createParagraphNode,
  $createTextNode,
  INDENT_CONTENT_COMMAND,
  OUTDENT_CONTENT_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
  KEY_TAB_COMMAND,
  $getRoot,
  $insertNodes,
} from 'lexical';
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  INSERT_CHECK_LIST_COMMAND,
} from '@lexical/list';
import { INSERT_TABLE_COMMAND } from '@lexical/table';
import { $createHeadingNode, $createQuoteNode } from '@lexical/rich-text';
import { $createCodeNode } from '@lexical/code';
import { $setBlocksType } from '@lexical/selection';
import { INSERT_HORIZONTAL_RULE_COMMAND } from '@lexical/react/LexicalHorizontalRuleNode';
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered, ListChecks,
  Undo, Redo, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Plus, ChevronDown, Type, Image, Search, Link, X, Table,
  CaseSensitive, CaseUpper, CaseLower, Palette, Highlighter,
  Pilcrow, Heading1, Heading2, Heading3, Heading4, Heading5, Heading6,
  Quote, CodeSquare, Code, Superscript, Subscript,
  Indent, Outdent, Minus, CalendarDays, Clock, SeparatorHorizontal,
  Hash, Smile, Braces, Printer, Maximize, FileText, Copy, RemoveFormatting,
  EyeOff, Award, ArrowUpDown, BookOpen,
} from 'lucide-react';
import { useCallback, useEffect, useState, useRef } from 'react';
import api from '../../services/api';
import { $createImageNode } from './ImageNode';

// ─── Toolbar Button ─────────────────────────────────────────
const ToolBtn = ({
  onClick, title, active, children, className = '',
}: {
  onClick: () => void; title: string; active?: boolean; children: React.ReactNode; className?: string;
}) => (
  <button
    onClick={onClick}
    title={title}
    className={`p-1.5 rounded-md transition-all duration-150 ${active ? 'bg-brand-100 text-brand-700 shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
      } ${className}`}
  >
    {children}
  </button>
);

const Divider = () => <div className="w-px h-5 bg-slate-200 mx-0.5 flex-shrink-0" />;

// ─── DATA ─────────────────────────────────────────────────────
const FONT_FAMILIES = [
  'Default', 'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Courier New',
  'Verdana', 'Tahoma', 'Trebuchet MS', 'Impact', 'Comic Sans MS',
  'Palatino', 'Garamond', 'Book Antiqua', 'Lucida Console', 'Monaco',
  'Consolas', 'Menlo', 'Roboto', 'Open Sans', 'Lato', 'Montserrat',
  'Playfair Display', 'Inter', 'Poppins',
];

const FONT_SIZES = [
  '8px', '9px', '10px', '11px', '12px', '13px', '14px', '16px', '18px',
  '20px', '24px', '28px', '32px', '36px', '42px', '48px', '56px', '64px', '72px',
];

const LINE_HEIGHTS = ['1.0', '1.15', '1.25', '1.5', '1.75', '2.0', '2.5', '3.0'];
const LETTER_SPACINGS = ['Normal', '0.5px', '1px', '1.5px', '2px', '3px', '5px'];

const TEXT_COLORS = [
  '#000000', '#1e293b', '#374151', '#4b5563', '#6b7280', '#9ca3af',
  '#dc2626', '#ef4444', '#f87171', '#b91c1c',
  '#ea580c', '#f97316', '#fb923c', '#c2410c',
  '#d97706', '#f59e0b', '#fbbf24', '#b45309',
  '#16a34a', '#22c55e', '#4ade80', '#15803d',
  '#0284c7', '#0ea5e9', '#38bdf8', '#0369a1',
  '#7c3aed', '#8b5cf6', '#a78bfa', '#6d28d9',
  '#db2777', '#ec4899', '#f472b6', '#be185d',
  '#0d9488', '#14b8a6', '#2dd4bf', '#0f766e',
];

const HIGHLIGHT_COLORS = [
  'transparent', '#fef08a', '#fde68a', '#fed7aa', '#fecaca',
  '#bbf7d0', '#bfdbfe', '#c4b5fd', '#fbcfe8', '#e2e8f0',
  '#fef9c3', '#d9f99d', '#a7f3d0', '#99f6e4', '#a5f3fc',
  '#bae6fd', '#c7d2fe', '#ddd6fe', '#f5d0fe', '#fce7f3',
  '#fca5a5', '#fdba74', '#fcd34d', '#bef264', '#6ee7b7',
  '#67e8f9', '#93c5fd', '#a5b4fc', '#c084fc', '#f0abfc',
];

const SPECIAL_CHARACTERS = [
  '©', '®', '™', '§', '¶', '†', '‡', '•', '…', '—', '–', '°',
  '±', '×', '÷', '≠', '≤', '≥', '≈', '∞', '∑', '∏', '√', '∫',
  '∆', 'Ω', 'π', 'µ', 'α', 'β', 'γ', 'δ', 'ε', 'θ', 'λ', 'σ',
  '←', '→', '↑', '↓', '↔', '⇒', '⇐', '⇑', '⇓', '⇔',
  '♠', '♣', '♥', '♦', '★', '☆', '✓', '✗', '✦', '✧',
  '¢', '£', '€', '¥', '₹', '¤', '₿', '₽', '₩', '₪',
  '½', '⅓', '¼', '⅕', '⅙', '⅛', '⅔', '¾', '⅜', '⅝',
];

const EMOJIS = [
  '😀', '😃', '😄', '😁', '😊', '🥰', '😍', '🤩', '😎', '🤓',
  '👍', '👎', '👏', '🙌', '🤝', '💪', '✌️', '🤟', '👆', '👇',
  '❤️', '💙', '💚', '💛', '💜', '🧡', '🖤', '💔', '💕', '💖',
  '⭐', '🌟', '✨', '💫', '🔥', '💥', '❄️', '🌈', '☀️', '🌙',
  '✅', '❌', '⚠️', 'ℹ️', '❓', '❗', '💡', '📌', '📎', '🔗',
  '📄', '📁', '📋', '📊', '📈', '📉', '🗂️', '📝', '📒', '📖',
  '🏢', '🏛️', '⚖️', '🔒', '🔓', '🔑', '🛡️', '💼', '📮', '✉️',
];

const TABLE_SIZES = [
  { label: '2 × 2', rows: 2, cols: 2 }, { label: '3 × 3', rows: 3, cols: 3 },
  { label: '4 × 4', rows: 4, cols: 4 }, { label: '5 × 3', rows: 5, cols: 3 },
  { label: '3 × 5', rows: 3, cols: 5 }, { label: '6 × 4', rows: 6, cols: 4 },
];

const BLOCK_TYPES = [
  { label: 'Paragraph', icon: <Pilcrow size={13} />, value: 'paragraph' },
  { label: 'Heading 1', icon: <Heading1 size={13} />, value: 'h1' },
  { label: 'Heading 2', icon: <Heading2 size={13} />, value: 'h2' },
  { label: 'Heading 3', icon: <Heading3 size={13} />, value: 'h3' },
  { label: 'Heading 4', icon: <Heading4 size={13} />, value: 'h4' },
  { label: 'Heading 5', icon: <Heading5 size={13} />, value: 'h5' },
  { label: 'Heading 6', icon: <Heading6 size={13} />, value: 'h6' },
  { label: 'Blockquote', icon: <Quote size={13} />, value: 'quote' },
  { label: 'Code Block', icon: <CodeSquare size={13} />, value: 'code' },
];

// ─── Dropdown wrapper ─────────────────────────────────────────
const DropdownMenu = ({
  trigger,
  children,
  open,
  onToggle,
  menuRef,
  width = 'w-56',
  align = 'left',
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  menuRef: React.RefObject<HTMLDivElement>;
  width?: string;
  align?: 'left' | 'right';
}) => (
  <div className="relative" ref={menuRef as any}>
    <div onClick={onToggle}>{trigger}</div>
    {open && (
      <div className={`absolute top-full ${align === 'right' ? 'right-0' : 'left-0'} mt-1 ${width} bg-white border border-slate-200 rounded-xl shadow-2xl z-[100] overflow-hidden max-h-80 overflow-y-auto`}>
        {children}
      </div>
    )}
  </div>
);

// ─── MAIN COMPONENT ───────────────────────────────────────────
const LexicalToolbar = () => {
  const [editor] = useLexicalComposerContext();

  // Active format states
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [isSuperscript, setIsSuperscript] = useState(false);
  const [isSubscript, setIsSubscript] = useState(false);
  const [isCode, setIsCode] = useState(false);
  const [isHighlight, setIsHighlight] = useState(false);

  // Dropdown states
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [selectedBlock, setSelectedBlock] = useState('Paragraph');
  const [selectedFont, setSelectedFont] = useState('Default');
  const [selectedSize, setSelectedSize] = useState('14px');
  const [linkUrl, setLinkUrl] = useState('');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [wordCount, setWordCount] = useState({ words: 0, chars: 0, lines: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [clauses, setClauses] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);

  // Refs for click-outside
  const menuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const toggleMenu = (menu: string) => setOpenMenu(openMenu === menu ? null : menu);
  const closeMenus = () => setOpenMenu(null);

  // ─── Selection listener ──────────────────────────────────
  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const sel = $getSelection();
        if ($isRangeSelection(sel)) {
          setIsBold(sel.hasFormat('bold'));
          setIsItalic(sel.hasFormat('italic'));
          setIsUnderline(sel.hasFormat('underline'));
          setIsStrikethrough(sel.hasFormat('strikethrough'));
          setIsSuperscript(sel.hasFormat('superscript'));
          setIsSubscript(sel.hasFormat('subscript'));
          setIsCode(sel.hasFormat('code'));
          setIsHighlight(sel.hasFormat('highlight'));
        }
        // Word count
        const root = $getRoot();
        const text = root.getTextContent();
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;
        const lines = text.split('\n').length;
        setWordCount({ words, chars, lines });
      });
    });
  }, [editor]);

  // Tab indentation
  useEffect(() => {
    return editor.registerCommand(KEY_TAB_COMMAND, (event) => {
      event.preventDefault();
      editor.dispatchCommand(event.shiftKey ? OUTDENT_CONTENT_COMMAND : INDENT_CONTENT_COMMAND, undefined);
      return true;
    }, COMMAND_PRIORITY_CRITICAL);
  }, [editor]);

  // Close menus on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (openMenu) {
        const ref = menuRefs.current[openMenu];
        if (ref && !ref.contains(e.target as Node)) closeMenus();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [openMenu]);

  // ─── Actions ──────────────────────────────────────────────
  const switchBlock = (value: string) => {
    editor.update(() => {
      const sel = $getSelection();
      if (!$isRangeSelection(sel)) return;
      if (value === 'paragraph') $setBlocksType(sel, () => $createParagraphNode());
      else if (value === 'quote') $setBlocksType(sel, () => $createQuoteNode());
      else if (value === 'code') $setBlocksType(sel, () => $createCodeNode());
      else $setBlocksType(sel, () => $createHeadingNode(value as any));
    });
    setSelectedBlock(BLOCK_TYPES.find(b => b.value === value)?.label || 'Paragraph');
    closeMenus();
  };

  const applyFont = (font: string) => {
    editor.update(() => {
      const sel = $getSelection();
      if (!$isRangeSelection(sel)) return;
      sel.getNodes().forEach((node) => {
        const dom = editor.getElementByKey(node.getKey());
        if (dom) dom.style.fontFamily = font === 'Default' ? '' : font;
      });
    });
    setSelectedFont(font);
    closeMenus();
  };

  const applyFontSize = (size: string) => {
    editor.update(() => {
      const sel = $getSelection();
      if (!$isRangeSelection(sel)) return;
      sel.getNodes().forEach((node) => {
        const dom = editor.getElementByKey(node.getKey());
        if (dom) dom.style.fontSize = size;
      });
    });
    setSelectedSize(size);
    closeMenus();
  };

  const applyColor = (color: string, type: 'color' | 'bg') => {
    editor.update(() => {
      const sel = $getSelection();
      if (!$isRangeSelection(sel)) return;
      sel.getNodes().forEach((node) => {
        const dom = editor.getElementByKey(node.getKey());
        if (dom) {
          if (type === 'color') dom.style.color = color;
          else dom.style.backgroundColor = color === 'transparent' ? '' : color;
        }
      });
    });
    closeMenus();
  };

  const applyLineHeight = (lh: string) => {
    editor.update(() => {
      const sel = $getSelection();
      if (!$isRangeSelection(sel)) return;
      sel.getNodes().forEach((node) => {
        const dom = editor.getElementByKey(node.getKey());
        if (dom) dom.style.lineHeight = lh;
      });
    });
    closeMenus();
  };

  const applyLetterSpacing = (ls: string) => {
    editor.update(() => {
      const sel = $getSelection();
      if (!$isRangeSelection(sel)) return;
      sel.getNodes().forEach((node) => {
        const dom = editor.getElementByKey(node.getKey());
        if (dom) dom.style.letterSpacing = ls === 'Normal' ? '' : ls;
      });
    });
    closeMenus();
  };

  const insertChar = (char: string) => {
    editor.update(() => {
      const sel = $getSelection();
      if ($isRangeSelection(sel)) sel.insertNodes([$createTextNode(char)]);
    });
  };

  const insertTable = (rows: number, cols: number) => {
    editor.focus();
    // Use a slightly longer delay to ensure stable focus and selection
    setTimeout(() => {
      editor.update(() => {
        let selection = $getSelection();
        if (!$isRangeSelection(selection)) {
          const root = $getRoot();
          // Force a paragraph if the editor is completely empty
          if (root.isEmpty()) {
            const p = $createParagraphNode();
            root.append(p);
            p.select();
          } else {
            root.selectEnd();
          }
          selection = $getSelection();
        }

        if ($isRangeSelection(selection)) {
          editor.dispatchCommand(INSERT_TABLE_COMMAND, {
            columns: cols.toString(),
            rows: rows.toString(),
            includeHeaders: true
          });
        }
      });
    }, 100);
    closeMenus();
  };

  const insertDate = () => {
    const d = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    insertChar(d);
    closeMenus();
  };

  const insertTime = () => {
    const t = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    insertChar(t);
    closeMenus();
  };

  const insertPageBreak = () => {
    insertChar('\n\n--- PAGE BREAK ---\n\n');
    closeMenus();
  };

  const insertLink = () => {
    if (!linkUrl) return;
    editor.update(() => {
      const sel = $getSelection();
      if ($isRangeSelection(sel)) {
        const text = sel.getTextContent() || linkUrl;
        sel.insertNodes([$createTextNode(text)]);
      }
    });
    closeMenus();
    setLinkUrl('');
  };

  const clearFormatting = () => {
    editor.update(() => {
      const sel = $getSelection();
      if (!$isRangeSelection(sel)) return;
      const fmts: Array<'bold' | 'italic' | 'underline' | 'strikethrough' | 'code' | 'subscript' | 'superscript' | 'highlight'> =
        ['bold', 'italic', 'underline', 'strikethrough', 'code', 'subscript', 'superscript', 'highlight'];
      fmts.forEach(f => { if (sel.hasFormat(f)) editor.dispatchCommand(FORMAT_TEXT_COMMAND, f); });
      $setBlocksType(sel, () => $createParagraphNode());
    });
  };

  const transformCase = (mode: 'upper' | 'lower' | 'title' | 'capitalize') => {
    editor.update(() => {
      const sel = $getSelection();
      if (!$isRangeSelection(sel)) return;
      const text = sel.getTextContent();
      let t = text;
      if (mode === 'upper') t = text.toUpperCase();
      else if (mode === 'lower') t = text.toLowerCase();
      else if (mode === 'title') t = text.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
      else if (mode === 'capitalize') t = text.charAt(0).toUpperCase() + text.slice(1);
      sel.insertNodes([$createTextNode(t)]);
    });
    closeMenus();
  };

  const handleFind = () => {
    if (!findText) return;
    const el = document.querySelector('.editor-content');
    if (el && (window as any).find) (window as any).find(findText);
    closeMenus();
  };

  const handlePrint = () => {
    window.print();
    closeMenus();
  };

  const toggleFullscreen = () => {
    const el = document.querySelector('.editor-wrapper');
    if (!isFullscreen) {
      el?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setIsFullscreen(!isFullscreen);
    closeMenus();
  };

  const selectAll = () => {
    editor.update(() => {
      const root = $getRoot();
      root.selectEnd();
    });
  };

  const duplicateLine = () => {
    editor.update(() => {
      const sel = $getSelection();
      if ($isRangeSelection(sel)) {
        const text = sel.getTextContent();
        sel.insertNodes([$createTextNode('\n' + text)]);
      }
    });
  };

  // Clause library
  const toggleClauses = async () => {
    if (openMenu !== 'clauses') {
      try {
        const { data } = await api.get('/clauses');
        setClauses(data);
        setOpenMenu('clauses');
      } catch (e) { console.error(e); }
    } else closeMenus();
  };

  const injectClause = useCallback((content: string) => {
    editor.update(() => {
      const sel = $getSelection();
      if ($isRangeSelection(sel)) sel.insertNodes([$createTextNode(content)]);
    });
    closeMenus();
  }, [editor]);

  // ─── Image upload ─────────────────────────────────────────
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.type === 'image') {
        const backendUrl = (api.defaults.baseURL || 'http://localhost:5000/api').replace('/api', '');
        const fullUrl = data.url.startsWith('http') ? data.url : `${backendUrl}${data.url}`;
        editor.update(() => {
          const imageNode = $createImageNode({
            src: fullUrl,
            altText: data.filename,
          });
          $insertNodes([imageNode]);
        });
      }
    } catch (err) {
      console.error('Image upload error:', err);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };



  // ─── RENDER ────────────────────────────────────────────────
  return (
    <div className="relative editor-toolbar">
      {/* ═══ ROW 1 ═══ */}
      <div className="bg-white border-b border-slate-100 px-2 py-1  flex items-center flex-wrap gap-y-0.5 sticky top-0 z-20">

        {/* Undo / Redo */}
        <ToolBtn onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)} title="Undo (Ctrl+Z)"><Undo size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)} title="Redo (Ctrl+Y)"><Redo size={15} /></ToolBtn>
        <Divider />

        {/* Block Type */}
        <DropdownMenu
          trigger={
            <button className="flex items-center space-x-1 px-2 py-1 hover:bg-slate-100 rounded-md text-xs font-semibold text-slate-700 min-w-[100px]">
              <Pilcrow size={12} /><span>{selectedBlock}</span><ChevronDown size={10} />
            </button>
          }
          open={openMenu === 'block'} onToggle={() => toggleMenu('block')} menuRef={{ current: menuRefs.current['block'] } as any} width="w-44"
        >
          {BLOCK_TYPES.map(b => (
            <button key={b.value} onClick={() => switchBlock(b.value)}
              className={`w-full px-3 py-2 text-left text-xs font-semibold flex items-center space-x-2 ${selectedBlock === b.label ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}>
              {b.icon}<span>{b.label}</span>
            </button>
          ))}
        </DropdownMenu>
        <Divider />

        {/* Font Family */}
        <DropdownMenu
          trigger={
            <button className="flex items-center space-x-1 px-2 py-1 hover:bg-slate-100 rounded-md text-xs font-semibold text-slate-700 min-w-[90px] max-w-[120px] truncate">
              <Type size={12} /><span className="truncate">{selectedFont}</span><ChevronDown size={10} />
            </button>
          }
          open={openMenu === 'font'} onToggle={() => toggleMenu('font')} menuRef={{ current: menuRefs.current['font'] } as any} width="w-52"
        >
          {FONT_FAMILIES.map(f => (
            <button key={f} onClick={() => applyFont(f)}
              className={`w-full px-3 py-1.5 text-left text-xs font-medium ${selectedFont === f ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}
              style={{ fontFamily: f === 'Default' ? 'inherit' : f }}>
              {f}
            </button>
          ))}
        </DropdownMenu>
        <Divider />

        {/* Font Size */}
        <DropdownMenu
          trigger={
            <button className="flex items-center space-x-1 px-2 py-1 hover:bg-slate-100 rounded-md text-xs font-semibold text-slate-700 min-w-[50px]">
              <span>{selectedSize}</span><ChevronDown size={10} />
            </button>
          }
          open={openMenu === 'size'} onToggle={() => toggleMenu('size')} menuRef={{ current: menuRefs.current['size'] } as any} width="w-28"
        >
          {FONT_SIZES.map(s => (
            <button key={s} onClick={() => applyFontSize(s)}
              className={`w-full px-3 py-1.5 text-left text-xs font-medium ${selectedSize === s ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}>
              {s}
            </button>
          ))}
        </DropdownMenu>
        <Divider />

        {/* Text Formatting */}
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')} title="Bold (Ctrl+B)" active={isBold}><Bold size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')} title="Italic (Ctrl+I)" active={isItalic}><Italic size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')} title="Underline (Ctrl+U)" active={isUnderline}><Underline size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')} title="Strikethrough" active={isStrikethrough}><Strikethrough size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'code')} title="Inline Code" active={isCode}><Code size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'superscript')} title="Superscript" active={isSuperscript}><Superscript size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'subscript')} title="Subscript" active={isSubscript}><Subscript size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'highlight')} title="Highlight" active={isHighlight}><Highlighter size={15} /></ToolBtn>
        <Divider />

        {/* Text Color */}
        <DropdownMenu
          trigger={
            <button className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500" title="Text Color">
              <div className="flex flex-col items-center"><Type size={13} /><div className="w-4 h-0.5 rounded-full bg-red-500 mt-px" /></div>
            </button>
          }
          open={openMenu === 'textColor'} onToggle={() => toggleMenu('textColor')} menuRef={{ current: menuRefs.current['textColor'] } as any} width="w-auto"
        >
          <div className="p-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">Text Color</div>
            <div className="grid grid-cols-8 gap-1">{TEXT_COLORS.map(c => (
              <button key={c} onClick={() => applyColor(c, 'color')} className="w-6 h-6 rounded border border-slate-200 hover:scale-125 transition-transform" style={{ backgroundColor: c }} />
            ))}</div>
          </div>
        </DropdownMenu>

        {/* Highlight Color */}
        <DropdownMenu
          trigger={
            <button className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500" title="Background Color">
              <div className="flex flex-col items-center"><Palette size={13} /><div className="w-4 h-0.5 rounded-full bg-yellow-300 mt-px" /></div>
            </button>
          }
          open={openMenu === 'bgColor'} onToggle={() => toggleMenu('bgColor')} menuRef={{ current: menuRefs.current['bgColor'] } as any} width="w-auto"
        >
          <div className="p-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">Highlight Color</div>
            <div className="grid grid-cols-8 gap-1">{HIGHLIGHT_COLORS.map((c, i) => (
              <button key={i} onClick={() => applyColor(c, 'bg')} className="w-6 h-6 rounded border border-slate-200 hover:scale-125 transition-transform" style={{ backgroundColor: c === 'transparent' ? '#fff' : c }}>
                {c === 'transparent' && <span className="text-[8px] text-slate-400">✕</span>}
              </button>
            ))}</div>
          </div>
        </DropdownMenu>
        <Divider />

        {/* Alignment */}
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'left')} title="Align Left"><AlignLeft size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'center')} title="Align Center"><AlignCenter size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'right')} title="Align Right"><AlignRight size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'justify')} title="Justify"><AlignJustify size={15} /></ToolBtn>
        <Divider />

        {/* Lists */}
        <ToolBtn onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)} title="Bullet List"><List size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)} title="Numbered List"><ListOrdered size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined)} title="Check List"><ListChecks size={15} /></ToolBtn>
        <Divider />

        {/* Indent / Outdent */}
        <ToolBtn onClick={() => editor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined)} title="Indent (Tab)"><Indent size={15} /></ToolBtn>
        <ToolBtn onClick={() => editor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined)} title="Outdent (Shift+Tab)"><Outdent size={15} /></ToolBtn>
      </div>

      <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />

      {/* ═══ ROW 2 ═══ */}
      <div className="bg-slate-50/80 border-b border-slate-100 px-2 py-1 flex items-center flex-wrap gap-y-0.5 sticky top-[36px] z-20">

        {/* Insert Clause (moved to left side) */}
        <DropdownMenu
          trigger={
            <button className="flex items-center space-x-1.5 px-3 py-1 bg-brand-50 text-brand-600 rounded-lg text-[10px] font-bold hover:bg-brand-100 uppercase tracking-widest flex-shrink-0">
              <Plus size={12} /><span>Insert Clause</span>
            </button>
          }
          open={openMenu === 'clauses'} onToggle={toggleClauses} menuRef={{ current: menuRefs.current['clauses'] } as any} width="w-80" align="left"
        >
          <div className="p-3 space-y-2">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-slate-900 text-xs">Clause Library</h4>
              <button onClick={closeMenus} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>
            </div>
            {clauses.map(clause => (
              <div key={clause.id} onClick={() => injectClause(clause.content)}
                className="p-2.5 border border-slate-100 rounded-xl hover:border-brand-300 hover:bg-brand-50 cursor-pointer transition-all group">
                <div className="font-bold text-[10px] text-slate-900 group-hover:text-brand-600 mb-0.5">{clause.title}</div>
                <div className="text-[9px] text-slate-500 line-clamp-2">{clause.content}</div>
              </div>
            ))}
            {clauses.length === 0 && <p className="text-xs text-slate-400 text-center py-3">No clauses available.</p>}
          </div>
        </DropdownMenu>
        <Divider />

        {/* Upload Image */}
        <button
          onClick={() => imageInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center space-x-1 px-2 py-1 hover:bg-white rounded-md text-xs font-semibold text-slate-600 disabled:opacity-50"
          title="Upload Image"
        >
          <Image size={13} /><span>Image</span>
        </button>

        <Divider />

        {/* Line Height */}
        <DropdownMenu
          trigger={<button className="flex items-center space-x-1 px-2 py-1 hover:bg-white rounded-md text-xs font-semibold text-slate-600" title="Line Height"><ArrowUpDown size={12} /><span>Spacing</span><ChevronDown size={10} /></button>}
          open={openMenu === 'lineHeight'} onToggle={() => toggleMenu('lineHeight')} menuRef={{ current: menuRefs.current['lineHeight'] } as any} width="w-40"
        >
          <div className="text-[10px] font-bold text-slate-400 uppercase px-3 pt-2 pb-1">Line Height</div>
          {LINE_HEIGHTS.map(lh => (
            <button key={lh} onClick={() => applyLineHeight(lh)} className="w-full px-3 py-1.5 text-left text-xs font-medium text-slate-600 hover:bg-slate-50">{lh}</button>
          ))}
          <div className="border-t border-slate-100 mt-1 pt-1">
            <div className="text-[10px] font-bold text-slate-400 uppercase px-3 pt-1 pb-1">Letter Spacing</div>
            {LETTER_SPACINGS.map(ls => (
              <button key={ls} onClick={() => applyLetterSpacing(ls)} className="w-full px-3 py-1.5 text-left text-xs font-medium text-slate-600 hover:bg-slate-50">{ls}</button>
            ))}
          </div>
        </DropdownMenu>
        <Divider />

        {/* Case Transform */}
        <DropdownMenu
          trigger={<button className="flex items-center space-x-1 px-2 py-1 hover:bg-white rounded-md text-xs font-semibold text-slate-600" title="Change Case"><CaseSensitive size={13} /><span>Case</span><ChevronDown size={10} /></button>}
          open={openMenu === 'case'} onToggle={() => toggleMenu('case')} menuRef={{ current: menuRefs.current['case'] } as any} width="w-40"
        >
          <button onClick={() => transformCase('upper')} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><CaseUpper size={13} /><span>UPPERCASE</span></button>
          <button onClick={() => transformCase('lower')} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><CaseLower size={13} /><span>lowercase</span></button>
          <button onClick={() => transformCase('title')} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Type size={13} /><span>Title Case</span></button>
          <button onClick={() => transformCase('capitalize')} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><CaseSensitive size={13} /><span>Capitalize first</span></button>
        </DropdownMenu>
        <Divider />

        {/* Insert Menu */}
        <DropdownMenu
          trigger={<button className="flex items-center space-x-1 px-2 py-1 hover:bg-white rounded-md text-xs font-semibold text-slate-600"><Plus size={12} /><span>Insert</span><ChevronDown size={10} /></button>}
          open={openMenu === 'insert'} onToggle={() => toggleMenu('insert')} menuRef={{ current: menuRefs.current['insert'] } as any} width="w-48"
        >
          <button onClick={() => { editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined); closeMenus(); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Minus size={13} /><span>Horizontal Rule</span></button>
          <button onClick={() => { closeMenus(); setOpenMenu('link'); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Link size={13} /><span>Link</span></button>
          <button onClick={() => { closeMenus(); setOpenMenu('table'); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Table size={13} /><span>Table</span></button>
          <button onClick={insertDate} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><CalendarDays size={13} /><span>Current Date</span></button>
          <button onClick={insertTime} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Clock size={13} /><span>Current Time</span></button>
          <button onClick={insertPageBreak} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><SeparatorHorizontal size={13} /><span>Page Break</span></button>
          <button onClick={() => { closeMenus(); setOpenMenu('specialChar'); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Hash size={13} /><span>Special Characters</span></button>
          <button onClick={() => { closeMenus(); setOpenMenu('emoji'); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Smile size={13} /><span>Emoji</span></button>
          <div className="border-t border-slate-100 mt-1"></div>
          <button onClick={() => { insertChar('Signature: ____________________'); closeMenus(); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><FileText size={13} /><span>Signature Line</span></button>
          <button onClick={() => { insertChar(`Date: ${new Date().toLocaleDateString()}\nWitness: ____________________`); closeMenus(); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><BookOpen size={13} /><span>Witness Block</span></button>
          <button onClick={() => { insertChar('\n[CONFIDENTIAL]\n'); closeMenus(); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><EyeOff size={13} /><span>Confidential Stamp</span></button>
          <button onClick={() => { insertChar('\nIN WITNESS WHEREOF, the parties have executed this Agreement as of the date first above written.\n'); closeMenus(); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Award size={13} /><span>Witness Clause</span></button>
        </DropdownMenu>
        <Divider />

        {/* Special Characters (standalone button) */}
        <DropdownMenu
          trigger={<button className="p-1.5 rounded-md hover:bg-white text-slate-500" title="Special Characters"><Hash size={14} /></button>}
          open={openMenu === 'specialChar'} onToggle={() => toggleMenu('specialChar')} menuRef={{ current: menuRefs.current['specialChar'] } as any} width="w-auto"
        >
          <div className="p-2 w-72">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">Special Characters ({SPECIAL_CHARACTERS.length})</div>
            <div className="grid grid-cols-10 gap-1">{SPECIAL_CHARACTERS.map((c, i) => (
              <button key={i} onClick={() => insertChar(c)} className="w-6 h-6 rounded border border-slate-100 hover:bg-brand-50 hover:border-brand-300 text-sm flex items-center justify-center transition-all" title={c}>{c}</button>
            ))}</div>
          </div>
        </DropdownMenu>

        {/* Emoji */}
        <DropdownMenu
          trigger={<button className="p-1.5 rounded-md hover:bg-white text-slate-500" title="Emoji"><Smile size={14} /></button>}
          open={openMenu === 'emoji'} onToggle={() => toggleMenu('emoji')} menuRef={{ current: menuRefs.current['emoji'] } as any} width="w-auto" align="left"
        >
          <div className="p-2 w-72">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">Emoji ({EMOJIS.length})</div>
            <div className="grid grid-cols-10 gap-1">{EMOJIS.map((e, i) => (
              <button key={i} onClick={() => insertChar(e)} className="w-6 h-6 rounded hover:bg-brand-50 text-sm flex items-center justify-center transition-all hover:scale-125">{e}</button>
            ))}</div>
          </div>
        </DropdownMenu>
        <Divider />

        {/* Table insert */}
        <DropdownMenu
          trigger={<button className="p-1.5 rounded-md hover:bg-white text-slate-500" title="Insert Table"><Table size={14} /></button>}
          open={openMenu === 'table'} onToggle={() => toggleMenu('table')} menuRef={{ current: menuRefs.current['table'] } as any} width="w-36"
        >
          {TABLE_SIZES.map((t, i) => (
            <button key={i} onClick={() => insertTable(t.rows, t.cols)} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2">
              <Table size={12} /><span>{t.label} Table</span>
            </button>
          ))}
        </DropdownMenu>
        <Divider />

        {/* Tools menu */}
        <DropdownMenu
          trigger={<button className="flex items-center space-x-1 px-2 py-1 hover:bg-white rounded-md text-xs font-semibold text-slate-600"><Braces size={12} /><span>Tools</span><ChevronDown size={10} /></button>}
          open={openMenu === 'tools'} onToggle={() => toggleMenu('tools')} menuRef={{ current: menuRefs.current['tools'] } as any} width="w-44"
        >
          <button onClick={() => { closeMenus(); setOpenMenu('findReplace'); }} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Search size={13} /><span>Find & Replace</span></button>
          <button onClick={handlePrint} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Printer size={13} /><span>Print</span></button>
          <button onClick={toggleFullscreen} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Maximize size={13} /><span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span></button>
          <button onClick={selectAll} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><FileText size={13} /><span>Select All</span></button>
          <button onClick={duplicateLine} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><Copy size={13} /><span>Duplicate Line</span></button>
          <button onClick={clearFormatting} className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-2"><RemoveFormatting size={13} /><span>Clear Formatting</span></button>
        </DropdownMenu>
        <Divider />

        {/* Insert Link button */}
        <DropdownMenu
          trigger={<button className="p-1.5 rounded-md hover:bg-white text-slate-500" title="Insert Link"><Link size={14} /></button>}
          open={openMenu === 'link'} onToggle={() => toggleMenu('link')} menuRef={{ current: menuRefs.current['link'] } as any} width="w-72"
        >
          <div className="p-3">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Insert Link</div>
            <div className="flex space-x-2">
              <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://example.com"
                className="flex-1 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none" onKeyDown={(e) => e.key === 'Enter' && insertLink()} />
              <button onClick={insertLink} className="px-3 py-1.5 bg-brand-600 text-white rounded-lg text-xs font-bold">Insert</button>
            </div>
          </div>
        </DropdownMenu>
        <Divider />

        {/* Find & Replace */}
        <DropdownMenu
          trigger={<button className="p-1.5 rounded-md hover:bg-white text-slate-500" title="Find & Replace"><Search size={14} /></button>}
          open={openMenu === 'findReplace'} onToggle={() => toggleMenu('findReplace')} menuRef={{ current: menuRefs.current['findReplace'] } as any} width="w-72"
        >
          <div className="p-3 space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Find & Replace</div>
            <input value={findText} onChange={(e) => setFindText(e.target.value)} placeholder="Find..."
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none" />
            <input value={replaceText} onChange={(e) => setReplaceText(e.target.value)} placeholder="Replace with..."
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none" />
            <div className="flex space-x-2">
              <button onClick={handleFind} className="flex-1 px-2 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">Find</button>
              <button onClick={closeMenus} className="flex-1 px-2 py-1.5 bg-brand-600 text-white rounded-lg text-xs font-bold">Done</button>
            </div>
          </div>
        </DropdownMenu>
        <Divider />

        {/* Word Count */}
        <div className="ml-auto flex items-center space-x-2 px-2 text-[10px] font-semibold text-slate-400 select-none">
          <span>{wordCount.words} words</span>
          <span>•</span>
          <span>{wordCount.chars} chars</span>
          <span>•</span>
          <span>{wordCount.lines} lines</span>
        </div>
      </div>
    </div>
  );
};

export default LexicalToolbar;
