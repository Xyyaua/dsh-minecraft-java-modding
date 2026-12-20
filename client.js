window.__ModuleLoader__.load({
  id: '@local/dsh-minecraft-java-modding',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useId, useRef, useState } = React

    const NS = 'minecraftModding'
    const PRESET_ID = 'minecraft-modding'
    const STORAGE_KEY = 'dsh.minecraft-modding.selection.v1'
    const TARGET_START = '【Minecraft Java 版模组制作 · 目标矩阵】'
    const TARGET_END = '【目标矩阵结束】'
    const TARGET_BLOCK = /【Minecraft Java 版模组制作 · 目标矩阵】[\s\S]*?【目标矩阵结束】/

    // Curated for the picker, newest first. The Agent still verifies the real
    // toolchain availability for every version × loader pair before editing.
    const VERSION_IDS = Object.freeze([
      '26.4.1', '26.3', '26.2', '26.1.2',
      '1.21.11', '1.21.10', '1.21.8', '1.21.4', '1.21.1', '1.20.1',
    ])
    const LOADERS = Object.freeze([
      { id: 'fabric', name: 'Fabric', descKey: 'loader.fabric.desc' },
      { id: 'neoforge', name: 'NeoForge', descKey: 'loader.neoforge.desc' },
      { id: 'forge', name: 'Forge', descKey: 'loader.forge.desc' },
      { id: 'quilt', name: 'Quilt', descKey: 'loader.quilt.desc' },
    ])
    const LOADER_IDS = Object.freeze(LOADERS.map(loader => loader.id))
    const LOADER_BY_ID = new Map(LOADERS.map(loader => [loader.id, loader]))
    const MAX_CUSTOM_VERSIONS = 12
    const CUSTOM_VERSION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._+ -]{0,39}$/
    const DEFAULT_SELECTION = Object.freeze({
      versions: ['1.21.1'],
      customVersions: [],
      loaders: ['fabric', 'neoforge'],
    })

    const zh = {
      'eyebrow': 'Minecraft Java Edition · Modding Agent',
      'trigger': 'MC 目标',
      'triggerAria': 'MC 目标：打开 Minecraft 版本与模组加载器多选器',
      'title': 'Minecraft Java 版模组制作',
      'subtitle': '选择要支持的游戏版本与模组加载器。两组都能多选，Agent 会按你选出的全部组合工作。',
      'close': '关闭选择器',
      'versions.title': '游戏版本',
      'versions.hint': '可多选；每个版本都会与每个已选加载器组合。',
      'versions.selected': '已选 {count} 个',
      'versions.clear': '清空',
      'versions.clearAria': '清空已选游戏版本',
      'versions.custom.title': '自定义版本',
      'versions.custom.hint': '不在列表里？输入 Java 版版本号后点「添加」，例如 1.19.2 或 1.21.2-pre1。',
      'versions.custom.placeholder': '输入版本号，例如 1.19.2',
      'versions.custom.inputAria': '自定义 Minecraft Java 版版本号',
      'versions.custom.add': '添加',
      'versions.custom.removeAria': '移除自定义版本 {version}',
      'versions.custom.added': '已添加自定义版本 {version}。',
      'versions.custom.existsBuiltin': '{version} 已在预置列表中，已为你勾选。',
      'versions.custom.existsBuiltinSelected': '{version} 已在预置列表中，且已勾选。',
      'versions.custom.existsCustom': '{version} 已在自定义版本中。',
      'versions.custom.empty': '请输入版本号。',
      'versions.custom.invalid': '版本号需为 1–40 个字母、数字、点、连字符、下划线、加号或空格，并以字母或数字开头。',
      'versions.custom.limit': '自定义版本最多添加 {limit} 个。',
      'versions.custom.removed': '已移除自定义版本 {version}。',
      'versions.custom.listAria': '已添加的自定义版本',
      'loaders.title': '模组加载器',
      'loaders.hint': '可多选；只支持你选中的加载器，不会额外加目标。',
      'loaders.selected': '已选 {count} 个',
      'loaders.clear': '清空',
      'loaders.clearAria': '清空已选模组加载器',
      'loader.fabric.desc': '轻量、更新快，常用 Fabric API 与 Mixin。',
      'loader.neoforge.desc': 'NeoForge 生态，1.20.2 起独立于 Forge 主线。',
      'loader.forge.desc': '经典生态，老版本与整合包生态广。',
      'loader.quilt.desc': 'Fabric 系社区分支，先确认版本与工具链。',
      'summary.title': '目标矩阵',
      'summary.incomplete': '至少选择 1 个版本和 1 个加载器，才能组成目标矩阵。',
      'summary.equation': '{versions} 个版本 × {loaders} 个加载器 = {total} 个目标组合',
      'summary.selected': '版本：{versions}　·　加载器：{loaders}',
      'summary.note': '进入新会话后，Agent 会先核对每个组合的官方工具链，再规划共享核心与适配层。',
      'footer.applyHint': '会进入「Minecraft Java 版模组制作」会话，把目标矩阵写入输入框；你还可以补充模组想法再发送。',
      'footer.close': '关闭',
      'footer.apply': '填入新会话',
    }

    const en = {
      'eyebrow': 'Minecraft Java Edition · Modding Agent',
      'trigger': 'MC targets',
      'triggerAria': 'MC targets: open the Minecraft version and mod loader multi-select',
      'title': 'Minecraft Java modding',
      'subtitle': 'Choose the game versions and mod loaders to support. Both groups allow multiple choices; the Agent works from every combination you select.',
      'close': 'Close picker',
      'versions.title': 'Game versions',
      'versions.hint': 'Multi-select. Every chosen version is paired with every chosen loader.',
      'versions.selected': '{count} selected',
      'versions.clear': 'Clear',
      'versions.clearAria': 'Clear selected game versions',
      'versions.custom.title': 'Custom version',
      'versions.custom.hint': 'Not in the list? Enter a Java version ID and choose Add — for example 1.19.2 or 1.21.2-pre1.',
      'versions.custom.placeholder': 'Version ID, e.g. 1.19.2',
      'versions.custom.inputAria': 'Custom Minecraft Java version ID',
      'versions.custom.add': 'Add',
      'versions.custom.removeAria': 'Remove custom version {version}',
      'versions.custom.added': 'Added custom version {version}.',
      'versions.custom.existsBuiltin': '{version} is already in the preset list and has been selected.',
      'versions.custom.existsBuiltinSelected': '{version} is already in the preset list and is selected.',
      'versions.custom.existsCustom': '{version} is already a custom version.',
      'versions.custom.empty': 'Enter a version ID.',
      'versions.custom.invalid': 'Use 1–40 letters, digits, dots, hyphens, underscores, plus signs, or spaces, starting with a letter or digit.',
      'versions.custom.limit': 'You can add up to {limit} custom versions.',
      'versions.custom.removed': 'Removed custom version {version}.',
      'versions.custom.listAria': 'Added custom versions',
      'loaders.title': 'Mod loaders',
      'loaders.hint': 'Multi-select. Only the loaders you pick become targets.',
      'loaders.selected': '{count} selected',
      'loaders.clear': 'Clear',
      'loaders.clearAria': 'Clear selected mod loaders',
      'loader.fabric.desc': 'Lightweight and fast-moving; usually Fabric API + Mixin.',
      'loader.neoforge.desc': 'The NeoForge ecosystem, separate from Forge from 1.20.2 onward.',
      'loader.forge.desc': 'The long-standing ecosystem with broad legacy support.',
      'loader.quilt.desc': 'A Fabric-lineage community fork; confirm version and tooling support.',
      'summary.title': 'Target matrix',
      'summary.incomplete': 'Choose at least one version and one loader to build a target matrix.',
      'summary.equation': '{versions} version(s) × {loaders} loader(s) = {total} target combination(s)',
      'summary.selected': 'Versions: {versions} · Loaders: {loaders}',
      'summary.note': 'In the new session, the Agent verifies each combination’s official toolchain before planning the shared core and adapter layers.',
      'footer.applyHint': 'Opens a Minecraft Java modding session and puts the target matrix in the composer. You can add your mod idea before sending.',
      'footer.close': 'Close',
      'footer.apply': 'Fill new session',
    }

    function cleanCustomVersion(value) {
      return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
    }

    function isValidCustomVersion(value) {
      return typeof value === 'string' && CUSTOM_VERSION_PATTERN.test(value)
    }

    function normalizeSelection(value) {
      const source = value !== null && typeof value === 'object' ? value : {}
      const versions = new Set(Array.isArray(source.versions) ? source.versions : [])
      const loaders = new Set(Array.isArray(source.loaders) ? source.loaders : [])
      const customVersions = []
      const seen = new Set(VERSION_IDS.map(id => id.toLowerCase()))
      if (Array.isArray(source.customVersions)) {
        for (const raw of source.customVersions) {
          if (customVersions.length >= MAX_CUSTOM_VERSIONS) break
          const candidate = cleanCustomVersion(raw)
          if (!isValidCustomVersion(candidate)) continue
          const key = candidate.toLowerCase()
          if (seen.has(key)) continue
          seen.add(key)
          customVersions.push(candidate)
        }
      }
      return {
        versions: VERSION_IDS.filter(id => versions.has(id)),
        customVersions,
        loaders: LOADER_IDS.filter(id => loaders.has(id)),
      }
    }

    function savedSelection() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (raw === null) return null
        const parsed = JSON.parse(raw)
        if (parsed === null) return null
        // An explicitly cleared selection is a real preference too; only an
        // absent or unreadable record falls back to DEFAULT_SELECTION.
        return normalizeSelection(parsed)
      } catch {
        return null
      }
    }

    let lastSelection = savedSelection() ?? normalizeSelection(DEFAULT_SELECTION)

    function initialSelection() {
      return {
        versions: [...lastSelection.versions],
        customVersions: [...lastSelection.customVersions],
        loaders: [...lastSelection.loaders],
      }
    }

    function persistSelection(selection) {
      lastSelection = normalizeSelection(selection)
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lastSelection)) } catch { /* storage is optional */ }
      return lastSelection
    }

    function toggleIn(order, selected, id) {
      const next = new Set(selected)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return order.filter(candidate => next.has(candidate))
    }

    function buildTargetPrompt(selection) {
      const normalized = normalizeSelection(selection)
      const allVersions = [...normalized.versions, ...normalized.customVersions]
      if (allVersions.length === 0 || normalized.loaders.length === 0) {
        throw new Error('Select at least one Minecraft version and one mod loader.')
      }
      const versions = allVersions.join('、')
      const loaders = normalized.loaders.map(id => LOADER_BY_ID.get(id).name).join('、')
      const combinations = allVersions.flatMap(version =>
        normalized.loaders.map(loaderId => version + ' × ' + LOADER_BY_ID.get(loaderId).name))
      return [
        TARGET_START,
        '- Minecraft Java 版版本（多选）：' + versions,
        '- 模组加载器（多选）：' + loaders,
        '- 需要覆盖的目标组合（笛卡尔积）：' + combinations.join('；'),
        '- 来源：DSH「Minecraft Java 版模组制作」选择器。',
        '',
        '请把以上全部组合作为本次任务的硬约束，不要擅自缩减版本或加载器。先核对每个组合的官方工具链与依赖，再制定共享核心、版本适配与加载器适配方案。若我还没有给出具体模组想法，请先向我确认要做什么、客户端/服务端范围与验收标准。',
        TARGET_END,
      ].join('\n')
    }

    function mergeTargetBlock(draft, block) {
      const text = typeof draft === 'string' ? draft : ''
      if (TARGET_BLOCK.test(text)) return text.replace(TARGET_BLOCK, block)
      if (text.trim() === '') return block
      return text.replace(/\s+$/, '') + '\n\n' + block
    }

    function CubeIcon({ size = 16 }) {
      return h('svg', { viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M12 2.2 21.4 7v10L12 21.8 2.6 17V7L12 2.2Z', fill: 'currentColor', opacity: 0.24 }),
        h('path', { d: 'M12 2.2 21.4 7 12 11.8 2.6 7 12 2.2Z', fill: 'currentColor', opacity: 0.96 }),
        h('path', { d: 'M2.6 7 12 11.8v10L2.6 17V7Z', fill: 'currentColor', opacity: 0.56 }),
        h('path', { d: 'M21.4 7 12 11.8v10L21.4 17V7Z', fill: 'currentColor', opacity: 0.32 }),
      )
    }

    function CheckIcon({ size = 12 }) {
      return h('svg', { viewBox: '0 0 12 12', width: size, height: size, 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'm2.2 6.2 2.5 2.6 5.1-5.6', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function CloseIcon({ size = 16 }) {
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'm3 3 10 10M13 3 3 13', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
      )
    }

    function ChevronIcon({ size = 12 }) {
      return h('svg', { viewBox: '0 0 12 12', width: size, height: size, 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'm2.5 4.5 3.5 3.5 3.5-3.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function ArrowIcon({ size = 14 }) {
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M2.5 8h10m-4-4 4 4-4 4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function LoaderArt({ id }) {
      const art = {
        fabric: h('path', { d: 'M5 7h14M5 12h14M5 17h14M8 4v16M12 4v16M16 4v16', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }),
        neoforge: h('path', { d: 'M5.5 18.5v-13l13 13v-13', fill: 'none', stroke: 'currentColor', strokeWidth: 2.8, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        forge: h('path', { d: 'm14.2 3.9 5.9 5.9-2.7 2.7-1.7-1.7-5.8 5.8 1.6 1.6-2.1 2.1-5.9-5.9 2.1-2.1 1.6 1.6 5.8-5.8-1.7-1.7 2.9-2.5Z', fill: 'currentColor' }),
        quilt: h(React.Fragment, null,
          h('rect', { x: 4, y: 4, width: 7, height: 7, rx: 1.4, fill: 'currentColor' }),
          h('rect', { x: 13, y: 4, width: 7, height: 7, rx: 1.4, fill: 'currentColor', opacity: 0.7 }),
          h('rect', { x: 4, y: 13, width: 7, height: 7, rx: 1.4, fill: 'currentColor', opacity: 0.7 }),
          h('rect', { x: 13, y: 13, width: 7, height: 7, rx: 1.4, fill: 'currentColor', opacity: 0.45 }),
        ),
      }[id]
      return h('span', { className: 'mcmd-loaderArt mcmd-art-' + id, 'aria-hidden': true },
        h('svg', { viewBox: '0 0 24 24', width: 23, height: 23, focusable: 'false' }, art))
    }

    function PickerDialog({ Portal, t, initialSelection, onChange, onClose, onApply, returnFocusRef }) {
      const dialogRef = useRef(null)
      const confirmedRef = useRef(false)
      const firstVersionRef = useRef(null)
      const firstLoaderRef = useRef(null)
      const customInputRef = useRef(null)
      const [draftSelection, setDraftSelection] = useState(() => ({
        versions: [...initialSelection.versions],
        customVersions: [...(initialSelection.customVersions ?? [])],
        loaders: [...initialSelection.loaders],
      }))
      const [customInput, setCustomInput] = useState('')
      const [customFeedback, setCustomFeedback] = useState(null)
      const titleId = useId()
      const subtitleId = useId()
      const versionsLabelId = useId()
      const loadersLabelId = useId()
      const customInputId = useId()
      const customFeedbackId = useId()

      useEffect(() => {
        const dialog = dialogRef.current
        const previousOverflow = document.body.style.overflow
        const autofocus = dialog?.querySelector('[data-mcmd-autofocus]') ?? dialog
        if (autofocus && typeof autofocus.focus === 'function') autofocus.focus()
        document.body.style.overflow = 'hidden'
        return () => {
          document.body.style.overflow = previousOverflow
          if (!confirmedRef.current) {
            const target = returnFocusRef?.current
            if (target && typeof target.focus === 'function' && document.contains(target)) target.focus()
          }
        }
      }, [returnFocusRef])

      function handleKeyDown(event) {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          onClose()
          return
        }
        if (event.key !== 'Tab') return
        const dialog = dialogRef.current
        if (!dialog) return
        const focusables = Array.from(dialog.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )).filter(node => node.getClientRects().length > 0)
        if (focusables.length === 0) {
          event.preventDefault()
          dialog.focus()
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement
        if (event.shiftKey && (active === first || !dialog.contains(active))) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
          event.preventDefault()
          first.focus()
        }
      }

      // Keep the dialog's keyboard contract working even if focus is dropped
      // for a frame (for example after a Clear button unmounts itself).
      useEffect(() => {
        document.addEventListener('keydown', handleKeyDown, true)
        return () => document.removeEventListener('keydown', handleKeyDown, true)
      }, [onClose])

      // Every edit is the new remembered preference: there is no separate
      // Apply-to-save step. The parent writes it to localStorage immediately.
      function setDraft(next) {
        setDraftSelection(next)
        onChange(next)
      }

      function toggleVersion(version) {
        setDraft({
          ...draftSelection,
          versions: toggleIn(VERSION_IDS, draftSelection.versions, version),
        })
      }

      function toggleLoader(loaderId) {
        setDraft({
          ...draftSelection,
          loaders: toggleIn(LOADER_IDS, draftSelection.loaders, loaderId),
        })
      }

      function clearVersions() {
        setDraft({ ...draftSelection, versions: [], customVersions: [] })
        setCustomFeedback(null)
        requestAnimationFrame(() => firstVersionRef.current?.focus())
      }

      function clearLoaders() {
        setDraft({ ...draftSelection, loaders: [] })
        requestAnimationFrame(() => firstLoaderRef.current?.focus())
      }

      function addCustomVersion() {
        const candidate = cleanCustomVersion(customInput)
        if (candidate === '') {
          setCustomFeedback({ tone: 'error', text: t('versions.custom.empty') })
          return
        }
        if (!isValidCustomVersion(candidate)) {
          setCustomFeedback({ tone: 'error', text: t('versions.custom.invalid') })
          return
        }
        const builtin = VERSION_IDS.find(id => id.toLowerCase() === candidate.toLowerCase())
        if (builtin) {
          const alreadySelected = draftSelection.versions.includes(builtin)
          if (!alreadySelected) {
            setDraft({
              ...draftSelection,
              versions: VERSION_IDS.filter(id => id === builtin || draftSelection.versions.includes(id)),
            })
          }
          setCustomInput('')
          setCustomFeedback({
            tone: 'info',
            text: alreadySelected
              ? t('versions.custom.existsBuiltinSelected', { version: builtin })
              : t('versions.custom.existsBuiltin', { version: builtin }),
          })
          requestAnimationFrame(() => customInputRef.current?.focus())
          return
        }
        const existing = draftSelection.customVersions.find(id => id.toLowerCase() === candidate.toLowerCase())
        if (existing) {
          setCustomFeedback({ tone: 'info', text: t('versions.custom.existsCustom', { version: existing }) })
          setCustomInput('')
          requestAnimationFrame(() => customInputRef.current?.focus())
          return
        }
        if (draftSelection.customVersions.length >= MAX_CUSTOM_VERSIONS) {
          setCustomFeedback({ tone: 'error', text: t('versions.custom.limit', { limit: MAX_CUSTOM_VERSIONS }) })
          return
        }
        setDraft({ ...draftSelection, customVersions: [...draftSelection.customVersions, candidate] })
        setCustomInput('')
        setCustomFeedback({ tone: 'info', text: t('versions.custom.added', { version: candidate }) })
        requestAnimationFrame(() => customInputRef.current?.focus())
      }

      function removeCustomVersion(version) {
        setDraft({
          ...draftSelection,
          customVersions: draftSelection.customVersions.filter(id => id !== version),
        })
        setCustomFeedback({ tone: 'info', text: t('versions.custom.removed', { version }) })
        requestAnimationFrame(() => customInputRef.current?.focus())
      }

      const allVersions = [...draftSelection.versions, ...draftSelection.customVersions]
      const versionCount = allVersions.length
      const loaderCount = draftSelection.loaders.length
      const total = versionCount * loaderCount
      const complete = versionCount > 0 && loaderCount > 0
      const versionLabels = allVersions.join('、')
      const loaderLabels = draftSelection.loaders.map(id => LOADER_BY_ID.get(id).name).join('、')

      function confirmApply() {
        if (!complete) return
        confirmedRef.current = true
        onApply({
          versions: [...draftSelection.versions],
          customVersions: [...draftSelection.customVersions],
          loaders: [...draftSelection.loaders],
        })
      }

      return h(Portal, null,
        h('div', { className: 'mcmd-overlay' },
          h('div', { className: 'mcmd-backdrop', 'aria-hidden': true, onClick: onClose }),
          h('div', {
            ref: dialogRef,
            className: 'mcmd-dialog',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': titleId,
            'aria-describedby': subtitleId,
            tabIndex: -1,
          },
            h('header', { className: 'mcmd-header' },
              h('div', { className: 'mcmd-titleRow' },
                h('span', { className: 'mcmd-mark', 'aria-hidden': true }, h(CubeIcon, { size: 28 })),
                h('div', { className: 'mcmd-headingCopy' },
                  h('p', { className: 'mcmd-eyebrow' }, t('eyebrow')),
                  h('h2', { className: 'mcmd-title', id: titleId }, t('title')),
                ),
                h('button', { type: 'button', className: 'mcmd-close', 'aria-label': t('close'), onClick: onClose },
                  h(CloseIcon, { size: 16 })),
              ),
              h('p', { className: 'mcmd-subtitle', id: subtitleId }, t('subtitle')),
            ),
            h('div', { className: 'mcmd-scroll' },
              h('section', { className: 'mcmd-section', 'aria-labelledby': versionsLabelId },
                h('div', { className: 'mcmd-sectionHead' },
                  h('div', { className: 'mcmd-sectionCopy' },
                    h('h3', { className: 'mcmd-h3', id: versionsLabelId },
                      h('span', { className: 'mcmd-step', 'aria-hidden': true }, '01'), t('versions.title')),
                    h('p', { className: 'mcmd-hint' }, t('versions.hint')),
                  ),
                  h('div', { className: 'mcmd-sectionMeta' },
                    h('span', { className: 'mcmd-count', 'aria-live': 'polite' }, t('versions.selected', { count: versionCount })),
                    versionCount > 0
                      ? h('button', {
                        type: 'button',
                        className: 'mcmd-textBtn',
                        'aria-label': t('versions.clearAria'),
                        onClick: clearVersions,
                      }, t('versions.clear'))
                      : null,
                  ),
                ),
                h('div', { className: 'mcmd-versionGrid', role: 'group', 'aria-labelledby': versionsLabelId },
                  VERSION_IDS.map((version, index) => {
                    const selected = draftSelection.versions.includes(version)
                    return h('button', {
                      key: version,
                      ref: index === 0 ? firstVersionRef : undefined,
                      type: 'button',
                      className: 'mcmd-version',
                      'aria-pressed': selected,
                      'data-mcmd-autofocus': index === 0 ? '' : undefined,
                      onClick: () => toggleVersion(version),
                    },
                      h('span', { className: 'mcmd-check', 'aria-hidden': true }, selected ? h(CheckIcon, { size: 12 }) : null),
                      h('span', null, version),
                    )
                  }),
                ),
                h('div', { className: 'mcmd-custom' },
                  h('div', { className: 'mcmd-customHead' },
                    h('span', { className: 'mcmd-customTitle' }, t('versions.custom.title')),
                    h('p', { className: 'mcmd-customHint' }, t('versions.custom.hint')),
                  ),
                  draftSelection.customVersions.length > 0
                    ? h('div', { className: 'mcmd-customChips', role: 'group', 'aria-label': t('versions.custom.listAria') },
                      draftSelection.customVersions.map(version => h('button', {
                        key: 'custom:' + version,
                        type: 'button',
                        className: 'mcmd-customChip',
                        'aria-label': t('versions.custom.removeAria', { version }),
                        title: t('versions.custom.removeAria', { version }),
                        onClick: () => removeCustomVersion(version),
                      }, h('span', null, version), h('span', { className: 'mcmd-customChipX', 'aria-hidden': true }, h(CloseIcon, { size: 11 })))),
                    )
                    : null,
                  h('form', {
                    className: 'mcmd-customForm',
                    onSubmit: event => {
                      event.preventDefault()
                      addCustomVersion()
                    },
                  },
                    h('input', {
                      ref: customInputRef,
                      id: customInputId,
                      type: 'text',
                      className: 'mcmd-customInput',
                      value: customInput,
                      placeholder: t('versions.custom.placeholder'),
                      'aria-label': t('versions.custom.inputAria'),
                      'aria-describedby': customFeedbackId,
                      'aria-invalid': customFeedback?.tone === 'error' ? 'true' : undefined,
                      maxLength: 40,
                      autoComplete: 'off',
                      spellCheck: false,
                      onChange: event => {
                        setCustomInput(event.target.value)
                        if (customFeedback !== null) setCustomFeedback(null)
                      },
                    }),
                    h('button', {
                      type: 'submit',
                      className: 'mcmd-addBtn',
                      disabled: cleanCustomVersion(customInput) === '',
                    }, t('versions.custom.add')),
                  ),
                  h('p', {
                    id: customFeedbackId,
                    className: 'mcmd-customFeedback',
                    'data-tone': customFeedback?.tone,
                    role: 'status',
                    'aria-live': 'polite',
                  }, customFeedback?.text ?? ''),
                ),
              ),
              h('section', { className: 'mcmd-section', 'aria-labelledby': loadersLabelId },
                h('div', { className: 'mcmd-sectionHead' },
                  h('div', { className: 'mcmd-sectionCopy' },
                    h('h3', { className: 'mcmd-h3', id: loadersLabelId },
                      h('span', { className: 'mcmd-step', 'aria-hidden': true }, '02'), t('loaders.title')),
                    h('p', { className: 'mcmd-hint' }, t('loaders.hint')),
                  ),
                  h('div', { className: 'mcmd-sectionMeta' },
                    h('span', { className: 'mcmd-count', 'aria-live': 'polite' }, t('loaders.selected', { count: loaderCount })),
                    loaderCount > 0
                      ? h('button', {
                        type: 'button',
                        className: 'mcmd-textBtn',
                        'aria-label': t('loaders.clearAria'),
                        onClick: clearLoaders,
                      }, t('loaders.clear'))
                      : null,
                  ),
                ),
                h('div', { className: 'mcmd-loaderGrid', role: 'group', 'aria-labelledby': loadersLabelId },
                  LOADERS.map((loader, index) => {
                    const selected = draftSelection.loaders.includes(loader.id)
                    return h('button', {
                      key: loader.id,
                      ref: index === 0 ? firstLoaderRef : undefined,
                      type: 'button',
                      className: 'mcmd-loader',
                      'aria-pressed': selected,
                      onClick: () => toggleLoader(loader.id),
                    },
                      h(LoaderArt, { id: loader.id }),
                      h('span', { className: 'mcmd-loaderCopy' },
                        h('span', { className: 'mcmd-loaderName' }, loader.name),
                        h('span', { className: 'mcmd-loaderDesc' }, t(loader.descKey)),
                      ),
                      h('span', { className: 'mcmd-check', 'aria-hidden': true }, selected ? h(CheckIcon, { size: 12 }) : null),
                    )
                  }),
                ),
              ),
              h('aside', { className: 'mcmd-summary', 'aria-live': 'polite' },
                h('div', { className: 'mcmd-summaryLabel' }, t('summary.title')),
                h('div', { className: 'mcmd-summaryLine' },
                  complete
                    ? t('summary.equation', { versions: versionCount, loaders: loaderCount, total })
                    : t('summary.incomplete')),
                complete
                  ? h('div', { className: 'mcmd-summarySelected' }, t('summary.selected', { versions: versionLabels, loaders: loaderLabels }))
                  : null,
                h('p', { className: 'mcmd-summaryNote' }, t('summary.note')),
              ),
            ),
            h('footer', { className: 'mcmd-footer' },
              h('p', { className: 'mcmd-footnote' }, t('footer.applyHint')),
              h('div', { className: 'mcmd-actions' },
                h('button', { type: 'button', className: 'mcmd-btn', onClick: onClose }, t('footer.close')),
                h('button', {
                  type: 'button',
                  className: 'mcmd-btn mcmd-btnPrimary',
                  disabled: !complete,
                  title: complete ? undefined : t('summary.incomplete'),
                  onClick: confirmApply,
                }, t('footer.apply'), h(ArrowIcon, { size: 14 })),
              ),
            ),
          ),
        ),
      )
    }

    function BuilderChip(props) {
      const { t, useDocumentPortal, useInput, startMinecraftSession } = props
      const Portal = useDocumentPortal()
      const draft = useInput(snapshot => snapshot.draft)
      const [open, setOpen] = useState(false)
      const [selection, setSelection] = useState(initialSelection)
      const triggerRef = useRef(null)

      function closeDialog() {
        setOpen(false)
      }

      function changeSelection(next) {
        setSelection(persistSelection(next))
      }

      function applySelection(next) {
        if ((next.versions.length === 0 && next.customVersions.length === 0) || next.loaders.length === 0) return
        persistSelection(next)
        setSelection(next)
        setOpen(false)
        startMinecraftSession(mergeTargetBlock(draft, buildTargetPrompt(next)))
      }

      return h(React.Fragment, null,
        h('style', null, CSS_TEXT),
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: 'mcmd-trigger',
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'aria-label': t('triggerAria'),
          title: t('triggerAria'),
          onClick: () => setOpen(true),
        },
          h('span', { className: 'mcmd-triggerIcon', 'aria-hidden': true }, h(CubeIcon, { size: 18 })),
          h('span', { className: 'mcmd-triggerLabel' }, t('trigger')),
          h('span', { className: 'mcmd-triggerChevron', 'aria-hidden': true }, h(ChevronIcon, { size: 12 })),
        ),
        open
          ? h(PickerDialog, {
            Portal,
            t,
            initialSelection: selection,
            onChange: changeSelection,
            onClose: closeDialog,
            onApply: applySelection,
            returnFocusRef: triggerRef,
          })
          : null,
      )
    }

    function apply(ctx) {
      const startMinecraftSession = prompt => ctx.uiWorkspace.startSession(undefined, {
        agentPreset: PRESET_ID,
        prompt,
        whenDraftExists: 'replace',
      })
      const BuilderChipWithContext = props => h(BuilderChip, { ...props, startMinecraftSession })
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'minecraft-modding: locale')
      // The composer tool row is present on both the new-session screen and
      // an opened conversation, so the picker stays reachable before and
      // after a session starts. The dialog itself portals to the document.
      ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
        name: 'conversation.input.left',
        id: 'minecraft-modding-builder',
        order: 20,
        locale: NS,
      }, BuilderChipWithContext))
    }

    const CSS_TEXT = `
.mcmd-trigger {
  display: inline-flex; align-items: center; gap: 5px; flex: none;
  min-height: 28px; padding: 0 8px; border: 0; border-radius: var(--dsw-radius-sm);
  background: transparent; color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; line-height: 20px; font-weight: 500;
  white-space: nowrap; cursor: pointer;
}
.mcmd-trigger:hover { background: var(--dsw-alias-interactive-bg-hover); }
.mcmd-trigger[aria-expanded="true"] { background: var(--dsw-alias-interactive-bg-active); }
.mcmd-trigger:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 1px; }
.mcmd-triggerIcon, .mcmd-triggerChevron { display: inline-flex; flex: none; }
.mcmd-triggerIcon { width: 16px; height: 16px; align-items: center; justify-content: center; }
.mcmd-triggerChevron { color: var(--dsw-alias-label-caption); }
@media (max-width: 640px) { .mcmd-triggerLabel { display: none; } }

.mcmd-overlay {
  box-sizing: border-box; position: fixed; inset: 0; z-index: 1000;
  display: flex; align-items: center; justify-content: center;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
  pointer-events: auto;
}
.mcmd-overlay, .mcmd-overlay *, .mcmd-overlay *::before, .mcmd-overlay *::after { box-sizing: border-box; }
.mcmd-backdrop {
  position: absolute; inset: 0; background: var(--dsw-alias-bg-mask-1);
  backdrop-filter: var(--dsw-mask-blur, blur(6px));
  animation: mcmd-overlay-in 160ms ease-out;
}
.mcmd-dialog {
  position: relative; z-index: 1; width: min(780px, 100%); max-height: 100%;
  display: flex; flex-direction: column; overflow: hidden; outline: none;
  border-radius: var(--dsw-radius-panel); background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-prominent);
  font-family: inherit; font-size: 14px; line-height: 22px;
  animation: mcmd-dialog-in 180ms ease-out;
}
.mcmd-dialog button { font-family: inherit; }
.mcmd-dialog button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }
.mcmd-header { flex: none; padding: 24px 28px 18px; }
.mcmd-titleRow { display: flex; align-items: flex-start; gap: 14px; }
.mcmd-mark {
  flex: none; display: flex; align-items: center; justify-content: center;
  width: 44px; height: 44px; border-radius: 14px;
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, transparent);
  color: var(--dsw-alias-state-business-primary);
}
.mcmd-headingCopy { flex: 1; min-width: 0; }
.mcmd-eyebrow {
  margin: 0 0 3px; color: var(--dsw-alias-label-secondary);
  font-size: 11px; line-height: 16px; font-weight: 600; letter-spacing: .08em;
}
.mcmd-title { margin: 0; font-size: 22px; line-height: 28px; font-weight: 600; letter-spacing: -.01em; }
.mcmd-close {
  flex: none; display: inline-flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; padding: 0; border: 0; border-radius: var(--dsw-radius-md);
  background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer;
}
.mcmd-close:hover { background: var(--dsw-alias-interactive-bg-hover); }
.mcmd-subtitle { margin: 10px 0 0; max-width: 68ch; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 22px; }
.mcmd-scroll {
  flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  display: flex; flex-direction: column; gap: 22px; padding: 0 28px 20px;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}
.mcmd-section { display: flex; flex-direction: column; gap: 12px; }
.mcmd-sectionHead { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
.mcmd-sectionCopy { min-width: 0; }
.mcmd-h3 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 15px; line-height: 22px; font-weight: 600; }
.mcmd-step { color: var(--dsw-alias-state-business-primary); font-size: 11px; line-height: 16px; font-weight: 700; letter-spacing: .06em; }
.mcmd-hint { margin: 4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.mcmd-sectionMeta { display: flex; align-items: center; gap: 8px; flex: none; padding-bottom: 1px; }
.mcmd-count { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.mcmd-textBtn {
  border: 0; padding: 2px 4px; border-radius: var(--dsw-radius-xs); background: transparent;
  color: var(--dsw-alias-link); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer;
}
.mcmd-textBtn:hover { text-decoration: underline; }
.mcmd-versionGrid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.mcmd-version {
  display: flex; align-items: center; gap: 8px; min-width: 0; padding: 9px 10px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; line-height: 18px; font-weight: 500; text-align: left;
  cursor: pointer; transition: background 120ms ease, border-color 120ms ease;
}
.mcmd-version:hover { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-l3); }
.mcmd-version[aria-pressed="true"] {
  border-color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px var(--dsw-alias-state-business-primary);
}
.mcmd-check {
  flex: none; display: inline-flex; align-items: center; justify-content: center;
  width: 16px; height: 16px; border: 1.5px solid var(--dsw-alias-border-l3); border-radius: 4px;
  color: var(--dsw-alias-label-primary-foreground);
}
.mcmd-version[aria-pressed="true"] .mcmd-check,
.mcmd-loader[aria-pressed="true"] .mcmd-check {
  border-color: var(--dsw-alias-state-business-primary); background: var(--dsw-alias-state-business-primary);
}
.mcmd-custom {
  display: flex; flex-direction: column; gap: 8px; padding: 11px 12px 10px;
  border: 1px dashed var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent);
}
.mcmd-customHead { display: flex; flex-wrap: wrap; align-items: baseline; gap: 3px 8px; }
.mcmd-customTitle { flex: none; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; font-weight: 600; }
.mcmd-customHint { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.mcmd-customChips { display: flex; flex-wrap: wrap; gap: 6px; }
.mcmd-customChip {
  display: inline-flex; align-items: center; gap: 5px; max-width: 100%; min-height: 28px;
  padding: 0 7px 0 11px; border: 1px solid var(--dsw-alias-state-business-primary); border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px;
  font-weight: 500; cursor: pointer;
}
.mcmd-customChip:hover { background: var(--dsw-alias-interactive-bg-hover); }
.mcmd-customChipX { display: inline-flex; color: var(--dsw-alias-label-tertiary); }
.mcmd-customForm { display: flex; align-items: center; gap: 8px; }
.mcmd-customInput {
  flex: 1; min-width: 0; height: 34px; padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); outline: none;
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; line-height: 20px;
}
.mcmd-customInput::placeholder { color: var(--dsw-alias-label-quaternary); opacity: 1; }
.mcmd-customInput:focus-visible {
  border-color: var(--dsw-alias-state-business-primary);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-state-business-primary);
}
.mcmd-addBtn {
  flex: none; display: inline-flex; align-items: center; justify-content: center;
  height: 34px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px;
  font-weight: 500; cursor: pointer;
}
.mcmd-addBtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.mcmd-addBtn:disabled { opacity: .4; cursor: not-allowed; }
.mcmd-customFeedback { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.mcmd-customFeedback:empty { display: none; }
.mcmd-customFeedback[data-tone="error"] { color: var(--dsw-alias-state-error-primary); }
.mcmd-loaderGrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.mcmd-loader {
  display: flex; align-items: center; gap: 12px; min-width: 0; padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font: inherit; text-align: left; cursor: pointer; transition: background 120ms ease, border-color 120ms ease;
}
.mcmd-loader:hover { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-l3); }
.mcmd-loader[aria-pressed="true"] {
  border-color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px var(--dsw-alias-state-business-primary);
}
.mcmd-loader > .mcmd-check { margin-left: auto; }
.mcmd-loaderArt {
  flex: none; display: inline-flex; align-items: center; justify-content: center;
  width: 36px; height: 36px; border-radius: 10px;
}
.mcmd-art-fabric { background: #d7bd86; color: #382a17; }
.mcmd-art-neoforge { background: #f08a3c; color: #fff7ec; }
.mcmd-art-forge { background: #c25b49; color: #fff7f2; }
.mcmd-art-quilt { background: #a576d0; color: #fff8ff; }
.mcmd-loaderCopy { display: flex; flex-direction: column; min-width: 0; gap: 1px; }
.mcmd-loaderName { font-size: 14px; line-height: 20px; font-weight: 600; }
.mcmd-loaderDesc { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.mcmd-summary {
  display: flex; flex-direction: column; gap: 3px; padding: 14px 16px;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, var(--dsw-alias-bg-layer-1));
}
.mcmd-summaryLabel { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; font-weight: 600; letter-spacing: .08em; }
.mcmd-summaryLine { font-size: 15px; line-height: 22px; font-weight: 600; font-variant-numeric: tabular-nums; }
.mcmd-summarySelected { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
.mcmd-summaryNote { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.mcmd-footer {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 14px 28px 18px; border-top: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-2);
}
.mcmd-footnote { margin: 0; max-width: 46ch; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.mcmd-actions { display: flex; align-items: center; gap: 8px; flex: none; }
.mcmd-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 36px; padding: 0 14px; border: 0; border-radius: var(--dsw-radius-md);
  background: transparent; color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 14px; line-height: 22px; white-space: nowrap; cursor: pointer;
}
.mcmd-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.mcmd-btn:disabled { opacity: .4; cursor: not-allowed; }
.mcmd-btnPrimary { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mcmd-btnPrimary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
@keyframes mcmd-overlay-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes mcmd-dialog-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { .mcmd-backdrop, .mcmd-dialog { animation: none; } }
@media (max-width: 720px) {
  .mcmd-versionGrid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .mcmd-loaderGrid { grid-template-columns: 1fr; }
  .mcmd-footer { flex-direction: column; align-items: stretch; gap: 10px; }
  .mcmd-footnote { max-width: none; }
  .mcmd-actions { justify-content: flex-end; }
}
@media (max-width: 520px) {
  .mcmd-overlay { padding: 10px; }
  .mcmd-dialog { border-radius: var(--dsw-radius-lg); }
  .mcmd-header { padding: 18px 18px 12px; }
  .mcmd-scroll { padding: 0 18px 16px; gap: 18px; }
  .mcmd-footer { padding: 12px 18px 14px; }
  .mcmd-versionGrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mcmd-eyebrow { display: none; }
  .mcmd-title { font-size: 20px; line-height: 26px; }
  .mcmd-actions { display: grid; grid-template-columns: 1fr 1.5fr; }
  .mcmd-btn { padding: 0 10px; }
}
`

    return {
      inject: ['slots', 'uiWorkspace', 'locale'],
      apply,
      // Pure helpers are exposed for the offline contract tests only.
      __test: {
        VERSION_IDS,
        LOADER_IDS,
        DEFAULT_SELECTION,
        MAX_CUSTOM_VERSIONS,
        cleanCustomVersion,
        isValidCustomVersion,
        normalizeSelection,
        savedSelection,
        persistSelection,
        buildTargetPrompt,
        mergeTargetBlock,
        toggleIn,
      },
    }
  },
})
