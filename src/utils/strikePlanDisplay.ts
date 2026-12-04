import type {
  CommComparison,
  ReconComparison,
  StruckSatellite,
  StrikePlan,
} from '@/types/report/report'
import { parseTierLabelFromSchemeCode } from '@/utils/reportSchemeDisplay'

/** 打击方案对比展示块 */
export interface StrikePlanCompareBlock {
  /** 块标题 */
  title: string
  /** 前后对照行 */
  rows: Array<{ label: string; before: string; after: string; delta: string }>
  /** 接口结论文本（可选，展示在表上方） */
  summary?: string
}

/** 方案概要键值（顶部展示区） */
export interface StrikePlanMetaField {
  /** 字段标签 */
  label: string
  /** 展示值 */
  value: string
}

const fmtInt = (v: number | undefined | null): string =>
  v != null && Number.isFinite(v) ? String(Math.round(v)) : '—'

const fmtNum = (v: number | undefined | null, digits = 3): string =>
  v != null && Number.isFinite(v) ? v.toFixed(digits) : '—'

const fmtPercent = (v: number | undefined | null): string =>
  v != null && Number.isFinite(v) ? `${v.toFixed(2)}%` : '—'

const fmtSignedInt = (delta: number | undefined | null): string => {
  if (delta == null || !Number.isFinite(delta)) return '—'
  if (delta === 0) return '0'
  return delta > 0 ? `+${fmtInt(delta)}` : fmtInt(delta)
}

const fmtSignedPercent = (delta: number | undefined | null): string => {
  if (delta == null || !Number.isFinite(delta)) return '—'
  if (delta === 0) return '0.00 pp'
  const sign = delta > 0 ? '+' : ''
  return `${sign}${delta.toFixed(2)} pp`
}

const fmtSignedNum = (delta: number | undefined | null, digits = 2): string => {
  if (delta == null || !Number.isFinite(delta)) return '—'
  if (delta === 0) return '0'
  const sign = delta > 0 ? '+' : ''
  return `${sign}${delta.toFixed(digits)}`
}

const fmtDelayMinutes = (minutes: number | undefined | null): string => {
  if (minutes == null || !Number.isFinite(minutes)) return '—'
  if (minutes === 0) return '无推迟'
  return `推迟 ${fmtInt(minutes)} 分钟`
}

/**
 * 由 `ReportGenerateResp.strikePlans` 构建 code → 打击方案映射。
 *
 * @param strikePlans 接口打击方案列表
 */
export const buildStrikePlanMapByCode = (strikePlans: StrikePlan[] | undefined): Map<string, StrikePlan> => {
  const map = new Map<string, StrikePlan>()
  for (const plan of strikePlans ?? []) {
    const code = plan.code?.trim()
    if (!code) continue
    map.set(code, plan)
  }
  return map
}

/**
 * 在已选 scheme code 中筛选存在打击方案的 code（严格 code 相等）。
 *
 * @param schemeCodes 勾选方案 code
 * @param strikeMap 打击方案映射
 */
export const filterSchemeCodesWithStrikePlan = (
  schemeCodes: string[],
  strikeMap: Map<string, StrikePlan>,
): string[] => schemeCodes.filter((code) => strikeMap.has(code.trim()))

/**
 * 构建方案顶部概要字段。
 *
 * @param plan 打击方案
 */
export const buildStrikePlanMetaFields = (plan: StrikePlan): StrikePlanMetaField[] => {
  const tierCode = parseTierLabelFromSchemeCode(plan.code)
  const items: Array<{ label: string; value?: string }> = [
    { label: '方案编码', value: plan.code?.trim() },
    { label: '方案名称', value: plan.name?.trim() },
    { label: '阶段编码', value: plan.stageCode?.trim() },
    { label: '阶段名称', value: plan.stageName?.trim() },
    { label: '作战对象', value: plan.country?.trim() },
    { label: '规模方案', value: tierCode },
    {
      label: '打击目标',
      value: plan.targetSize != null && Number.isFinite(plan.targetSize) ? String(plan.targetSize) : undefined,
    },
    { label: '作战效果', value: plan.effectSummary?.trim() },
  ]
  return items
    .filter((item): item is StrikePlanMetaField => Boolean(item.value?.trim()))
    .map((item) => ({ label: item.label, value: item.value.trim() }))
}

/**
 * 由侦察比对构建展示块。
 *
 * @param recon 侦察打击前后比对
 */
const buildReconCompareBlock = (recon: ReconComparison | undefined): StrikePlanCompareBlock | null => {
  if (!recon) return null
  const rows: StrikePlanCompareBlock['rows'] = []
  const summaries: string[] = []

  const count = recon.satelliteCount
  if (count) {
    rows.push({
      label: '卫星总数',
      before: fmtInt(count.beforeTotal),
      after: fmtInt(count.afterTotal),
      delta: fmtSignedInt(count.deltaTotal),
    })
  }
  const transit = recon.transitWindows
  if (transit) {
    rows.push(
      {
        label: '过境窗口数',
        before: fmtInt(transit.beforeWindows),
        after: fmtInt(transit.afterWindows),
        delta: fmtSignedInt(transit.deltaWindows),
      },
      {
        label: '最早过境时间',
        before: transit.beforeFirstTransit?.trim() || '—',
        after: transit.afterFirstTransit?.trim() || '—',
        delta: fmtDelayMinutes(transit.delayMinutes),
      },
    )
  }
  const downlink = recon.firstDownlink
  if (downlink) {
    const text = downlink.text?.trim()
    if (text) summaries.push(text)
    rows.push(
      {
        label: '最早回传时间',
        before: downlink.beforeTime?.trim() || '—',
        after: downlink.afterTime?.trim() || '—',
        delta: fmtDelayMinutes(downlink.delayMinutes),
      },
      {
        label: '回传卫星',
        before: downlink.beforeSatellite?.trim() || '—',
        after: downlink.afterSatellite?.trim() || '—',
        delta: '—',
      },
      {
        label: '数传站',
        before: downlink.beforeStation?.trim() || '—',
        after: downlink.afterStation?.trim() || '—',
        delta: '—',
      },
    )
  }
  const delay = recon.transmissionDelay
  if (delay) {
    const text = delay.text?.trim()
    if (text) summaries.push(text)
    rows.push(
      {
        label: '最短数传时延（分钟）',
        before: fmtNum(delay.beforeMinutes, 2),
        after: fmtNum(delay.afterMinutes, 2),
        delta: fmtSignedNum(delay.deltaMinutes, 2),
      },
      {
        label: '时延所属卫星',
        before: delay.beforeSatellite?.trim() || '—',
        after: delay.afterSatellite?.trim() || '—',
        delta: '—',
      },
    )
  }
  if (!rows.length) return null
  return {
    title: '侦察卫星打击前后对比',
    rows,
    summary: summaries.length ? summaries.join(' ') : undefined,
  }
}

/**
 * 由通信比对构建展示块。
 *
 * @param comm 通信打击前后比对
 */
const buildCommCompareBlock = (comm: CommComparison | undefined): StrikePlanCompareBlock | null => {
  if (!comm) return null
  const rows: StrikePlanCompareBlock['rows'] = []
  const summaries: string[] = []

  const count = comm.satelliteCount
  if (count) {
    rows.push({
      label: '卫星总数',
      before: fmtInt(count.beforeTotal),
      after: fmtInt(count.afterTotal),
      delta: fmtSignedInt(count.deltaTotal),
    })
  }
  const coverage = comm.coverage
  if (coverage) {
    rows.push({
      label: '区域覆盖占比',
      before: fmtPercent(coverage.beforeCoverage),
      after: fmtPercent(coverage.afterCoverage),
      delta: fmtSignedPercent(coverage.deltaCoverage),
    })
  }
  const firstTransit = comm.firstTransit
  if (firstTransit) {
    const text = firstTransit.text?.trim()
    if (text) summaries.push(text)
    rows.push({
      label: '最早过境时间',
      before: firstTransit.beforeFirstTransit?.trim() || '—',
      after: firstTransit.afterFirstTransit?.trim() || '—',
      delta: fmtDelayMinutes(firstTransit.delayMinutes),
    })
  }
  const duration = comm.serviceDuration
  if (duration) {
    const text = duration.text?.trim()
    if (text) summaries.push(text)
    rows.push({
      label: '战场过境服务时长（分钟）',
      before: fmtNum(duration.beforeMinutes, 2),
      after: fmtNum(duration.afterMinutes, 2),
      delta: fmtSignedNum(duration.deltaMinutes, 2),
    })
  }
  if (!rows.length) return null
  return {
    title: '通信卫星打击前后对比',
    rows,
    summary: summaries.length ? summaries.join(' ') : undefined,
  }
}

/**
 * 将方案上的 recon / comm 比对拆成 UI 块。
 *
 * @param plan 打击方案
 */
export const buildStrikePlanCompareBlocks = (plan: StrikePlan): StrikePlanCompareBlock[] => {
  const blocks: StrikePlanCompareBlock[] = []
  const recon = buildReconCompareBlock(plan.reconComparison)
  if (recon) blocks.push(recon)
  const comm = buildCommCompareBlock(plan.commComparison)
  if (comm) blocks.push(comm)
  return blocks
}

/**
 * 由被打击数与打击前总数估算达成度（无数据时不返回）。
 *
 * @param plan 打击方案
 */
export const deriveStrikePlanAttainment = (plan: StrikePlan): number | undefined => {
  const before = plan.reconComparison?.satelliteCount?.beforeTotal
  if (before == null || before <= 0) return undefined
  if (plan.targetSize == null || !Number.isFinite(plan.targetSize)) return undefined
  const ratio = plan.targetSize / before
  return Number.isFinite(ratio) ? ratio : undefined
}

/**
 * 被打击卫星表行（展示用）。
 *
 * @param sat 接口卫星项
 */
export const formatStruckSatelliteRow = (sat: StruckSatellite) => ({
  noradId: sat.noradId?.trim() || '—',
  name: sat.name?.trim() || sat.noradId?.trim() || '—',
  system: sat.system?.trim() || '—',
  series: sat.series?.trim() || '—',
  orbitType: sat.orbitType?.trim() || '—',
  country: sat.country?.trim() || '—',
  threatText: fmtNum(sat.threat, 3),
})