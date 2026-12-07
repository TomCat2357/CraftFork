# CraftFork — VectorCraft Web (Google Apps Script 版)

オープンソースのベクターイラストレーションアプリ
[VectorCraft](https://github.com/storytold/vectorcraft)（ArtCraft team, MIT / Apache-2.0）を元にした、
**Google Apps Script の Web アプリとして動くブラウザ版ベクターエディタ**です。

VectorCraft 本体は Rust 製のデスクトップアプリ（約 185 万行）なので、そのまま Apps Script には載りません。
本リポジトリでは、VectorCraft のファイル形式・データモデル・操作体系を引き継いだエディタを
HTML / JavaScript で書き直し、Apps Script の `HtmlService` から配信します。ファイルは Google ドライブに保存されます。

## 特長

- **`.vectorcraft` 形式をそのまま読み書き** — VectorCraft のネイティブ形式（format version 4 の JSON）を
  メモリ上のモデルとしてそのまま扱うため、デスクトップ版 VectorCraft と相互にファイルを行き来できます。
  このエディタが扱わない要素（シンボル、3D、多くの効果など）のデータも、保存時に消さずに残します。
- **Google ドライブに保存** — マイドライブの `VectorCraft` フォルダに保存し、ドライブ上の
  `.vectorcraft` ファイルを一覧から開けます。SVG / PNG の書き出し先にもドライブを選べます。
- **インストール不要** — Apps Script にデプロイすれば URL を開くだけで使えます。

## 機能

| 分類 | 内容 |
| --- | --- |
| ツール | 選択 / ダイレクト選択 / ペン / 鉛筆 / 直線 / 長方形（角丸）/ 楕円 / 多角形 / スター / 文字 / スポイト / 手のひら / ズーム |
| 編集 | 移動・拡大縮小・回転（ハンドル、数値入力）、Alt+ドラッグで複製、アンカー・ハンドル編集、アンカー追加・削除、スムーズ⇄コーナー切替、矢印キーで微調整、取り消し / やり直し |
| オブジェクト | グループ / 解除、グループ編集モード、クリッピングマスク、複合パス、パスファインダー（合体 / 中マド）、ブレンド、重ね順、反転、ロック / 隠す |
| アピアランス | 塗り・線（単色 / 線形・円形グラデーション）、線幅・破線・線端・角の形状・矢印、不透明度、描画モード 16 種 |
| 効果 | ドロップシャドウ、光彩（外側）、ぼかし（ガウス） |
| 文字 | ポイント文字、フォント・スタイル・サイズ・トラッキング・揃え |
| パネル | プロパティ、整列・分布、レイヤー（表示 / ロック切替、名前変更、ドラッグで並べ替え）|
| ファイル | ドライブへ保存 / 開く、ローカルの `.vectorcraft` / SVG の読み込み、`.vectorcraft` / SVG / PNG のダウンロード、SVG / PNG をドライブへ書き出し、複数アートボード |
| 表示 | ズーム・パン、アウトライン表示、グリッド・スナップ、ライト / ダークテーマ |

VectorCraft で作られたファイルのうち、パス・グループ・クリップグループ・複合パス・テキスト・ブレンド・
放射状リピート・グラデーションメッシュ（近似表示）・エンベロープ（変形前の内容を表示）を描画します。
3D 効果やエンベロープの変形そのものは描画しません（データは保持されます）。

## デプロイ方法

### A. clasp を使う（推奨）

```bash
npm install -g @google/clasp
clasp login
clasp create --type webapp --title "VectorCraft Web" --rootDir apps-script
clasp push
clasp deploy --description "VectorCraft Web"
```

`clasp create` が `.clasp.json` を作り `scriptId` を書き込みます（既存のプロジェクトに入れる場合は
`.clasp.json.example` を `.clasp.json` にコピーして `scriptId` を記入してください）。デプロイ後、
Apps Script エディタの「デプロイ → デプロイを管理」で Web アプリの URL を確認できます。

### B. Apps Script エディタに手で貼り付ける

1. <https://script.google.com/> で新しいプロジェクトを作成します。
2. `apps-script/` の各ファイルを同じ名前で作成し、内容を貼り付けます。
   - `Code.gs` → スクリプトファイル `Code`
   - `Index.html` / `Styles.html` / `Model.html` / `Render.html` / `Storage.html` / `Editor.html` → HTML ファイル（拡張子なしの名前で作成）
   - `appsscript.json` → 「プロジェクトの設定」で「appsscript.json マニフェスト ファイルをエディタで表示する」をオンにしてから貼り付け
3. 「デプロイ → 新しいデプロイ → 種類: ウェブアプリ」でデプロイし、ドライブへのアクセスを承認します。

### 公開範囲

`appsscript.json` の初期値は「自分だけがアクセス可能・アクセスしたユーザーとして実行」です。
組織内などで共有する場合は `webapp.access` を `DOMAIN` や `ANYONE` に変更してください
（`executeAs: USER_ACCESSING` のため、各ユーザーのドライブに保存されます）。

`?file=<ドライブのファイルID>` を URL に付けると、そのファイルを開いた状態で起動します。

## ローカルで試す

Apps Script にデプロイせずに動作を確認できます（保存先はブラウザの localStorage になります）。

```bash
node dev/build-preview.js   # dist/preview.html を生成
# dist/preview.html をブラウザで開く
```

## ファイル構成

```
apps-script/
  appsscript.json  マニフェスト（V8, Drive スコープ, Web アプリ設定）
  Code.gs          サーバー側: doGet, ドライブへの保存・読み込み・書き出し
  Index.html       画面の骨組み（メニュー, ツールバー, キャンバス, パネル）
  Styles.html      スタイル
  Model.html       .vectorcraft ドキュメントモデル, アフィン変換, 色, パス幾何, SVG パス解析
  Render.html      ドキュメント → SVG の描画（グラデーション, クリップ, ブレンド, メッシュ, 効果など）
  Storage.html     google.script.run の Promise ラッパー（ローカル時は localStorage）
  Editor.html      エディタ本体（ツール, 選択, 変形, コマンド, パネル, ショートカット）
dev/build-preview.js  ローカルプレビューの生成
```

## 主なショートカット

| キー | 機能 |
| --- | --- |
| V / A | 選択 / ダイレクト選択 |
| P / N / \\ | ペン / 鉛筆 / 直線 |
| M / L / Shift+M / Shift+S | 長方形 / 楕円 / 多角形 / スター |
| T / I / H / Z | 文字 / スポイト / 手のひら / ズーム |
| X / Shift+X / D / `/` | 塗り⇄線 / 入れ替え / 初期設定 / なし |
| Ctrl+G / Ctrl+Shift+G | グループ / 解除 |
| Ctrl+7 / Ctrl+8 / Ctrl+Alt+B | クリッピングマスク / 複合パス / ブレンド |
| Ctrl+] / Ctrl+[ | 前面へ / 背面へ（Shift で最前面 / 最背面）|
| Ctrl+Z / Ctrl+Shift+Z | 取り消し / やり直し |
| Ctrl+S / Ctrl+O | 保存 / 開く |
| Ctrl+0 / Ctrl+Alt+0 / Ctrl+1 | アートボードに合わせる / すべて / 100% |
| Ctrl+Y | アウトライン表示 |

## ライセンスとクレジット

VectorCraft © ArtCraft Team and the VectorCraft contributors（MIT OR Apache-2.0）。
本リポジトリも同じく MIT または Apache-2.0 のいずれかを選んで利用できます（`LICENSE-MIT`, `LICENSE-APACHE`）。
VectorCraft のソースコードは含んでおらず、ファイル形式とデータモデルの仕様に合わせて JavaScript で実装しています。
