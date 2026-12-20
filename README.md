# FAST CARD

リアルタイム2人対戦ソリティア。右上の「遊び方」でルールを確認できます。練習はリポジトリをダウンロードし index.html をブラウザで開きます。無料、SCの移動なし。

各自別のデッキから28枚を全公開し、残る48枚を混ぜて共有。山札は1枚ずつ、次の公開まで0.8秒。流した札は再循環。公開札へのタップは場に即配置、ドラッグは離した時に判定。通信対戦ではサーバーで先に成立した操作が優先。自分の場・組札と同一の公開札は触れた時点で3秒停止。古い公開番号の操作は無効。同じ場所を310ms以内に再タップすると最初の札を組札へ送ります。組札からは戻せません。4組完成か5分経過で終了。時間切れは組札の総枚数、同点は引き分け。解ける初期配置の保証はありません。

## Subsocial 運営向け

β版のアプリトピックでは「体験版URLを設定」に通常URLを保存。リンクだけの状態から起動するには、運営側で対象トピック、URL、審査した固定コミットを一致させて index.html をパッケージ登録し、有効な承認が必要です。単体はCPU練習です。ops/operators-public-beta の sink-four-v1 は4Ball専用です。Fast Cardに付与しないでください。コメント参加と対人戦は別途専用アダプターの実装が必要です。

### 専用アダプターの参考実装（本体未導入）

トピック登録用URLは https://github.com/subsocial-net/Fast-Card 。ホスト側への登録が必要です。Pages不要。固定コミットをレビューして fast-card.json と subsocial.mjs をホストに同梱。閲覧権限を確認し matches(url) で照合後 mount(container,url,reviewedJSON,request) を呼び、離脱時は戻り値の関数を実行。投稿URLからコードを取得しないこと。request省略でCPU練習。

対戦は engine.mjs と service.mjs を信頼済みサーバーに同梱し、トピックごとに単一プロセスで service() を1個保持。保存済み新着コメントのみ comment(memberId,commentId,本文) に渡す。s は15秒でCPU補充、sc は即CPU、sh は2人待ち、c は取消。試合中は観戦。次戦は終了後に再応募。

親の request(data) は認証済み同一サイトPOST経由でサーバーの request(memberId,data) を呼びJSONを返す。会員IDはセッションから取得し観戦者はnull。ホストで参加資格・閲覧権限・CSRF・サイズ・頻度を検査。約150ms間隔の状態取得と操作を許容。時刻・CPUはアクセス時に進行。再起動で試合と待機列は消失。報酬・永続化・本番負荷試験は対象外。

Node.js 24で外部依存なし。template.html と engine.mjs の編集後は node build.mjs で生成し node test.mjs で確認。
