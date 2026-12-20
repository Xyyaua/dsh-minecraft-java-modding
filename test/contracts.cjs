/*
 * Dependency-free contract tests for the Minecraft Java modding bundle.
 * Run from the bundle directory: node test/contracts.cjs
 */
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const root = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')
const pkg = JSON.parse(read('package.json'))
const source = read('client.js')
const prompt = read('prompt.md').trim()
const patch = read('cordis.patch.yml')

// --- bundle shape -----------------------------------------------------------
assert.equal(pkg.name, '@local/dsh-minecraft-java-modding')
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
assert.equal(pkg.exports['./client'], './client.js')
assert.equal(pkg.engines.dsh, '^0.3.0-rc.4')
for (const rel of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/zh.json', 'locale/en.json', 'prompt.md']) {
  assert.ok(fs.existsSync(path.join(root, rel)), `missing bundle file: ${rel}`)
}
for (const locale of ['zh', 'en']) {
  const messages = JSON.parse(read(`locale/${locale}.json`))
  assert.ok(messages.meta.title.length > 0 && messages.meta.description.length > 0)
}

// --- generated patch and prompt must stay in sync ---------------------------
const prefixLine = patch.split(/\r?\n/).find(line => /^\s+prefix: /.test(line))
assert.ok(prefixLine, 'persona prefix missing from cordis.patch.yml')
const personaPrompt = JSON.parse(prefixLine.slice(prefixLine.indexOf('prefix: ') + 'prefix: '.length))
assert.equal(personaPrompt, prompt, 'run: node scripts/build-patch.mjs')
assert.equal((prompt.match(/\{\{/g) || []).length, 1, 'only {{model}} is a prompt variable')
assert.ok(prompt.includes('{{model}}'))
assert.ok(patch.includes('id: preset-minecraft-modding'))
assert.ok(patch.includes('id: minecraft-modding'))
assert.ok(patch.includes('name: Minecraft Java 版模组制作'))
assert.ok(patch.includes('id: tool-pwsh'))
assert.ok(patch.includes('id: tool-ask-user'))

// --- load the browser module in a tiny loader shim --------------------------
let mod
const sandbox = { window: { __ModuleLoader__: { load(value) { mod = value } } } }
vm.runInNewContext(source, sandbox, { filename: 'client.js' })
assert.equal(mod.id, pkg.name, 'browser module id must equal package name')
const ReactStub = {
  Fragment: Symbol.for('react.fragment'),
  createElement() { throw new Error('components are not rendered by this contract test') },
  useCallback() {}, useEffect() {}, useId() {}, useRef() {}, useState() {},
}
const plugin = mod.factory(name => {
  if (name === 'react') return ReactStub
  throw new Error('unexpected browser module: ' + name)
})
assert.deepEqual([...plugin.inject].sort(), ['locale', 'slots', 'uiWorkspace'])
const t = plugin.__test
const plain = value => JSON.parse(JSON.stringify(value))

assert.deepEqual([...t.VERSION_IDS], ['26.4.1', '26.3', '26.2', '26.1.2', '1.21.11', '1.21.10', '1.21.8', '1.21.4', '1.21.1', '1.20.1'])
assert.deepEqual([...t.LOADER_IDS], ['fabric', 'neoforge', 'forge', 'quilt'])
assert.equal(t.VERSION_IDS.length, new Set(t.VERSION_IDS).size)
assert.equal(t.LOADER_IDS.length, new Set(t.LOADER_IDS).size)

// --- pure selection helpers -------------------------------------------------
assert.deepEqual(plain(t.normalizeSelection({
  versions: ['1.21.1', 'unknown', '1.21.8', '1.21.1'],
  loaders: ['forge', 'not-a-loader', 'fabric', 'forge'],
})), { versions: ['1.21.8', '1.21.1'], customVersions: [], loaders: ['fabric', 'forge'] })
assert.deepEqual(plain(t.normalizeSelection(null)), { versions: [], customVersions: [], loaders: [] })
assert.deepEqual(plain(t.DEFAULT_SELECTION), { versions: ['1.21.1'], customVersions: [], loaders: ['fabric', 'neoforge'] })
assert.deepEqual(plain(t.toggleIn(t.LOADER_IDS, [], 'quilt')), ['quilt'])
assert.deepEqual(plain(t.toggleIn(t.LOADER_IDS, ['fabric', 'quilt'], 'quilt')), ['fabric'])

// Custom Minecraft version IDs survive normalization without duplicating a
// preset version, and only safe version-like text is accepted.
assert.equal(t.cleanCustomVersion('  1.19.2  '), '1.19.2')
assert.equal(t.cleanCustomVersion('1.21.2  pre1'), '1.21.2 pre1')
assert.equal(t.isValidCustomVersion('1.19.2'), true)
assert.equal(t.isValidCustomVersion('1.21.2-pre1'), true)
assert.equal(t.isValidCustomVersion('25w14craftmine'), true)
assert.equal(t.isValidCustomVersion('bad<version>'), false)
assert.equal(t.isValidCustomVersion('版本1.19.2'), false)
assert.equal(t.isValidCustomVersion('a'.repeat(41)), false)
assert.deepEqual(plain(t.normalizeSelection({
  versions: ['1.21.1'],
  customVersions: [' 1.19.2 ', '1.19.2', '1.21.1', '1.20.1 ', 'bad!', '1.21.2-pre1', 42, ''],
  loaders: ['fabric'],
})), {
  versions: ['1.21.1'],
  customVersions: ['1.19.2', '1.21.2-pre1'],
  loaders: ['fabric'],
})
assert.equal(t.MAX_CUSTOM_VERSIONS, 12)
assert.equal(t.normalizeSelection({
  customVersions: Array.from({ length: 20 }, (_, i) => '1.19.' + i),
}).customVersions.length, 12)

const matrix = t.buildTargetPrompt({
  versions: ['1.21.8', '1.21.1'],
  loaders: ['neoforge', 'fabric'],
})
assert.ok(matrix.startsWith('【Minecraft Java 版模组制作 · 目标矩阵】'))
assert.ok(matrix.endsWith('【目标矩阵结束】'))
assert.match(matrix, /Minecraft Java 版版本（多选）：1\.21\.8、1\.21\.1/)
assert.match(matrix, /模组加载器（多选）：Fabric、NeoForge/)
assert.match(matrix, /需要覆盖的目标组合（笛卡尔积）：1\.21\.8 × Fabric；1\.21\.8 × NeoForge；1\.21\.1 × Fabric；1\.21\.1 × NeoForge/)
assert.equal((matrix.match(/ × /g) || []).length, 4)
assert.throws(() => t.buildTargetPrompt({ versions: ['1.21.1'], loaders: [] }))

const customMatrix = t.buildTargetPrompt({
  versions: ['1.21.1'],
  customVersions: ['1.19.2', '1.21.2-pre1'],
  loaders: ['fabric', 'quilt'],
})
assert.match(customMatrix, /Minecraft Java 版版本（多选）：1\.21\.1、1\.19\.2、1\.21\.2-pre1/)
assert.match(customMatrix, /需要覆盖的目标组合（笛卡尔积）：1\.21\.1 × Fabric；1\.21\.1 × Quilt；1\.19\.2 × Fabric；1\.19\.2 × Quilt；1\.21\.2-pre1 × Fabric；1\.21\.2-pre1 × Quilt/)
assert.equal((customMatrix.match(/ × /g) || []).length, 6)
assert.match(t.buildTargetPrompt({ customVersions: ['1.19.2'], loaders: ['fabric'] }), /1\.19\.2 × Fabric/)
assert.throws(() => t.buildTargetPrompt({ customVersions: ['bad!'], versions: [], loaders: ['fabric'] }))

// --- every edit is persisted immediately; a cleared choice is a choice ------
const savedValues = new Map()
sandbox.window.localStorage = {
  getItem(key) { return savedValues.has(key) ? savedValues.get(key) : null },
  setItem(key, value) { savedValues.set(key, String(value)) },
}
assert.equal(t.savedSelection(), null, 'no stored preference falls back to defaults')
const remembered = t.persistSelection({
  versions: ['1.21.1'],
  customVersions: ['1.19.2'],
  loaders: ['fabric', 'forge'],
})
assert.deepEqual(plain(remembered), { versions: ['1.21.1'], customVersions: ['1.19.2'], loaders: ['fabric', 'forge'] })
assert.deepEqual(plain(t.savedSelection()), plain(remembered), 'custom versions round-trip through storage')
assert.equal(savedValues.size, 1)
const cleared = t.persistSelection({ versions: [], customVersions: [], loaders: [] })
assert.deepEqual(plain(cleared), { versions: [], customVersions: [], loaders: [] })
assert.deepEqual(plain(t.savedSelection()), plain(cleared), 'cleared selection must not collapse to the defaults')
const storageKey = [...savedValues.keys()][0]
savedValues.set(storageKey, '{corrupt')
assert.equal(t.savedSelection(), null, 'corrupt storage falls back to defaults')

// Merge replaces only the generated block and never duplicates it.
const idea = '做一个能存放物品的旅行背包。'
const merged = t.mergeTargetBlock(idea, matrix)
assert.equal(merged, idea + '\n\n' + matrix)
assert.equal(t.mergeTargetBlock(idea + '\n\n' + matrix, t.buildTargetPrompt({ versions: ['1.20.1'], loaders: ['forge'] })),
  idea + '\n\n' + t.buildTargetPrompt({ versions: ['1.20.1'], loaders: ['forge'] }))
assert.equal(merged.match(/【Minecraft Java 版模组制作 · 目标矩阵】/g).length, 1)
assert.equal(t.mergeTargetBlock('  \n ', matrix), matrix)
assert.equal(t.mergeTargetBlock(idea + '\n\n' + matrix + '\n\n请顺便写 README。', matrix).endsWith('请顺便写 README。'), true)

// --- slot, locale, and start-session wiring ---------------------------------
let registration
let localeCall
let sessionCalls = 0
const effects = []
plugin.apply({
  effect(fn) { effects.push(fn()) },
  locale: { register(ns, dicts) { localeCall = { ns, dicts }; return () => {} } },
  slots: {
    inject(owner, callback) { assert.equal(owner, 'conversation.input.left'); return callback() },
    register(options, component) { registration = { options, component }; return () => {} },
  },
  uiWorkspace: { startSession() { sessionCalls += 1 } },
})
assert.equal(localeCall.ns, 'minecraftModding')
assert.equal(registration.options.name, 'conversation.input.left')
assert.equal(registration.options.id, 'minecraft-modding-builder')
assert.equal(registration.options.locale, 'minecraftModding')
assert.equal(typeof registration.component, 'function')
assert.equal(effects.length, 1)
assert.equal(typeof effects[0], 'function')

assert.deepEqual(Object.keys(localeCall.dicts.zh).sort(), Object.keys(localeCall.dicts.en).sort())
const literalKeys = new Set([...source.matchAll(/\bt\('([^']+)'/g)].map(match => match[1]))
for (const key of literalKeys) {
  assert.ok(key in localeCall.dicts.zh, `missing zh locale key: ${key}`)
  assert.ok(key in localeCall.dicts.en, `missing en locale key: ${key}`)
}
for (const key of ['loader.fabric.desc', 'loader.neoforge.desc', 'loader.forge.desc', 'loader.quilt.desc']) {
  assert.ok(key in localeCall.dicts.zh && key in localeCall.dicts.en)
}

// The registered locale is bilingual and uses interpolation names the UI passes.
for (const dictionary of [localeCall.dicts.zh, localeCall.dicts.en]) {
  assert.match(dictionary['summary.equation'], /\{versions\}.*\{loaders\}.*\{total\}/)
  assert.match(dictionary['summary.selected'], /\{versions\}.*\{loaders\}/)
}

console.log('contracts: all checks passed')
