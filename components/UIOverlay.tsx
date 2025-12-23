
import React, { useState } from 'react';
import { GestureState } from '../types';

interface UIOverlayProps {
  gesture: GestureState;
  musicPlaying: boolean;
  onToggleMusic: () => void;
}

const GESTURE_LABELS: Record<GestureState, string> = {
  [GestureState.TREE]: "流光圣诞树",
  [GestureState.SCATTER]: "星辰散落",
  [GestureState.FOCUS]: "相框记忆",
  [GestureState.HEART]: "信件封存"
};

const UIOverlay: React.FC<UIOverlayProps> = ({ gesture, musicPlaying, onToggleMusic }) => {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <>
      {/* Branding */}
      <div className="absolute top-6 left-6 z-40">
        <h1 className="cinzel text-3xl font-bold tracking-widest text-[#D4AF37] drop-shadow-lg">
          Lumina <span className="text-[#DC143C]">Arbor</span>
        </h1>
        <p className="text-sm italic text-[#D4AF37]/70">AR Interactive Holiday Experience</p>
      </div>

      {/* HUD */}
      <div className="absolute bottom-8 left-8 z-40 flex flex-col gap-4">
        <div className="bg-black/40 backdrop-blur-md border border-[#D4AF37]/30 p-4 rounded-lg min-w-[120px]">
          <div className="cinzel text-[10px] uppercase text-[#D4AF37]/60 mb-1">感应模式</div>
          <div className="text-xl font-bold tracking-wider flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${gesture !== GestureState.TREE ? 'bg-[#DC143C] animate-ping' : 'bg-green-500'}`} />
            {GESTURE_LABELS[gesture]}
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={onToggleMusic}
            className="w-12 h-12 rounded-full bg-[#D4AF37] text-[#050505] flex items-center justify-center shadow-lg hover:scale-110 transition-transform text-xl"
          >
            {musicPlaying ? '♪' : '✕'}
          </button>
        </div>
      </div>

      {/* Toggle Help */}
      <div className="absolute top-6 right-60 z-40">
        <button 
          onClick={() => setShowHelp(!showHelp)}
          className="cinzel border border-[#D4AF37] px-4 py-2 rounded-full hover:bg-[#D4AF37] hover:text-[#050505] transition-all text-sm"
        >
          {showHelp ? "收起帮助" : "操控指南"}
        </button>
      </div>

      {/* Help Modal */}
      {showHelp && (
        <div className="absolute top-20 right-6 z-40 w-64 bg-black/80 border border-[#D4AF37]/50 p-6 rounded-lg backdrop-blur-lg animate-in slide-in-from-right duration-300">
          <h3 className="cinzel text-[#D4AF37] font-bold mb-4 border-b border-[#D4AF37]/30 pb-2 text-base">魔法召唤说明</h3>
          <ul className="space-y-4 text-sm">
            <li className="flex gap-3 items-center">
              <span className="text-[#DC143C] text-xl">✋</span>
              <div>
                <p className="font-bold">伸开手掌</p>
                <p className="text-[10px] opacity-70">进入相框浏览模式，左右移动手掌切换照片</p>
              </div>
            </li>
            <li className="flex gap-3 items-center">
              <span className="text-[#DC143C] text-xl">✊</span>
              <div>
                <p className="font-bold">用力握拳</p>
                <p className="text-[10px] opacity-70">召唤圣诞告白信封</p>
              </div>
            </li>
          </ul>
          <div className="mt-6 pt-4 border-t border-[#D4AF37]/30 text-[10px] opacity-60 italic text-center">
            提示：在“定制”面板上传照片可更新相框内容
          </div>
        </div>
      )}
    </>
  );
};

export default UIOverlay;
