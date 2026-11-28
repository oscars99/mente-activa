#!/bin/sh
# Builds one language of the app for GitHub Pages and publishes dist/ to that site's gh-pages branch.
#   sh scripts/deploy.sh es   → Mente Activa  (this repo)
#   sh scripts/deploy.sh en   → Active Mind   (oscars99/active-mind)
set -e
cd "$(dirname "$0")/.."

case "${1:-es}" in
  es)
    NAME="Mente Activa"
    REPO_PATH=mente-activa
    REMOTE="$(git remote get-url origin)"
    ;;
  en)
    NAME="Active Mind"
    REPO_PATH=active-mind
    REMOTE=https://github.com/oscars99/active-mind.git
    ;;
  *)
    echo "Usage: sh scripts/deploy.sh es|en" >&2
    exit 1
    ;;
esac
URL="https://oscars99.github.io/$REPO_PATH/"

npm test
VITE_LANG="${1:-es}" BASE_PATH="/$REPO_PATH/" npm run build
touch dist/.nojekyll
cat > dist/README.md <<EOF
# $NAME

Built site, published automatically. Live at $URL

Source code: https://github.com/oscars99/mente-activa (run \`npm run deploy\` for Spanish, \`npm run deploy:en\` for English).
EOF

cd dist
git init -q -b gh-pages
git add -A
git commit -q -m "Publish $(date '+%Y-%m-%d %H:%M')"
git push -f -q "$REMOTE" gh-pages
rm -rf .git
echo "Published: $URL"
