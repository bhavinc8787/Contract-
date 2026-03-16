import { useEffect, useState } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { Save, ChevronLeft, Send } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import LexicalToolbar from './LexicalToolbar';
import api from '../../services/api';

import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $getRoot, $createParagraphNode, $createTextNode } from 'lexical';

import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { CheckListPlugin } from '@lexical/react/LexicalCheckListPlugin';
import { TablePlugin } from '@lexical/react/LexicalTablePlugin';
import { HorizontalRulePlugin } from '@lexical/react/LexicalHorizontalRulePlugin';
import { HorizontalRuleNode } from '@lexical/react/LexicalHorizontalRuleNode';
import { ListNode, ListItemNode } from '@lexical/list';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { TableNode, TableCellNode, TableRowNode } from '@lexical/table';
import { CodeNode, CodeHighlightNode } from '@lexical/code';
import { LinkNode, AutoLinkNode } from '@lexical/link';
import { ImageNode } from './ImageNode';



const LoadContentPlugin = ({ content }: { content: string }) => {
  const [editor] = useLexicalComposerContext();
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  useEffect(() => {
    if (content && isFirstLoad) {
      editor.update(() => {
        const root = $getRoot();
        root.clear();
        const paragraph = $createParagraphNode();
        paragraph.append($createTextNode(content));
        root.append(paragraph);
      });
      setIsFirstLoad(false);
    }
  }, [content, editor, isFirstLoad]);

  return null;
};

const ContractEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchContract = async () => {
        setLoading(true);
        try {
          const { data } = await api.get(`/contracts/${id}`);
          setTitle(data.title);
          setContent(data.content);
        } catch (error) {
          console.error('Error fetching contract:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchContract();
    } else {
      setTitle('Untitled Contract');
    }
  }, [id]);

  const handleAction = async (status: 'DRAFT' | 'REVIEW') => {
    setSaving(true);
    try {
      const payload = { title: title || 'Untitled Contract', content, status };
      if (id) await api.put(`/contracts/${id}`, payload);
      else await api.post('/contracts', payload);
      navigate('/contracts');
    } catch (error) {
      console.error('Error saving contract:', error);
      alert('Failed to save contract');
    } finally {
      setSaving(false);
    }
  };



  const initialConfig = {
    namespace: 'ContractEditor',
    nodes: [
      HeadingNode, ListNode, ListItemNode, QuoteNode,
      TableNode, TableCellNode, TableRowNode,
      CodeNode, CodeHighlightNode, LinkNode, AutoLinkNode,
      HorizontalRuleNode, ImageNode,
    ],
    theme: {
      paragraph: 'text-slate-600 mb-3 leading-relaxed',
      text: {
        bold: 'font-bold',
        italic: 'italic',
        underline: 'underline',
        strikethrough: 'line-through',
        code: 'bg-slate-100 text-rose-600 px-1.5 py-0.5 rounded text-sm font-mono',
        subscript: 'text-xs align-sub',
        superscript: 'text-xs align-super',
        highlight: 'bg-yellow-200',
      },
      heading: {
        h1: 'text-3xl font-extrabold text-slate-900 mb-4 mt-6 leading-tight',
        h2: 'text-2xl font-bold text-slate-900 mb-3 mt-5 leading-snug',
        h3: 'text-xl font-bold text-slate-800 mb-2 mt-4 leading-snug',
        h4: 'text-lg font-bold text-slate-800 mb-2 mt-3',
        h5: 'text-base font-bold text-slate-700 mb-1 mt-2',
        h6: 'text-sm font-bold text-slate-700 mb-1 mt-2 uppercase tracking-wide',
      },
      list: {
        ul: 'list-disc ml-6 mb-4 space-y-1',
        ol: 'list-decimal ml-6 mb-4 space-y-1',
        listitem: 'text-slate-600 leading-relaxed',
        checklist: 'ml-0 mb-4 space-y-1',
        listitemChecked: 'line-through text-slate-400 list-none relative pl-6 before:content-["✓"] before:absolute before:left-0 before:text-emerald-500 before:font-bold',
        listitemUnchecked: 'list-none relative pl-6 text-slate-600 before:content-["☐"] before:absolute before:left-0 before:text-slate-400',
      },
      quote: 'border-l-4 border-brand-400 bg-brand-50/50 pl-5 py-3 pr-4 mb-4 text-slate-600 italic rounded-r-lg',
      code: 'bg-slate-900 text-slate-100 p-4 rounded-xl mb-4 font-mono text-sm overflow-x-auto block',
      link: 'text-brand-600 underline underline-offset-2 hover:text-brand-700 cursor-pointer',
      horizontalRule: 'my-6 border-t-2 border-slate-200',
      table: 'border-collapse border-slate-300 my-6 w-full table-fixed overflow-hidden rounded-xl',
      tableRow: 'border-b border-slate-200 last:border-0',
      tableCell: 'border border-slate-200 p-3 min-w-[100px] text-sm text-slate-600 align-top relative',
      tableCellHeader: 'bg-slate-50 font-bold text-slate-800',
      image: 'my-4',
    },
    onError: (error: Error) => console.error(error),
  };

  const onEditorChange = (editorState: any) => {
    editorState.read(() => {
      const root = $getRoot();
      const text = root.getTextContent();
      setContent(text);
    });
  };

  if (loading) {
    return (
      <div className="p-10 flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 min-h-screen bg-slate-50/50 editor-wrapper">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between pb-6 border-b border-slate-200">
          <div className="flex items-center space-x-4">
            <button onClick={() => navigate('/contracts')} className="p-2 hover:bg-slate-200 rounded-xl transition-colors text-slate-500">
              <ChevronLeft size={24} />
            </button>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-2xl font-bold text-slate-900 bg-transparent outline-none focus:ring-2 focus:ring-brand-500/20 rounded-lg px-2 transition-all w-full md:w-96"
              placeholder="Contract Title"
            />
          </div>
          <div className="flex items-center space-x-3">

            <button
              onClick={() => handleAction('DRAFT')}
              disabled={saving}
              className="flex items-center space-x-2 px-6 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              <Save size={18} />
              <span>{saving ? 'Processing...' : 'Save Draft'}</span>
            </button>
            <button
              onClick={() => handleAction('REVIEW')}
              disabled={saving}
              className="flex items-center space-x-2 px-6 py-2 bg-brand-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-600/20 hover:bg-brand-700 transition-all disabled:opacity-50"
            >
              <Send size={18} />
              <span>{saving ? 'Processing...' : 'Send for Review'}</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 flex flex-col min-h-[70vh] overflow-hidden">
          <LexicalComposer initialConfig={initialConfig}>
            <LexicalToolbar />
            <div className="relative flex-1 p-12 overflow-y-auto min-h-[60vh] editor-content-area">
              <RichTextPlugin
                contentEditable={<ContentEditable className="outline-none min-h-full prose prose-slate max-w-none text-slate-700 font-medium" />}
                placeholder={<div className="absolute top-12 left-12 text-slate-400 font-medium pointer-events-none">Start drafting your contract...</div>}
                ErrorBoundary={LexicalErrorBoundary}
              />
              <HistoryPlugin />
              <ListPlugin />
              <CheckListPlugin />
              <TablePlugin />
              <HorizontalRulePlugin />
              <OnChangePlugin onChange={onEditorChange} />
              <LoadContentPlugin content={content} />
            </div>
          </LexicalComposer>
        </div>
      </div>
    </div>
  );
};

export default ContractEditor;
