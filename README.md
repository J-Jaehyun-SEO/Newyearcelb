# Starwish

새해 야경 카드와 24초 라이트 쇼를 제공합니다. 공유 링크에는 작성자 이름과 썸네일만 미리 표시됩니다. 링크를 가진 사람은 본문을 볼 수 있습니다.

## Cloudflare Pages

- Production branch `main`
- Build command `node build.mjs`
- Output directory `dist`
- D1 binding `DB` for card storage. The first write creates the cards table.
- Set ADSENSE_HOST to the exact production hostname and ADSENSE_CLIENT to the publisher ID to enable verification. No live advertising scripts are included.
- Run `node build.mjs && node test.mjs` using Node.js 24 for local integration checks.

Never commit secrets or live card records.
