const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {articles} = require('./copy.json')
const root = path.resolve(__dirname, '../dist')
const routes = ['/', '/about', '/how-we-work', '/contact', '/services', '/guides',
  ...articles.map(article => '/' + article.slug)]

const pages = new Map(routes.map(route => {
  const filename = route === '/' ? 'index.html' : route === '/guides' ? 'guides/index.html' : route.slice(1) + '.html'
  return [route, fs.readFileSync(path.join(root, filename), 'utf8')]
}))
const images = new Map()
const media = new Set()
for (const [route, html] of pages) {
  assert.equal((html.match(/<h1\b/g) || []).length, 1, route + ' must have one heading')
  for (const [,attr] of html.matchAll(/(?:href|src|poster|data-film-src)="([/#][^"]*)"/g)) {
    const url = new URL(attr, 'https://wawzn.com' + route)
    if (url.pathname.includes('.')) {
      const file = path.join(root, url.pathname)
      assert(fs.existsSync(file) && fs.statSync(file).size, route + ' is missing ' + attr)
      media.add(file)
    } else {
      assert(pages.has(url.pathname), route + ' links to an invalid route ' + attr)
      if (url.hash) assert(pages.get(url.pathname).includes('id="' + url.hash.slice(1) + '"'),
        route + ' links to a missing section ' + attr)
    }
  }
  for (const [,src] of html.matchAll(/<img\b[^>]*?src="([^"]+)"/g)) {
    assert(!images.has(src), src + ' is repeated on ' + route + ' and ' + images.get(src))
    images.set(src,route)
  }
}
console.log('Verified ' + pages.size + ' pages, ' + images.size + ' distinct images and ' + media.size + ' local files.')
