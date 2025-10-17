import React, { useState } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { $getRoot } from 'lexical';
import { $generateHtmlFromNodes } from '@lexical/html';

export default function Editor() {
    const [textPreview, setTextPreview] = useState('');
    const [htmlPreview, setHtmlPreview] = useState('');
    const [mode, setMode] = useState<'text' | 'html'>('text');

    const initialConfig = {
        namespace: 'MyEditor',
        theme: {
            paragraph: 'my-paragraph',
            bold: 'font-bold',
            italic: 'italic',
        },
        onError: (error: Error) => console.error(error),
    };

    const handleChange = (editorState: any) => {
        editorState.read(() => {
            const root = $getRoot();
            const text = root.getTextContent(); // 纯文本
            setTextPreview(text);

            // 生成 HTML（某些版本需要传 editorState 或 root）
            try {
                const html = $generateHtmlFromNodes(editorState, null);
                setHtmlPreview(html);
            } catch (e) {
                // 兼容性回退：简单用文本作为 HTML 内容
                setHtmlPreview(`<pre>${text.replace(/</g, '&lt;')}</pre>`);
            }
        });
    };

    return (
        <div className="space-y-4">
            <LexicalComposer initialConfig={initialConfig}>
                <div className="flex gap-2 mb-2">
                    <button
                        className={`px-3 py-1 rounded ${mode === 'text' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
                        onClick={() => setMode('text')}
                    >
                        纯文本预览
                    </button>
                    <button
                        className={`px-3 py-1 rounded ${mode === 'html' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
                        onClick={() => setMode('html')}
                    >
                        HTML 预览
                    </button>
                </div>

                <RichTextPlugin
                    contentEditable={<ContentEditable className="editor" />}
                    placeholder={<div>请输入内容...</div>}
                />
                <OnChangePlugin onChange={handleChange} />
            </LexicalComposer>

            <div>
                <h2 className="font-bold">内容预览:</h2>
                <div className="border p-2 rounded bg-gray-50 min-h-[100px]">
                    {mode === 'text' ? (
                        <div className="whitespace-pre-wrap">{textPreview}</div>
                    ) : (
                        <div dangerouslySetInnerHTML={{ __html: htmlPreview }} />
                    )}
                </div>
            </div>
        </div>
    );
}
