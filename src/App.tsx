import React from "react";
import RichTextEditor from "./components/RichTextEditor";

export default function App() {
    return (
        <div className="p-8">
            <h1 className="text-2xl mb-4 font-bold">Lexical 富文本编辑器</h1>
            <RichTextEditor />
        </div>
    );
}
