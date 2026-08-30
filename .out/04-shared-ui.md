# Step 4: 共通 UI shell

作成日: 2026-08-17

## 実施内容

- 一時的な `Conduit` 表示だけの `App.vue` を、`AppNavigation` / `RouterView` / `AppFooter` を持つアプリ shell に戻した。shell と route content は Lynx の `<view>` で構成し、ページ固有の scroll 責務は後続 Step 5–8 に残した。
- `AppNavigation.vue` を `nav` / `div` / `ul` / `li` / `i` と裸 text から、`view` / `text` のみに変換した。匿名ユーザー向け Home / Sign in / Sign up、認証ユーザー向け Home / New Post / Settings / profile の出し分けは維持した。
- `AppFooter.vue` を `footer` / `div` / `span` / `a` から `view` / `text` に変換した。外部 URL を開く Lynx host navigation 境界は未実装のため、帰属表示は可視 text として維持し、アプリ内の conduit logo だけを Router navigation とした。
- `AppLink.vue` は `RouterLink custom` slot と `<view @tap="navigate">` を維持し、既定 `<a>` の生成を避けた。route location に UI 用 props を混入させず `name` / `params` だけ渡し、`activeClass` と共通 active class を可視状態に反映するようにした。slot は画像や複合コンテンツを受け取る既存 API を保つため自動で `<text>` 包装せず、各利用側が表示 text を明示する契約とした。
- `AppPagination.vue` を `ul` / `li` / `a` / `href="javascript:"` / click から `view` / `text` / tap に変換した。従来どおり `count / limit` から全ページを生成し、tap 時の `page-change` emit を維持した。active page は色だけでなく `Current page` の可視ラベルでも示す。
- Bootstrap / Ionicons の Web class と HTML 既定 style への依存を担当範囲から除き、shell、navigation、footer、pagination に最小限の Lynx 向け flex / color / border / spacing theme を追加した。

## 変更ファイル

- `src/App.vue`
- `src/components/AppNavigation.vue`
- `src/components/AppFooter.vue`
- `src/components/AppLink.vue`
- `src/components/AppPagination.vue`
- `.out/04-shared-ui.md`

## 判断と制約

- route component 自体の HTML element と scroll structure は Step 5–8 の担当であり、このステップでは変更していない。
- `AppLink` の default slot は後続コンポーネントで image や複数要素も受け取るため、共通側で `<text>` に固定できない。今回変更した navigation / footer は全表示文字列を明示的な `<text>` に入れた。後続 step も利用箇所ごとに同じ契約を守る必要がある。
- Thinkster / GitHub の外部リンクは、Web の `<a>` を残さず帰属 text として表示した。外部 URL を開く必要がある場合は host app の navigation service / NativeModule を設計する必要がある。
- 既存 component specs は `@testing-library/vue`、DOM role、`fireEvent.click`、親 DOM node の class に依存している。VueLynx Testing Library 設定がない現段階で一部だけ書き換えると二重基盤になるため、navigation / pagination の新規 component test は追加せず Step 9 に引き継ぐ。両 target build をこのステップの smoke verification とした。
- Lynx Explorer での実機 tap、safe area、文字折返しは未確認であり、build 成功を実機確認の代替とは扱わない。

## 検証

- `pnpm type-check`: 成功。
- `pnpm build`: 成功。Rspeedy が web / lynx の両 target を生成した。
- 担当5ファイルを対象に HTML 専用タグ、`@click`、`@submit`、`href`、`javascript:` を `rg` で検索: 残存なし。
- 担当 template の静的確認: navigation / footer / pagination の全表示文字列は `<text>` 内、操作は `@tap`。
- `git diff --check`: 成功。

## 後続ステップへの引き継ぎ

1. Step 5–8 は `AppLink` slot に渡す表示文字列を `<text>` に入れ、画像は `<image>` として渡す。
2. Step 5 は feed の scroll/list をページ内に設計する。共通 shell 自体には scroll-view を置いていない。
3. Step 9 は navigation の匿名/認証状態、AppLink の tap route 遷移、pagination の active label と `page-change` emit を VueLynx Testing Library で検証する。
4. 最終検証では Lynx Explorer 上で navigation tap、footer の表示、pagination の tap target と折返しを確認する。
