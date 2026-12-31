import { styleText } from 'node:util'

// Gulp reads `showStack` and calls `toString` to report plugin errors
export default class PluginError extends Error {
  constructor (plugin, error, { showStack = false } = {}) {
    const isError = error instanceof Error
    super(isError ? error.message : error, isError ? { cause: error } : undefined)
    this.plugin = plugin
    this.showStack = showStack
    if (isError) {
      this.stack = error.stack
    }
  }

  toString () {
    const header =
      `${styleText('red', this.name)} in plugin "${styleText('cyan', this.plugin)}"`
    const details = this.showStack ? `\nStack:\n${this.stack}` : ''

    return `${header}\nMessage:\n    ${this.message}${details}`
  }
}
