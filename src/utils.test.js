import { test } from 'node:test'
import assert from 'node:assert/strict'
import { destination, lunarDate, webAddress } from './utils.js'

test('带路径、中文域名与明确的 HTTP 地址直接打开', () => {
  assert.equal(destination(' abc.com:9000/x?k=1 ', 'baidu'), 'https://abc.com:9000/x?k=1')
  assert.equal(webAddress('例子.中国'), 'https://xn--fsqu00a.xn--fiqs8s/')
  assert.equal(webAddress('http://localhost:3000'), 'http://localhost:3000/')
})
test('拒绝不安全的快捷方式', () => {
  for (const text of [
    'javascript:alert(1)',
    'data:text/html,123',
    'https://a@b.com/',
    'file:///home',
    'https://',
    'not a url',
  ]) {
    assert.equal(webAddress(text), null)
  }
})
test('按选定的搜索引擎对搜索词编码', () => {
  assert.equal(destination('   ', 'google'), '')
  assert.equal(destination('A & B', 'bing'), 'https://www.bing.com/search?q=A%20%26%20B')
  assert.equal(destination('晴屿', 'baidu'), 'https://www.baidu.com/s?wd=' + encodeURIComponent('晴屿'))
  assert.equal(destination('3.14', 'google'), 'https://www.google.com/search?q=3.14')
  assert.equal(destination('3.14 + 2', 'google'), 'https://www.google.com/search?q=3.14%20%2B%202')
})
test('显示农历月初、初十及月底', () => {
  assert.equal(lunarDate(new Date(2026, 1, 17)), '正月初一')
  assert.equal(lunarDate(new Date(2026, 1, 26)), '正月初十')
  assert.equal(lunarDate(new Date(2026, 4, 18)), '四月初二')
  assert.equal(lunarDate(new Date(2026, 4, 16)), '三月三十')
})
