import { describe, it } from 'node:test'
import assert from 'node:assert'
import path from 'node:path'
import sharp from 'sharp'
import Vinyl from 'vinyl'
import responsive from '../lib/index.js'

const name = 'low-contrast.png'

// Low contrast with fine detail, so stretching or sharpening changes the pixels
async function makeSource () {
  const width = 120
  const height = 80
  const pixels = Buffer.alloc(width * height * 3)
  for (let i = 0; i < pixels.length; i += 1) {
    pixels[i] = 100 + (i * 37) % 60
  }
  return sharp(pixels, { raw: { width, height, channels: 3 } }).png().toBuffer()
}

async function run (contents, config) {
  const base = path.resolve('/images')
  const stream = responsive([{ name, format: 'webp', lossless: true, width: 60, ...config }], { silent: true })
  stream.end(new Vinyl({ base, path: path.join(base, name), contents }))
  const [file] = await stream.toArray()
  return sharp(file.contents).removeAlpha().raw().toBuffer()
}

function expected (contents, change = image => image) {
  return change(sharp(contents).resize(60)).removeAlpha().raw().toBuffer()
}

describe('gulp-responsive', () => {
  describe('image operations', () => {
    it('should keep the pixels of a plain resize by default', async () => {
      const contents = await makeSource()
      assert.deepStrictEqual(await run(contents), await expected(contents))
    })

    for (const option of ['normalize', 'sharpen']) {
      it(`should not ${option} when \`${option}\` is false`, async () => {
        const contents = await makeSource()
        assert.deepStrictEqual(await run(contents, { [option]: false }), await expected(contents))
      })

      it(`should ${option} when \`${option}\` is true`, async () => {
        const contents = await makeSource()
        const actual = await run(contents, { [option]: true })
        assert.deepStrictEqual(actual, await expected(contents, image => image[option]()))
        assert.notDeepStrictEqual(actual, await expected(contents))
      })
    }
  })
})
