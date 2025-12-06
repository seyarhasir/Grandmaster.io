import React from 'react';
import { PieceType, PieceColor } from '../types';

interface PieceProps {
    color: PieceColor;
    className?: string;
}

// Professional Staunton-style chess piece designs
// Can also use image files if provided in /public/chess-pieces/ directory
export const PieceIcon: React.FC<PieceProps & { type: PieceType }> = ({ type, color, className }) => {
    const isWhite = color === 'w';
    const colorName = isWhite ? 'white' : 'black';
    const pieceName = type === 'p' ? 'pawn' : type === 'r' ? 'rook' : type === 'n' ? 'knight' : type === 'b' ? 'bishop' : type === 'q' ? 'queen' : 'king';
    
    // Try to use image file first, fallback to SVG
    // Place individual piece images in /public/chess-pieces/ directory
    const imagePathSvg = `/chess-pieces/${pieceName}-${colorName}.svg`;
    const imagePathPng = `/chess-pieces/${pieceName}-${colorName}.png`;
    
    // Try to load image files - will fallback to SVG if not found
    // To use your images: 
    // 1. Create /public/chess-pieces/ directory
    // 2. Extract each piece from your image
    // 3. Save as: pawn-white.svg, pawn-black.svg, rook-white.svg, etc.
    // 4. Set useImageFiles to true
    const useImageFiles = true; // Set to true when you add the image files
    
    if (useImageFiles) {
        return (
            <img 
                src={imagePathSvg} 
                alt={`${colorName} ${pieceName}`}
                className={className}
                style={{
                    objectFit: 'contain',
                    width: '100%',
                    height: '100%',
                    filter: isWhite 
                        ? 'drop-shadow(0px 2px 4px rgba(0,0,0,0.4))' 
                        : 'drop-shadow(0px 2px 4px rgba(0,0,0,0.5))',
                }}
                onError={(e) => {
                    // Fallback to PNG if SVG doesn't exist
                    const target = e.target as HTMLImageElement;
                    if (!target.src.includes('.png')) {
                        target.src = imagePathPng;
                    }
                }}
            />
        );
    }
    
    const fill = isWhite ? '#ffffff' : '#1e293b'; // White or dark slate
    const stroke = isWhite ? '#475569' : '#ffffff'; // Slate-600 or White
    const strokeWidth = 1.5;

    const renderPath = () => {
        switch (type) {
            case 'p': // Pawn - Standard Staunton design
                return (
                    <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h18c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
                    </g>
                );
            case 'r': // Rook - Standard Staunton design
                return (
                    <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round">
                        <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
                        <path d="M34 14l-3 3H14l-3-3" />
                        <path d="M31 17v12.5H14V17" />
                        <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
                        <path d="M11 14h23" fill="none" strokeLinecap="round" />
                    </g>
                );
            case 'n': // Knight - Standard Staunton design
                return (
                    <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
                        <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-2.5 6.5.54 2.92 1.21 3.89 1.5 4.5 2 1.5 4 1.5 4 1.5h14c.5-1.5 0-4-1-5.5-.38-.75-1.5-2.5-1.5-4.5 0-2.5 1.5-4.5 1.5-4.5-2.5-1.5-5-3-5-3 .5-1.5 1-4.5 1-4.5z" />
                        <path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" fill={stroke} />
                        <path d="M14.933 15.75a.5 1.5 30 0 1 .866-.5.5 1.5 30 0 1-.866.5z" fill={stroke} />
                        <path d="M24.55 10.4l-3-1-1-2-1.5-1-1.5 1-1 2-3 1v1l1.5.5.5 1.5 1 1 1 .5h2l1-.5 1-1 .5-1.5 1.5-.5z" />
                        <path d="M38.5 12.5h2s.5 1.5 1 2.5-1.5 4.5-1.5 4.5h-1s-1-2-1.5-2.5-1-2.5-1-2.5z" />
                    </g>
                );
            case 'b': // Bishop - Standard Staunton design
                return (
                    <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round">
                        <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 0 3.39-1 6.5-1 3.39-3.5 4.5-3.5 4.5-1.5 1.5-3.5 1.5-3.5 1.5h-10s-2 0-3.5-1.5c0 0-2.5-1.11-3.5-4.5-1-3.11-1-6.5-1-6.5z" />
                        <path d="M17.5 26c7.5-1.5 15.5-1.5 23 0M15.5 30c9-1.5 18-1.5 27 0M11.5 33.5c8.5-1 17-1 25.5 0M12.5 37.5c8-1 16-1 24 0" fill="none" />
                        <path d="M9 36c0 .98.84 1.5 1.5 1.5h27c.66 0 1.5-.52 1.5-1.5 0 0-1.5-1.5-1.5-1.5h-27S9 36 9 36z" />
                        <path d="M11 14V9h4v2h5V9h5v2h5V9h4v5M11 14c0 1.1.9 2 2 2h20c1.1 0 2-.9 2-2M11 14c0-1.1.9-2 2-2h20c1.1 0 2 .9 2 2" />
                        <path d="M12 16h21M12 20h21M12 24h21" fill="none" />
                    </g>
                );
            case 'q': // Queen - Standard Staunton design
                return (
                    <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round">
                        <path d="M8 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0zM24.5 7.5a2 2 0 1 1 4 0 2 2 0 1 1-4 0zM41 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0zM16 8.5a2 2 0 1 1 4 0 2 2 0 1 1-4 0zM33 8.5a2 2 0 1 1 4 0 2 2 0 1 1-4 0z" />
                        <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-13.5V25L7 14l2 12z" />
                        <path d="M9 26c0 2 1.5 2 2.5 4 1 2.5 1 4.5 1 4.5h20s0-2 1-4.5c1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
                        <path d="M11.5 30c3.5-1 18.5-1 22 0M11 33.5c3.5-1 18.5-1 22 0M10.5 37.5c3.5-1 18.5-1 22 0" fill="none" />
                    </g>
                );
            case 'k': // King - Standard Staunton design
                return (
                    <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round">
                        <path d="M22.5 11.63V6M20 8h5" fill="none" strokeWidth={strokeWidth * 1.5} />
                        <path d="M22.5 25s4.5-7.5 3-10.5c0 0-.5-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
                        <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-14.5-6.5-18.5-6.5-4 0-14.5 0-18.5 6.5-3 6 6 10.5 6 10.5v7z" />
                        <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" />
                        <path d="M22.5 7.63v-2M20 5.63h5" strokeWidth={strokeWidth * 1.5} />
                    </g>
                );
        }
    };
    
    return (
        <svg 
            viewBox="0 0 45 45" 
            className={className}
            style={{
                filter: isWhite 
                    ? 'drop-shadow(0px 2px 4px rgba(0,0,0,0.4)) drop-shadow(0px 1px 2px rgba(0,0,0,0.2))' 
                    : 'drop-shadow(0px 2px 4px rgba(0,0,0,0.5)) drop-shadow(0px 1px 2px rgba(255,255,255,0.1))',
                shapeRendering: 'geometricPrecision'
            }}
        >
            {renderPath()}
        </svg>
    );
};
