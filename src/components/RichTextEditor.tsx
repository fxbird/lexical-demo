// React 核心
import React, { useEffect } from 'react';

// Lexical 核心组件
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';

// 插件
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { MarkdownShortcutPlugin } from '@lexical/react/LexicalMarkdownShortcutPlugin';

// 核心命令与工具
import {
    $getSelection,
    $createParagraphNode,
    COMMAND_PRIORITY_EDITOR,
    FORMAT_TEXT_COMMAND,
    UNDO_COMMAND,
    REDO_COMMAND,
    $insertNodes,
} from 'lexical';

// 富文本节点
import { $createQuoteNode, HeadingNode, QuoteNode } from '@lexical/rich-text';

// 列表节点与命令
import { ListNode, ListItemNode, INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND } from '@lexical/list';

// 链接节点与命令
import { LinkNode, TOGGLE_LINK_COMMAND } from '@lexical/link';

// 水平分割线节点与命令
import { HorizontalRuleNode, INSERT_HORIZONTAL_RULE_COMMAND } from '@lexical/react/LexicalHorizontalRuleNode';

// 代码块节点
import { CodeNode, CodeHighlightNode, $createCodeNode } from '@lexical/code';

// Prism 高亮
import Prism from 'prismjs';
import 'prismjs/themes/prism.css';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-markup'; // 新增：支持 HTML/Markup 高亮

// Tailwind 样式主题
const theme = {
    paragraph: 'mb-2',
    heading: 'font-bold',
    quote: 'italic text-gray-600 pl-4 border-l-2 border-gray-200',
    code: 'bg-gray-100 p-1 rounded font-mono text-sm',
};

// Editor 配置
const editorConfig = {
    namespace: 'MyRichTextEditor',
    theme,
    onError(error: any) {
        console.error('Lexical error:', error);
    },
    nodes: [
        HeadingNode,
        QuoteNode,
        ListNode,
        ListItemNode,
        LinkNode,
        HorizontalRuleNode,
        CodeNode,
        CodeHighlightNode,
    ],
};

/* -------------------------
   工具栏
------------------------- */
function Toolbar() {
    const [editor] = useLexicalComposerContext();

    const formatText = (format: 'bold' | 'italic' | 'underline' | 'strikethrough') => {
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, format);
    };

    const setHeading = (level: 1 | 2 | 3) => {
        editor.update(() => {
            const selection = $getSelection();
            if (!selection) return;
            const nodes = selection.getNodes();
            nodes.forEach(node => {
                node.replace(new HeadingNode(`h${level}`));
            });
        });
    };

    const insertParagraph = () => {
        editor.update(() => {
            const selection = $getSelection();
            if (!selection) return;
            const nodes = selection.getNodes();
            nodes.forEach(node => node.replace($createParagraphNode()));
        });
    };

    const insertQuote = () => {
        editor.update(() => {
            const selection = $getSelection();
            if (!selection) return;
            const nodes = selection.getNodes();
            nodes.forEach(node => node.replace($createQuoteNode()));
        });
    };

    const insertLink = () => {
        const url = window.prompt('请输入链接 (例如 https://example.com)：');
        if (!url) return;
        editor.dispatchCommand(TOGGLE_LINK_COMMAND, url);
    };

    const insertHorizontalRule = () => editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined);

    const insertCodeBlock = () => {
        editor.update(() => {
            const selection = $getSelection();
            if (!selection) return;
            const codeNode = $createCodeNode();
            $insertNodes([codeNode]);
            codeNode.selectNext(0, 0); // 聚焦到代码块
        });
    };

    const insertUnorderedList = () => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
    const insertOrderedList = () => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
    const undo = () => editor.dispatchCommand(UNDO_COMMAND, undefined);
    const redo = () => editor.dispatchCommand(REDO_COMMAND, undefined);

    return (
        <div className="flex flex-wrap gap-2 border-b border-gray-300 pb-2 mb-2">
            <button onClick={() => formatText('bold')} className="px-2 py-1 border rounded hover:bg-gray-100">B</button>
            <button onClick={() => formatText('italic')} className="px-2 py-1 border rounded hover:bg-gray-100 italic">I</button>
            <button onClick={() => formatText('underline')} className="px-2 py-1 border rounded hover:bg-gray-100 underline">U</button>
            <button onClick={() => formatText('strikethrough')} className="px-2 py-1 border rounded hover:bg-gray-100 line-through">S</button>
            <button onClick={() => setHeading(1)} className="px-2 py-1 border rounded hover:bg-gray-100">H1</button>
            <button onClick={() => setHeading(2)} className="px-2 py-1 border rounded hover:bg-gray-100">H2</button>
            <button onClick={() => setHeading(3)} className="px-2 py-1 border rounded hover:bg-gray-100">H3</button>
            <button onClick={insertParagraph} className="px-2 py-1 border rounded hover:bg-gray-100">段落</button>
            <button onClick={insertQuote} className="px-2 py-1 border rounded hover:bg-gray-100">引用</button>
            <button onClick={insertUnorderedList} className="px-2 py-1 border rounded hover:bg-gray-100">• 列表</button>
            <button onClick={insertOrderedList} className="px-2 py-1 border rounded hover:bg-gray-100">1. 列表</button>
            <button onClick={insertLink} className="px-2 py-1 border rounded hover:bg-gray-100">🔗 链接</button>
            <button onClick={insertHorizontalRule} className="px-2 py-1 border rounded hover:bg-gray-100">— 分割线</button>
            <button onClick={insertCodeBlock} className="px-2 py-1 border rounded hover:bg-gray-100">代码块</button>
            <button onClick={undo} className="px-2 py-1 border rounded hover:bg-gray-100">撤销</button>
            <button onClick={redo} className="px-2 py-1 border rounded hover:bg-gray-100">重做</button>
        </div>
    );
}

/* -------------------------
   编辑器主体
------------------------- */
function EditorBody() {
    const [editor] = useLexicalComposerContext();

    const handleChange = (editorState: any) => {
        editorState.read(() => {
            // 可以持久化或调试
            console.log('Editor changed');
        });
    };

    useEffect(() => {
        // 确保 Prism 已加载
        if (typeof Prism !== 'undefined') {
            Prism.highlightAll();
        } else {
            console.error('Prism is not loaded');
        }
    }, []); // 空依赖数组，确保只在组件挂载时运行

    return (
        <>
            <RichTextPlugin
                contentEditable={<ContentEditable className="min-h-[200px] outline-none p-2 leading-relaxed" />}
                placeholder={<div className="text-gray-400">开始输入…</div>}
            />
            <HistoryPlugin />
            <ListPlugin />
            <LinkPlugin />
            <MarkdownShortcutPlugin />
            <OnChangePlugin onChange={handleChange} />
        </>
    );
}

/* -------------------------
   导出组件
------------------------- */
export default function RichTextEditor() {
    return (
        <LexicalComposer initialConfig={editorConfig}>
            <div className="border p-4 rounded shadow-sm max-w-3xl mx-auto">
                <Toolbar />
                <EditorBody />
            </div>
        </LexicalComposer>
    );
}
