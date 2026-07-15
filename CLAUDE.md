# CLAUDE.md — FocusZen

> **プロジェクト**: focuszen
> **言語**: ja / TypeScript

---

## プロジェクト概要

Vite + React 19 + TypeScript + Tailwind CSS で構築した、日本語対応のポモドーロタイマー＋タスク管理＋分析ダッシュボードアプリ。ログイン機能はなく、すべてのデータはブラウザの LocalStorage に保存される（サーバー・アカウント不要で即使える点が特徴）。

```
src/
├── App.tsx                        ← メインコンポーネント（タブ切替・状態管理・LocalStorage連携）
├── types.ts                       ← Task / Session / Settings / AppState 型定義
├── data.ts                        ← 未使用（初期シードデータなし）
├── index.css                      ← Tailwind ディレクティブ + ユーティリティ
├── lib/
│   └── storage.ts                 ← LocalStorage の読み書き（loadState / saveState）
└── components/
    ├── PomodoroTimer.tsx          ← 集中/小休憩/長休憩の円形タイマー
    ├── TaskList.tsx                ← タスク追加・状態変更（未着手/進行中/完了）・削除
    ├── AnalyticsDashboard.tsx     ← 統計カード・週次棒グラフ・サマリー
    └── PwaPrompt.tsx              ← PWAインストール促進バナー + SW更新通知
```

タブ構成: 「タイマー」「タスク」「分析」の3タブ + ダークモード切替（ヘッダー右上）。

---

## 開発コマンド

```bash
npm run dev      # 開発サーバー起動（http://localhost:5173）
npm run build    # 本番ビルド（tsc -b && vite build）
npm run preview  # ビルド結果をプレビュー
npm run lint     # ESLint 実行
npm run test     # Vitest 実行
```

---

## Claude Code の責務

### 担当する作業
- コンポーネントの追加・修正
- 型定義の拡張
- テスト実装
- ビルドエラーの修正
- UI/UX の改善（Tailwind ユーティリティクラスでの実装）

### 禁止事項
- `localStorage` キーの変更（データ互換性が壊れる）
- ログイン/認証機能の追加（FocusZen はログイン不要が前提の設計）
- タイマー/タスク管理のコアロジックの無断変更

---

## 状態管理方針

- グローバル状態は `App.tsx` の `useState` + `lib/storage.ts` で管理
- 変更は `update()` 経由で state 更新と LocalStorage 保存を同時に行う
- サーバーサイド状態管理は不要（完全ローカル動作が前提）

---

## コーディング規約

- コンポーネントは関数コンポーネント + TypeScript
- スタイルは Tailwind CSS のみ（インライン style は最小限）
- アイコンは `lucide-react` で統一
- 日本語 UI テキストはコンポーネント内にハードコード（i18n 不要）
