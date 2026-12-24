import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { DEFAULT_NEW_PER_DAY, LEVELS } from '../../lib/reviewQueue.mjs';
import { ChoiceGrid, PageFrame } from './ReviewParts.jsx';

export const LEVEL_CHOICES = LEVELS.slice(0, 4);
const GOAL_CHOICES = [5, 10, 15, 20, 25, 30, 40, 50];
const NEW_CHOICES = [3, 5, 8, 10, 15];

export default function ReviewSettings({ review, onSave, onRetest, onUndoBaseline, onClose }) {
  const settings = review.settings;
  return (
    <PageFrame left={<button type="button" className="calm-icon" aria-label="返回" onClick={onClose}><ArrowLeft size={22} /></button>} center="設定">
      <div className="calm-settings fx-enter">
        <section>
          <h2>每日目標</h2>
          <p>達到目標就算完成，想多做可以繼續。</p>
          <ChoiceGrid value={settings.dailyGoal} options={GOAL_CHOICES} format={n => `${n} 字`} onChange={dailyGoal => onSave({ dailyGoal })} />
        </section>
        <section>
          <h2>每天的新字</h2>
          <p>新字最多這麼多，其餘是到期的舊字。到期的字不多時，當天會提早完成。今天已經完成的話，改動從明天開始算。</p>
          <ChoiceGrid value={settings.newPerDay ?? DEFAULT_NEW_PER_DAY} options={NEW_CHOICES} format={n => `${n} 字`} onChange={newPerDay => onSave({ newPerDay })} />
        </section>
        <section>
          <h2>我的程度</h2>
          <p>新字主要從這個程度挑選，也會加入少量高一級的字。</p>
          <ChoiceGrid value={settings.level} options={LEVEL_CHOICES} onChange={level => onSave({ level })} />
        </section>
        <section>
          <h2>A1–A2 的字</h2>
          {settings.baseline
            ? <><p>已標記為學會，只會偶爾抽考。</p><button type="button" className="calm-secondary" onClick={onUndoBaseline}>取消標記</button></>
            : <><p>做一次快速檢測，太簡單的字就不用再出現。</p><button type="button" className="calm-secondary" onClick={onRetest}>開始檢測</button></>}
        </section>
      </div>
    </PageFrame>
  );
}
