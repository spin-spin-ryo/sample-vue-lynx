# Step 14: Web Preview `fetch` dependency analysis

## 結論

現在の Web Preview は、bundle に埋め込まれる Web Core と、Preview サーバーが配信する runtime が別リリース系列になっている。

- `@lynx-js/template-webpack-plugin@0.10.9` -> `@lynx-js/web-core@0.20.2`
- `@lynx-js/rspeedy@0.13.5` -> `@lynx-js/web-rsbuild-server-middleware@0.19.8`

この組み合わせでは Web Core 0.20.2 が期待する Web runtime API と、middleware 0.19.8 が配信する runtime の実装が一致しない。実際の症状は background runtime の `lynx.fetch` が `undefined` となり、アプリ bundle に渡される global `fetch` も `undefined` になることだった。

第一推奨は `@lynx-js/rspeedy` を **0.14.2** に揃えること。0.14.2 は `@lynx-js/web-rsbuild-server-middleware@0.20.2` を正確に依存し、現在の template plugin が埋め込む `@lynx-js/web-core@0.20.2` と一致する。

```text
vue-lynx 0.4.0
  -> template-webpack-plugin 0.10.9
     -> web-core 0.20.2

rspeedy 0.14.2
  -> web-rsbuild-server-middleware 0.20.2
```

## ローカルで確認した現在値

`package.json`:

- `vue-lynx`: `0.4.0`
- `@lynx-js/rspeedy`: `0.13.5`

`pnpm-lock.yaml`:

- `vue-lynx@0.4.0` は `@lynx-js/template-webpack-plugin@0.10.9` を解決
- template plugin 0.10.9 は `@lynx-js/web-core@0.20.2` を固定依存
- Rspeedy 0.13.5 は `@lynx-js/web-rsbuild-server-middleware@0.19.8` を固定依存

## 公式 npm metadata から確認したリリース対応

各行は同日リリースで、Rspeedy の middleware と template plugin の Web Core が同じ番号になる。

| Rspeedy | Preview middleware | Template plugin | Web Core | 公開日 (UTC) |
|---|---:|---:|---:|---|
| 0.14.0 | 0.20.0 | 0.10.7 | 0.20.0 | 2026-04-06 |
| 0.14.1 | 0.20.1 | 0.10.8 | 0.20.1 | 2026-04-11 |
| **0.14.2** | **0.20.2** | **0.10.9** | **0.20.2** | **2026-04-19** |
| 0.14.3 | 0.20.3 | 0.11.0 | 0.20.3 | 2026-04-26 |
| 0.14.4 | 0.20.4 | 0.11.1 | 0.20.4 | 2026-05-18 |
| 0.14.5 | 0.21.0 | 0.11.2 | 0.21.0 | 2026-05-26 |

したがって、現在解決済みの template plugin 0.10.9 を維持するなら Rspeedy 0.14.2 がピンポイントの対応版である。

## 注意: CSS plugin の peer dependency

現在は `@lynx-js/css-extract-webpack-plugin@0.7.1` も解決されているが、この版の peer dependency は `@lynx-js/template-webpack-plugin@^0.11.0`。一方 `vue-lynx@0.4.0` 自身の template plugin 範囲は `^0.10.5`（0.x のため `<0.11.0`）であり、推移依存の公開後更新によって peer が食い違っている。

Web `fetch` の直接原因は Web Core/middleware の 0.20.2/0.19.8 不一致であり、まず Rspeedy 0.14.2 への変更だけで動作確認するのが小さい変更になる。再現性と peer 整合性も厳密にする場合は、`@lynx-js/css-extract-webpack-plugin@0.7.0`（peer `template-webpack-plugin@^0.10.0`）も override/pin する。

推奨する固定セット:

```text
vue-lynx                         0.4.0
@lynx-js/rspeedy                 0.14.2
@lynx-js/template-webpack-plugin 0.10.9 (transitive; lock/override)
@lynx-js/web-core                0.20.2 (transitive)
@lynx-js/web-rsbuild-server-middleware 0.20.2 (transitive)
@lynx-js/css-extract-webpack-plugin 0.7.0 (optional override for clean peer graph)
```

## 代替案

Rspeedy 0.13.5 を維持するなら、2026-03-09 に同日公開された template plugin 0.10.5 / web-core-wasm 0.0.5 系へ戻す案がある。ただし現在の Web Core 0.20.2 系から複数の推移依存を巻き戻す必要があり、0.14.2 への一点更新より検証範囲が広い。

最新の Rspeedy 0.16.5 への一気の更新は推奨しない。Rsbuild 1.7 系から 2.1 系、新しい `@lynx-js/rsbuild-plugin` 構成、Node engine 要件への移行を含み、今回の runtime mismatch 修正を越える変更になる。

## 次の検証

1. `@lynx-js/rspeedy` を 0.14.2 に固定して install
2. lockfile で middleware 0.20.2 / Web Core 0.20.2 を確認
3. dev server を完全再起動（Preview runtime は HMR だけでは入れ替わらない）
4. MCP で Web Preview を再読込し、`fetch is not a function` の消失と `/api/articles`, `/api/tags` を確認

調査のみを行い、このステップでは依存ファイルを変更していない。
