'use client';
/*
 * 画像を矩形に切り取るコンポーネント
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import "react-image-crop/dist/ReactCrop.css";

import "./ImageCropper.css";

// 切り取った領域の座標とサイズ
export type CropRect = {
    x: number;
    y: number;
    width: number;
    height: number;
};

// 値をmin～maxの範囲内に収める
function clamp(n: number, min: number, max: number): number {
    return Math.max(min, Math.min(n, max));
}

// 切り取った領域の座標とサイズを、元画像の縦横比に合わせて計算
function toNaturalRect(
    crop: PixelCrop,    // 切り取った領域の座標とサイズ（画面上の座標）
    img: HTMLImageElement,
): CropRect {
    // 元画像の縦横(naturalWidth, naturalHeight)と、
    // 画面上の画像の縦横(width, height)の比を計算
    const scaleX = img.naturalWidth / img.width;
    const scaleY = img.naturalHeight / img.height;
    
    // 画面上の画像の座標を、元画像の縦横比に合わせて計算
    const x = Math.round(crop.x * scaleX);
    const y = Math.round(crop.y * scaleY);
    const width = Math.round(crop.width * scaleX);
    const height = Math.round(crop.height * scaleY);
    
    // 元画像の縦横比に合わせて、切り取った領域の座標とサイズを計算
    const nx = clamp(x, 0, img.naturalWidth);
    const ny = clamp(y, 0, img.naturalHeight);
    const nwidth = clamp(width, 0, img.naturalWidth - nx);
    const nheight = clamp(height, 0, img.naturalHeight - ny);
    
    return {
        x: nx,
        y: ny,
        width: nwidth,
        height: nheight,
    };
}


type ImageCropperProps = {
    file: File | null;
    onChangeCropRect: (rect: CropRect | null) => void;
};
export function ImageCropper({ file, onChangeCropRect }: ImageCropperProps) {
    const [url, setUrl] = useState<string | null>(null);
    const imgRef = useRef<HTMLImageElement | null>(null);

    const [crop, setCrop] = useState<Crop>({
        unit: "px", 
        x: 40,
        y: 40,
        width: 240,
        height: 240,
    });

    const [done, setDone] = useState<PixelCrop | null>(null);

    useEffect(() => {
        if (!file) {
            setUrl(null);
            onChangeCropRect(null);
            return;
        }
        const u = URL.createObjectURL(file);
        setUrl(u);
        return () => URL.revokeObjectURL(u);
    }, [file, onChangeCropRect]);

    const rect = useMemo(() => {
        if (!done || !imgRef.current) return null;
        if (done.width <= 0 || done.height <= 0) return null;
        return toNaturalRect(done, imgRef.current);
    }, [done]);

    useEffect(() => {
        onChangeCropRect(rect);
    }, [rect, onChangeCropRect]);

    if (!url) return null;

    return (
        <div className="image-cropper">
            <ReactCrop
                crop={crop}
                onChange={(_, p) => setCrop(p)}
                onComplete={(c) => setDone(c)}
                keepSelection={true}
            >
                <img
                    ref={imgRef}
                    src={url}
                    alt="to crop"
                    style={{ width: "100%", height: "auto" }}
                />
            </ReactCrop>

            <pre className="crop-rect">
                {rect ? JSON.stringify(rect, null, 2) : "crop未確定"}
            </pre>
        </div>
    );
}
