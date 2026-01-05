import { useState } from 'react';
import { type CropRect, ImageCropper } from './components/ImageCropper';

import './App.css'

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [rect, setRect] = useState<CropRect | null>(null);

  async function upload() {
    if (!file || !rect) return;

    const fd = new FormData();
    fd.append("image", file);
    fd.append("cropJson", JSON.stringify(rect));

    // このAPIはこのappでは定義していないので、ここでエラーになるハズ
    // Next.jsの場合を想定して書いている
    const res = await fetch("http://localhost/api/upload", {
      method: "POST",
      body: fd,
    });

    if (!res.ok) {
      const t = await res.text();
      alert(t);
      return;
    }

    alert("アップロード完了");
  }

  return (
    <div className="upload-result">
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />

      <ImageCropper
        file={file}
        onChangeCropRect={setRect}
      />

      <button
        disabled={!file || !rect}
        onClick={() => void upload()}
      >
        座標と画像を送る
      </button>
    </div>
  );
}

export default App;
