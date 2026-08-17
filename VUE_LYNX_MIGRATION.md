# Vue 3 SPA から Vue Lynx への移行ガイド

このガイドは、Vite などで構築された一般的な Vue 3 のクライアントサイド SPA を Vue Lynx に移行するための手順をまとめたものです。

Vue Lynx は Vue 3 の別バージョンではなく、Lynx 向けのカスタムレンダラーです。Composition API、Single-File Component、リアクティビティ、props、emits、slots などは多くの場合そのまま利用できます。一方、描画先はブラウザーの DOM ではないため、HTML 要素、DOM API、イベント、スクロール、ルーティングなどは Lynx 向けに置き換える必要があります。

## 1. 移行方針

既存の Vite プロジェクトをその場で改造するより、最新の Vue Lynx プロジェクトを新しく作り、既存 SPA のコードを段階的に移す方法を推奨します。

```bash
npm create vue-lynx@latest
cd <project-name>
npm install
npm run dev
```

Vue Lynx の開発サーバーは通常、次の出力を提供します。

- Web Preview: ブラウザーで素早く表示を確認するためのプレビュー
- Lynx: Lynx Explorer から読み込むネイティブ向けバンドル
- Web: Web コンテナーへ組み込むためのバンドル

Node.js は 18 以上が必要です。TypeScript で設定ファイルを書く場合は Node.js 18.19 以上を使用します。詳しくは [Quick Start](https://vue.lynxjs.org/guide/quick-start) を参照してください。

移行は、次の順番で小さく進めます。

1. 純粋な TypeScript／JavaScript と composable
2. 小さな表示コンポーネント
3. 各画面とスクロール構造
4. Router、Store、データ取得
5. DOM やブラウザー API に依存する機能
6. アニメーションやジェスチャーなど、Main Thread Script が必要な機能

各段階で Web Preview と Lynx Explorer の両方を確認してください。Web Preview だけで動くブラウザー依存コードを見逃さないためです。

## 2. 移行前の棚卸し

既存 SPA を検索し、移植コストが高い箇所を先に把握します。

```bash
rg "window|document|localStorage|sessionStorage|history|location|navigator"
rg "querySelector|getElementById|getBoundingClientRect|addEventListener"
rg "<div|<span|<img|<button|<a|<form|<select|overflow: *(auto|scroll)" src
```

特に次を分類します。

| 分類 | 基本方針 |
| --- | --- |
| refs、computed、watch、composable | 原則として再利用 |
| props、emits、slots、provide/inject | 原則として再利用 |
| Pinia store、純粋なデータ変換 | 原則として再利用 |
| HTML 要素と DOM イベント | Lynx 要素と Lynx イベントへ変換 |
| `window`、`document`、DOM 操作 | Lynx API またはアプリ側抽象化へ置換 |
| Web Storage | ホスト側の永続化機構や NativeModule などへ置換 |
| DOM 前提の UI ライブラリ | Lynx 対応状況を確認し、非対応なら置換 |
| Web History | Vue Router の Memory History へ変更 |
| 仮想スクロールライブラリ | Lynx の `<list>` へ置換 |

Vue の機能ごとの互換性と制約は [Vue Features Compatibility](https://vue.lynxjs.org/guide/vue-compatibility) で確認できます。

## 3. ビルド基盤を Rspeedy に移す

Vue Lynx プロジェクトは Rspeedy を使用します。最新の `create-vue-lynx` が生成した設定と依存関係を基準にし、既存の Vite 設定を機械的に変換しないでください。Vite プラグインや `import.meta.env`、開発サーバーの proxy などは、用途ごとに Rspeedy 側の設定へ移します。

基本的な設定は次の形です。

```ts
// lynx.config.ts
import { defineConfig } from '@lynx-js/rspeedy'
import { pluginQRCode } from '@lynx-js/qrcode-rsbuild-plugin'
import { pluginVueLynx } from 'vue-lynx/plugin'

export default defineConfig({
  environments: {
    lynx: {},
    web: {},
  },
  plugins: [
    pluginQRCode({
      schema(url) {
        return `${url}?fullscreen=true`
      },
    }),
    pluginVueLynx({
      optionsApi: false,
      enableCSSInlineVariables: true,
      enableCSSInheritance: true,
    }),
  ],
})
```

既存アプリが Options API を使っている場合は、移行中は `optionsApi: true` にします。Composition API への移行が完了してから `false` にすると、Options API のランタイムを削減できます。

`enableCSSInlineVariables` と `enableCSSInheritance` は、SFC の `<style>` 内で `v-bind()` や継承される CSS カスタムプロパティを使用する場合に必要です。

## 4. エントリーポイントと import を変更する

Vue Lynx は Vue API を再エクスポートします。アプリ側が直接利用する Vue API は `vue-lynx` から import します。

```diff
- import { createApp } from 'vue'
+ import { createApp } from 'vue-lynx'

  import App from './App.vue'

- createApp(App).mount('#app')
+ const app = createApp(App)
+ app.mount()
```

コンポーネントや composable も同様です。

```diff
- import { computed, onMounted, ref } from 'vue'
+ import { computed, onMounted, ref } from 'vue-lynx'
```

Pinia、Vue Router、TanStack Vue Query などのプラグインは、それぞれのパッケージから通常どおり import して `app.use()` で登録します。

## 5. HTML を Lynx 要素へ変換する

Lynx は HTML の代わりにネイティブ要素を描画します。代表的な変換は次のとおりです。

| Web Vue | Vue Lynx | 用途 |
| --- | --- | --- |
| `<div>`、汎用コンテナー | `<view>` | レイアウト、背景、装飾 |
| `<span>`、`<p>`、見出し | `<text>` | テキスト表示 |
| `<img>` | `<image>` | 画像表示 |
| `overflow` 付きコンテナー | `<scroll-view>` | 短いスクロール画面 |
| 仮想化された一覧 | `<list>` + `<list-item>` | 長い一覧、無限スクロール |
| `<input>`、`<textarea>` | 同名の Lynx 要素 | テキスト入力 |

```diff
- <div class="card" @click="selectItem">
-   <img :src="item.imageUrl" alt="" />
-   <span>{{ item.title }}</span>
- </div>
+ <view class="card" @tap="selectItem">
+   <image :src="item.imageUrl" />
+   <text>{{ item.title }}</text>
+ </view>
```

### テキストノード

`<view>` の直下に裸の文字列は置けません。静的テキスト、補間、条件付きテキストを含め、表示する文字は `<text>` で包みます。

```vue
<!-- NG -->
<view>Hello {{ name }}</view>

<!-- OK -->
<view><text>Hello {{ name }}</text></view>
```

`<text>` の内部には別の `<text>` をネストできるため、文章の一部だけスタイルを変えることもできます。

### ルート要素

各 Lynx 画面にはネイティブの `<page>` が自動的に作られます。通常はルートに `<view>` を置けば十分です。ページルート自体に class、style、event、ref を設定したい場合だけ、最外層に明示的な `<page>` を1つ置きます。

## 6. イベントを変換する

ブラウザーの `click` は Lynx では通常 `tap` に変換します。一般的な `bind` イベントには Vue の `@` 構文を使えます。

```diff
- <button @click.stop="save">Save</button>
+ <view class="button" @tap.stop="save">
+   <text>Save</text>
+ </view>
```

| Vue テンプレート | Lynx の意味 |
| --- | --- |
| `@tap="handler"` | `:bindtap="handler"` と同等。イベントが伝播する |
| `@tap.stop="handler"` | `:catchtap="handler"` 相当。ネイティブ側で伝播を止める |
| `:global-bind...` | アプリ全体のグローバルイベント |
| `:main-thread-bind...` | Main Thread Script で処理するイベント |

`.once`、`.stop`、`.self` は通常の Vue Lynx イベントで利用できます。`.prevent` はブラウザーの既定動作が存在しないため互換用の no-op です。`main-thread-*` ハンドラーには Vue のイベント修飾子が適用されないため、伝播停止には `main-thread-catch*` を使います。

`<select>`、`<input type="checkbox">`、`<input type="radio">` に相当するネイティブ要素はありません。必要な場合は、`view` と `text` などでカスタムコンポーネントを作り、コンポーネントレベルの `v-model` を使用します。

## 7. CSS とレイアウトを移植する

通常の `<style>`、外部 CSS、CSS Modules、`<style scoped>`、SFC CSS の `v-bind()` は利用できます。ただし、Web CSS のすべてがそのまま動くとは限りません。見た目を一括移植せず、画面単位で Lynx の対応プロパティを確認してください。

主な注意点は次のとおりです。

- `:deep()`、`:slotted()`、`:global()` は scoped CSS で未対応
- 親の scoped style は、子コンポーネントのルートへ Web Vue と同じ方法では重ならない
- 子のルートを装飾したい場合は、子が適用する class を props などで渡すか、親側に wrapper を追加する
- CSS `v-bind()` で変化させた `font-size` などのレイアウト依存値は、初期表示後の更新が反映されない場合がある
- 動的なレイアウト値は要素の `:style` へ直接バインドする
- ブラウザー固有の疑似要素、既定スタイル、フォント、viewport の挙動に依存しない

```vue
<view
  class="progress"
  :style="{ width: `${progress}%`, backgroundColor: activeColor }"
/>
```

CSS の対応範囲は [Lynx: Styling with CSS](https://lynxjs.org/guide/ui/styling) と各プロパティの API リファレンスで確認します。

## 8. スクロールを構造として設計し直す

Web のように任意の要素へ `overflow: auto` や `overflow: scroll` を指定しても、Lynx の `<view>` はスクロールしません。スクロールは CSS ではなくテンプレート構造で決めます。

### 短い画面は `<scroll-view>`

設定画面、フォーム、記事など、数画面以内の混在コンテンツに適しています。子要素は最初にすべて生成されます。

```vue
<scroll-view scroll-orientation="vertical">
  <view class="content">
    <view v-for="section in sections" :key="section.id">
      <text>{{ section.title }}</text>
    </view>
  </view>
</scroll-view>
```

複雑なレイアウトを入れる場合は、`<scroll-view>` の直下を1つの `<view>` で包み、その中をレイアウトします。

### 長い一覧は `<list>`

数十件以上、無限に増えるフィード、グリッド、waterfall レイアウトには、ネイティブで遅延生成・再利用される `<list>` を使用します。

```vue
<list
  list-type="single"
  scroll-orientation="vertical"
  :lower-threshold-item-count="3"
  @scrolltolower="loadMore"
>
  <list-item
    v-for="item in items"
    :key="item.id"
    :item-key="item.id"
    :estimated-main-axis-size-px="96"
  >
    <ItemCard :item="item" />
  </list-item>
</list>
```

`list-item` には次の両方が必要です。

- Vue の差分更新用 `:key`
- Lynx のネイティブ recycler 用 `:item-key`

両方に同じ安定したビジネス ID を指定します。index や重複値を使うと、空白セルや誤った内容の再利用につながります。選択基準の詳細は [scroll-view vs list](https://vue.lynxjs.org/guide/scroll-view-vs-list) を参照してください。

## 9. `window`、`document`、DOM 操作を置き換える

Lynx にはブラウザーの `window` と `document` がありません。これらをトップレベルで参照するライブラリは、Web Preview で動いてもネイティブで失敗する可能性があります。

タイマー、`console`、`fetch` など利用可能なグローバル API はありますが、要素の検索や計測には Lynx API を使います。

```vue
<script setup lang="ts">
import { nextTick, onMounted } from 'vue-lynx'

onMounted(() => {
  nextTick(() => {
    lynx
      .createSelectorQuery()
      .select('.target')
      .invoke({
        method: 'boundingClientRect',
        success: (result) => console.info(result),
        fail: (error) => console.error(error),
      })
      .exec()
  })
})
</script>
```

Vue Lynx の `onMounted` はバックグラウンドスレッド上でコンポーネントツリーが作られたことを表します。ネイティブ要素へアクセスする場合は `nextTick()` でメインスレッドへの反映を待ちます。データ取得、タイマー、リアクティブ状態の初期化だけなら `nextTick()` は不要です。

ブラウザー API をアプリ全体で直接使わず、次のような境界を設けると移行しやすくなります。

- `storage` サービス: Web Storage とホスト側永続化を切り替える
- `navigation` サービス: アプリ内 Router とネイティブ画面遷移を分離する
- `platform` サービス: 端末情報や権限を NativeModule 経由で取得する
- API client: UI からネットワーク処理を分離する

ネイティブ固有機能が必要な場合は、Lynx の NativeModule または Custom Element をホストアプリ側に実装します。

## 10. Vue Router を Memory History に変更する

Lynx には `window.location` と History API がないため、`createWebHistory()` と `createWebHashHistory()` は使えません。`createMemoryHistory()` に変更します。

```ts
// src/router.ts
import { createMemoryHistory, createRouter } from 'vue-router'

import HomeView from './views/HomeView.vue'
import DetailView from './views/DetailView.vue'

export const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/items/:id', name: 'detail', component: DetailView },
  ],
})
```

```ts
// src/index.ts
import { createApp } from 'vue-lynx'

import App from './App.vue'
import { router } from './router'

const app = createApp(App)
app.use(router)
app.mount()
```

`<RouterView>`、`useRouter()`、`useRoute()`、`router.push()`、`router.replace()`、`router.back()` は使用できます。ただし、通常の `<RouterLink>` は `<a>` を描画するため、そのままでは使いません。

```vue
<RouterLink :to="to" custom v-slot="{ navigate, isActive }">
  <view :class="{ active: isActive }" @tap="navigate">
    <text>{{ label }}</text>
  </view>
</RouterLink>
```

Memory History の状態はプロセス内だけに保持されます。URL の共有、ブラウザー更新、deep link は自動では成立しないため、必要ならホストアプリの scheme／画面遷移と初期ルートを連携させます。詳しくは [Using Vue Router](https://vue.lynxjs.org/guide/routing) を参照してください。

## 11. Pinia とデータ取得を移す

Pinia は通常の Vue アプリと同じ方法で登録できます。

```ts
import { createPinia } from 'pinia'
import { createApp } from 'vue-lynx'

import App from './App.vue'

const app = createApp(App)
app.use(createPinia())
app.mount()
```

既存 store が純粋なリアクティブ状態と API client だけに依存していれば、ほぼそのまま再利用できます。store 内で `localStorage`、`document.cookie`、URL、DOM を扱っている場合は、プラットフォームサービスへ分離します。公式例は [Using Pinia](https://vue.lynxjs.org/guide/pinia) を参照してください。

Lynx では `fetch()` を利用できます。単純な取得は既存 API client を再利用し、キャッシュ、再取得、mutation が必要なら TanStack Vue Query も利用できます。ただし、通信先、認証情報、Cookie、CORS 相当の挙動はターゲット環境とホストアプリで検証してください。

## 12. TypeScript と IDE を設定する

`src/tsconfig.json` に Lynx 要素の型と Volar plugin を設定します。

```json
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "types": ["vue-lynx/types"],
    "noEmit": true
  },
  "vueCompilerOptions": {
    "plugins": ["vue-lynx/types/volar-plugin"]
  },
  "include": ["./**/*.ts", "./**/*.vue"]
}
```

これにより、`view`、`text`、`image`、`scroll-view`、`list` などの props とイベントが型検査されます。コマンドラインの型検査には `vue-tsc` を使用します。

```bash
npx vue-tsc --noEmit
```

詳細は [TypeScript](https://vue.lynxjs.org/guide/typescript) を参照してください。

## 13. Main Thread Script は必要な箇所だけに使う

通常の Vue コードはバックグラウンドスレッドで動き、ネイティブ描画はメインスレッドで行われます。通常のタップや状態更新はこの仕組みのままで問題ありません。

スクロール追従、ドラッグ、連続ジェスチャー、フレーム単位のアニメーションなど、スレッド往復の遅延が見える処理だけを Main Thread Script へ移します。

```vue
<script setup lang="ts">
import { useMainThreadRef } from 'vue-lynx'

const indicatorRef = useMainThreadRef(null)

function onScroll(event: { detail?: { scrollTop?: number } }) {
  'main thread'
  const scrollTop = event.detail?.scrollTop ?? 0
  indicatorRef.current?.setStyleProperty(
    'transform',
    `translateY(${scrollTop}px)`,
  )
}
</script>

<template>
  <scroll-view :main-thread-bindscroll="onScroll">
    <!-- content -->
  </scroll-view>
  <view :main-thread-ref="indicatorRef" />
</template>
```

Main Thread Script では次の制約を守ります。

- 関数本体の先頭に `'main thread'` を置く
- キャプチャする値は JSON でシリアライズ可能にする
- キャプチャしたバックグラウンド側の変数を直接変更しない
- `MainThreadRef.current` は Main Thread Script 内だけで使用する
- バックグラウンドとの連携には `runOnBackground()`／`runOnMainThread()` を使う

詳細は [Main Thread Script](https://vue.lynxjs.org/guide/main-thread-script) を参照してください。

## 14. テストを移行する

ドメインロジックや純粋な composable の単体テストは原則として維持できます。DOM レンダラーを前提とした Vue Test Utils のコンポーネントテストは、VueLynx Testing Library へ移します。

主な置き換えは次のとおりです。

| Web のテスト | Vue Lynx のテスト |
| --- | --- |
| `mount()` | `render()` |
| DOM の click | `fireEvent.tap()` |
| Vue 更新待ち | `waitForUpdate()` |
| HTML 要素の検索 | `view`、`text` など Lynx 要素を検索 |

```ts
import { expect, it } from 'vitest'
import { fireEvent, render, waitForUpdate } from 'vue-lynx-testing-library'

import Counter from './Counter.vue'

it('tapでカウントが増える', async () => {
  const { getByText } = render(Counter)

  fireEvent.tap(getByText('+1'))
  await waitForUpdate()

  expect(getByText('Count: 1')).not.toBeNull()
})
```

テスト環境のセットアップはバージョン間で変わり得るため、最新の [VueLynx Testing Library](https://vue.lynxjs.org/guide/testing-library) に従ってください。

## 15. 段階的な移行例

最初の縦切りとして、API から一覧を取得し、タップで詳細へ遷移する1画面を移します。

1. API client とデータ型をコピーする
2. composable／Pinia store の Vue import を確認する
3. 一覧セルを `view`、`text`、`image` で作る
4. 件数が多ければ `<list>` と `<list-item>` を使う
5. click を tap に変える
6. Router を Memory History にする
7. Web Preview で表示、loading、error、空状態を確認する
8. Lynx Explorer で画像、スクロール、タップ、戻る操作を確認する
9. コンポーネントテストを VueLynx Testing Library へ移す
10. このパターンを残りの画面へ広げる

この進め方なら、画面全体を一度に書き換えてから問題を切り分ける状況を避けられます。

## 16. 検証チェックリスト

### ビルドと起動

- [ ] `npm run build` が成功する
- [ ] `npm run dev` で Web Preview と Lynx bundle が生成される
- [ ] Web Preview で主要画面が表示される
- [ ] iOS／Android の Lynx Explorer で主要画面が表示される

### テンプレート

- [ ] HTML 専用タグが残っていない
- [ ] すべての表示文字列が `<text>` に入っている
- [ ] click を含むブラウザーイベントを Lynx イベントへ変換した
- [ ] checkbox、radio、select をカスタムコンポーネントへ置換した
- [ ] 長い一覧の `:key` と `:item-key` が一致し、一意で安定している

### ブラウザー依存

- [ ] `window`、`document`、`location`、History API を参照していない
- [ ] `localStorage`／`sessionStorage` をプラットフォームサービスへ分離した
- [ ] DOM 計測や直接操作を Lynx API へ置換した
- [ ] DOM 前提の依存ライブラリを削除または置換した

### UI と操作

- [ ] 短い画面は `<scroll-view>`、長い一覧は `<list>` を使用している
- [ ] loading、error、空状態を確認した
- [ ] タップ、入力、スクロール、戻る操作を実機で確認した
- [ ] 画面回転、文字サイズ、safe area、キーボード表示を対象端末で確認した
- [ ] 連続ジェスチャーに遅延がある箇所だけ Main Thread Script 化した

### 品質

- [ ] `npx vue-tsc --noEmit` が成功する
- [ ] lint とテストが成功する
- [ ] 主要フローを Web Preview とネイティブの両方でテストした
- [ ] 長い一覧で誤表示、キー重複、過剰なメモリ増加がない

## 17. よくある問題

| 症状 | 主な原因 | 対処 |
| --- | --- | --- |
| 文字が表示されない | `<view>` 直下の裸のテキスト | `<text>` で包む |
| `overflow: auto` でスクロールしない | `<view>` はスクロールコンテナーではない | `<scroll-view>` または `<list>` に変える |
| 一覧セルが空、別項目に化ける | `item-key` の欠落、重複、不安定な index | `key` と `item-key` に同じ一意 ID を使う |
| 実機だけ起動しない | `window`／`document` や DOM 依存パッケージ | 依存箇所を Lynx API／対応パッケージへ置換 |
| Router が初期化できない | `createWebHistory()` の使用 | `createMemoryHistory()` に変更 |
| mount 後の要素取得に失敗する | ネイティブ要素がまだ反映されていない | `onMounted` 内で `nextTick()` を待つ |
| スクロール追従アニメーションが遅れる | バックグラウンドとメインの往復 | 対象処理だけ Main Thread Script にする |
| scoped CSS が子ルートへ効かない | Lynx では CSS scope が重ならない | class を渡すか親側 wrapper を使う |
| 動的な文字サイズが更新されない | CSS `v-bind()` とレイアウト更新の制約 | 要素の `:style` に直接バインドする |
| `<RouterLink>` が描画できない | 既定で `<a>` を生成する | `custom` slot または `router.push()` を使う |

## 18. 本番化について

Vue Lynx のフロントエンドプロジェクトが生成するのは、Lynx ランタイムが読み込む JavaScript bundle です。Lynx Explorer は開発確認用であり、そのまま製品アプリとして配布するものではありません。

本番では、次のいずれかが別途必要です。

- Lynx を既存の iOS／Android などのネイティブアプリへ組み込む
- Sparkling などを使って Lynx 対応ホストアプリを構築する
- Web 向けには Lynx for Web のコンテナーへ bundle を組み込む

deep link、認証、永続化、NativeModule、bundle 配信、更新戦略、監視はホストアプリとの境界として設計します。フロントエンド移行の完了と、ストアへ配布できるネイティブアプリの完成は別のマイルストーンとして扱ってください。

## 参考資料

- [Vue Lynx: What is Vue Lynx?](https://vue.lynxjs.org/guide/introduction)
- [Vue Lynx: Quick Start](https://vue.lynxjs.org/guide/quick-start)
- [Vue Lynx: Vue Features Compatibility](https://vue.lynxjs.org/guide/vue-compatibility)
- [Vue Lynx: Main Thread Script](https://vue.lynxjs.org/guide/main-thread-script)
- [Vue Lynx: scroll-view vs list](https://vue.lynxjs.org/guide/scroll-view-vs-list)
- [Vue Lynx: Using Vue Router](https://vue.lynxjs.org/guide/routing)
- [Vue Lynx: Using Pinia](https://vue.lynxjs.org/guide/pinia)
- [Vue Lynx: Vue Query](https://vue.lynxjs.org/guide/data-fetching)
- [Vue Lynx: TypeScript](https://vue.lynxjs.org/guide/typescript)
- [Vue Lynx: VueLynx Testing Library](https://vue.lynxjs.org/guide/testing-library)
- [Lynx: Composing Elements](https://lynxjs.org/guide/ui/elements-components)
- [Lynx: Styling with CSS](https://lynxjs.org/guide/ui/styling)
