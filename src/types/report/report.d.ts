/** 作战方案报告 OpenAPI 类型（与 `.cursor-api-docs.json` / `openapi-snapshot.json` 对齐） */

/** 作战方案生成结果（打击方案列表） */
export interface ReportGenerateResp {
  /** 任务 id */
  taskId?: string
  /** 任务名称 */
  taskName?: string
  /** 打击方案列表 */
  strikePlans?: StrikePlan[]
  /** 报告生成时间 */
  generatedAt?: string
  /** 告警 */
  warnings?: ReportWarning[]
}

/** 告警 */
export interface ReportWarning {
  /** 告警编码 */
  code?: string
  /** 告警级别：INFO / WARN / ERROR */
  level?: string
  /** 告警内容 */
  text?: string
}

/** 被打击卫星 */
export interface StruckSatellite {
  /** NORAD 编号 */
  noradId?: string
  /** 卫星名称 */
  name?: string
  /** 体系：侦察/通信/中继 */
  system?: string
  /** 系列 */
  series?: string
  /** 轨道类型 */
  orbitType?: string
  /** 所属国家 */
  country?: string
  /** 威胁度 */
  threat?: number
}

/** 简化的卫星数量变化 */
export interface SatelliteCountSimple {
  /** 打击前目标总数 */
  beforeTotal?: number
  /** 打击后剩余总数 */
  afterTotal?: number
  /** 变化数量 */
  deltaTotal?: number
}

/** 简化的过境窗口变化 */
export interface TransitWindowSimple {
  /** 打击前过境窗口总数 */
  beforeWindows?: number
  /** 打击后剩余过境窗口总数 */
  afterWindows?: number
  /** 窗口变化数 */
  deltaWindows?: number
  /** 打击前最早过境时间 */
  beforeFirstTransit?: string
  /** 打击后最早过境时间 */
  afterFirstTransit?: string
  /** 推迟分钟数 */
  delayMinutes?: number
}

/** 侦察最早回传时间变化 */
export interface FirstDownlinkChange {
  /** 打击前最早回传时间 */
  beforeTime?: string
  /** 打击前最早回传所属卫星 */
  beforeSatellite?: string
  /** 打击前回传对应的数传站 */
  beforeStation?: string
  /** 打击后最早回传时间 */
  afterTime?: string
  /** 打击后最早回传所属卫星 */
  afterSatellite?: string
  /** 打击后回传对应的数传站 */
  afterStation?: string
  /** 回传推迟分钟数 */
  delayMinutes?: number
  /** 结论文本 */
  text?: string
}

/** 侦察数传时延变化 */
export interface TransmissionDelayChange {
  /** 打击前最短数传时延（分钟） */
  beforeMinutes?: number
  /** 打击前最短时延所属卫星 */
  beforeSatellite?: string
  /** 打击后最短数传时延（分钟） */
  afterMinutes?: number
  /** 打击后最短时延所属卫星 */
  afterSatellite?: string
  /** 时延变化（分钟） */
  deltaMinutes?: number
  /** 结论文本 */
  text?: string
}

/** 覆盖率变化 */
export interface CoverageChange {
  /** 打击前覆盖率（百分比） */
  beforeCoverage?: number
  /** 打击后覆盖率（百分比） */
  afterCoverage?: number
  /** 覆盖率变化（百分点） */
  deltaCoverage?: number
}

/** 通信最早过境时间变化 */
export interface FirstTransitSimple {
  /** 打击前最早过境时间 */
  beforeFirstTransit?: string
  /** 打击后最早过境时间 */
  afterFirstTransit?: string
  /** 推迟分钟数 */
  delayMinutes?: number
  /** 结论文本 */
  text?: string
}

/** 通信服务时长变化 */
export interface ServiceDurationChange {
  /** 打击前过境持续时间总和（分钟） */
  beforeMinutes?: number
  /** 打击后剩余持续时间总和（分钟） */
  afterMinutes?: number
  /** 时长变化（分钟） */
  deltaMinutes?: number
  /** 结论文本 */
  text?: string
}

/** 侦察卫星打击前后比对 */
export interface ReconComparison {
  /** 卫星数量 */
  satelliteCount?: SatelliteCountSimple
  /** 过境窗口 */
  transitWindows?: TransitWindowSimple
  /** 最早回传 */
  firstDownlink?: FirstDownlinkChange
  /** 数传时延 */
  transmissionDelay?: TransmissionDelayChange
}

/** 通信卫星打击前后比对 */
export interface CommComparison {
  /** 卫星数量 */
  satelliteCount?: SatelliteCountSimple
  /** 区域覆盖 */
  coverage?: CoverageChange
  /** 最早过境 */
  firstTransit?: FirstTransitSimple
  /** 服务时长 */
  serviceDuration?: ServiceDurationChange
}

/** @deprecated 使用 `ReconComparison` */
export type ReportReconComparison = ReconComparison

/** @deprecated 使用 `CommComparison` */
export type ReportCommComparison = CommComparison

/** 打击方案 */
export interface StrikePlan {
  /** 方案编码，格式 阶段-规模方案 */
  code?: string
  /** 方案名称 */
  name?: string
  /** 阶段编码 */
  stageCode?: string
  /** 阶段名称 */
  stageName?: string
  /** 对手方国家 */
  country?: string
  /** 本方案被打击目标总数 */
  targetSize?: number
  /** 作战效果简述 */
  effectSummary?: string
  /** 被打击卫星清单 */
  satellites?: StruckSatellite[]
  /** 侦察打击前后比对 */
  reconComparison?: ReconComparison
  /** 通信打击前后比对 */
  commComparison?: CommComparison
}