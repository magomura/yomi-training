const { chromium } = require('playwright')

module.exports = function launch() {
  return chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    // Playwright adds --no-sandbox automatically when chromiumSandbox is false.
    chromiumSandbox: process.env.YOMI_NO_SANDBOX !== '1',
  })
}
