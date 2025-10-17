// src/components/RichTextEditor.tsx
import React, { useEffect } from 'react';

// Prism 语法高亮
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism.css';

// Lexical 核心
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

// 节点
import { HeadingNode, QuoteNode,$createHeadingNode } from '@lexical/rich-text';
import { ListNode, ListItemNode, INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND } from '@lexical/list';
import { LinkNode, TOGGLE_LINK_COMMAND } from '@lexical/link';
import { HorizontalRuleNode } from '@lexical/react/LexicalHorizontalRuleNode';
import { CodeNode, CodeHighlightNode } from '@lexical/code';

import {$getSelection, $createParagraphNode, FORMAT_TEXT_COMMAND} from 'lexical';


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

    const insertLink = () => {
        const url = window.prompt('请输入链接 (例如 https://example.com)：');
        if (!url) return;
        editor.dispatchCommand(TOGGLE_LINK_COMMAND, url);
    };

    const setHeading = (level: 1 | 2 | 3) => {
        editor.update(() => {
            const selection = $getSelection();
            if (!selection) return;

            // 遍历当前选中的节点并替换为对应 heading
            const nodes = selection.getNodes();
            nodes.forEach(node => {
                const heading = $createHeadingNode(`h${level}`);
                node.replace(heading);
            });
        });
    };

    return (
        <div className="flex flex-wrap gap-2 border-b border-gray-300 pb-2 mb-2">
            <button onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')} className="px-2 py-1 border rounded hover:bg-gray-100">B</button>
            <button onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')} className="px-2 py-1 border rounded hover:bg-gray-100 italic">I</button>
            <button onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')} className="px-2 py-1 border rounded hover:bg-gray-100 underline">U</button>
            <button onClick={() => setHeading(1)} className="px-2 py-1 border rounded hover:bg-gray-100">H1</button>
            <button onClick={() => setHeading(2)} className="px-2 py-1 border rounded hover:bg-gray-100">H2</button>
            <button onClick={() => setHeading(3)} className="px-2 py-1 border rounded hover:bg-gray-100">H3</button>
            <button onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)} className="px-2 py-1 border rounded hover:bg-gray-100">• 列表</button>
            <button onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)} className="px-2 py-1 border rounded hover:bg-gray-100">1. 列表</button>
            <button onClick={insertLink} className="px-2 py-1 border rounded hover:bg-gray-100">🔗 链接</button>
        </div>
    );
}

/* -------------------------
   编辑器主体
------------------------- */
function EditorBody() {
    const [editor] = useLexicalComposerContext();

    const handleChange = (editorState: any) => {
        try {
            editorState.read(() => {
                const json = { text: editor.getEditorState().toJSON() };
                localStorage.setItem('lexical-content', JSON.stringify(json));
            });
        } catch (e) {
            console.warn('Failed to persist lexical state', e);
        }
    };

    useEffect(() => {
        Prism.highlightAll();
    });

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
            <div className="border p-4 rounded shadow-sm max-w-2xl mx-auto">
                <Toolbar />
                <EditorBody />
            </div>
        </LexicalComposer>
    );
}
