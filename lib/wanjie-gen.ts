/**
 * 万界托管的生成适配
 *
 * - 新管线（Stage 3）：gpt-image /v1/images/generations，同步返回 b64_json，
 *   默认 jpeg + compression 85（约 250KB，可直接存 KV）。
 * - 旧管线（回滚保留）：即梦文生图（异步任务）+ Seedance 图生视频。
 *
 * 即梦接口文档未写明图片 URL 字段名，这里对常见字段逐个探测；
 * 鉴权文档示例为裸 token，而其余接口为 Bearer —— 先发 Bearer，
 * 遇 401/鉴权类错误自动重试一次裸 token。
 */

const IMAGE_REQ_KEY = 'jimeng_t2i_v40';
const VIDEO_MODEL = 'doubao-seedance-2-0-mini-260615';

export const DEFAULT_IMAGE_MODEL = 'gpt-image-2.6-sunburst-pool';

/** 生图模型名（环境变量可切换，方便灰度/回滚） */
export function imageModel(): string {
  return process.env.IMAGE_MODEL || DEFAULT_IMAGE_MODEL;
}

function baseURL(): string {
  return process.env.WANJIE_BASE_URL || 'https://maas-openapi.wanjiedata.com/api';
}

function apiKey(): string {
  return process.env.WANJIE_API_KEY || '';
}

export function isGenerationConfigured(): boolean {
  return Boolean(apiKey());
}

/** 即梦接口路径 */
function jimengUrl(action: string): string {
  return `${baseURL()}/jimeng/v1?Action=${action}&Version=2022-08-31`;
}

async function postWithAuthFallback(url: string, body: unknown): Promise<Response> {
  const key = apiKey();
  const send = (auth: string) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: auth },
      body: JSON.stringify(body),
    });

  let response = await send(`Bearer ${key}`);
  if (response.status === 401 || response.status === 403) {
    response = await send(key);
  }
  return response;
}

// ── 文生图（gpt-image，新管线 Stage 3）────────────────────────────────

export interface GeneratedImage {
  /** JPEG data URI（默认 jpeg + compression 85） */
  dataUri: string;
  model: string;
  /** 网关返回的真实 usage（成本核算用） */
  usage?: Record<string, unknown>;
}

export interface GenerateImageOptions {
  size?: string;
  quality?: string;
  timeoutMs?: number;
}

/**
 * 同步调用 gpt-image 生图（llm prompt 已由 buildFinalImagePrompt 填好）。
 * 实测：1024x1536 + high + jpeg/85 ≈ 15–19s，返回仅 b64_json（无 URL）。
 * @throws 未配置 / 网关拒绝 / 返回缺少图片数据
 */
export async function generatePortraitImage(
  prompt: string,
  options: GenerateImageOptions = {}
): Promise<GeneratedImage> {
  if (!isGenerationConfigured()) throw new Error('WANJIE_API_KEY 未配置');

  const model = imageModel();
  const body = {
    model,
    prompt,
    n: 1,
    size: options.size || '1024x1536', // 竖版，结果页拱形框 object-cover 裁切
    quality: options.quality || 'high',
    output_format: 'jpeg',
    output_compression: 85,
  };

  const response = await fetch(`${baseURL()}/v1/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey()}`,
    },
    // 跨境线路偶发挂起：路由 maxDuration 300s，这里给单次请求 180s 上限
    signal: AbortSignal.timeout(options.timeoutMs ?? 180_000),
    body: JSON.stringify(body),
  });

  const textBody = await response.text();
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(textBody) as Record<string, unknown>;
  } catch {
    throw new Error(`生图返回无法解析（${response.status}）: ${textBody.slice(0, 200)}`);
  }

  if (!response.ok) {
    const err = data.error as Record<string, unknown> | undefined;
    const message = String(err?.message ?? data.message ?? textBody.slice(0, 200));
    throw new Error(`生图失败 ${response.status}: ${message}`);
  }

  const items = Array.isArray(data.data) ? (data.data as Record<string, unknown>[]) : [];
  const b64 = typeof items[0]?.b64_json === 'string' ? (items[0].b64_json as string) : '';
  if (!b64) throw new Error('生图返回缺少 b64_json');

  return {
    dataUri: `data:image/jpeg;base64,${b64}`,
    model,
    usage: (data.usage as Record<string, unknown>) ?? undefined,
  };
}

// ── 文生图（即梦，旧管线，回滚保留）──────────────────────────────────

/**
 * 提交即梦文生图任务，返回 task_id。
 * 实测该网关仅稳定支持 1024×1024（其它尺寸能提交但生成报 "height or width invalid"），
 * 结果页拱形框用 object-cover 裁切即可。
 * @throws 未配置或提交失败
 */
export async function submitImageTask(prompt: string, size = 1024): Promise<string> {
  if (!isGenerationConfigured()) throw new Error('WANJIE_API_KEY 未配置');

  const body = {
    req_key: IMAGE_REQ_KEY,
    prompt,
    width: size,
    height: size,
  };

  // 网关并发限流（429/50430）很常见：带退避重试 3 次
  let response = await postWithAuthFallback(jimengUrl('CVSync2AsyncSubmitTask'), body);
  for (let attempt = 0; attempt < 2; attempt++) {
    if (response.status !== 429 && response.status !== 200) break;
    const text = await response.clone().text();
    if (!text.includes('50430')) break;
    await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
    response = await postWithAuthFallback(jimengUrl('CVSync2AsyncSubmitTask'), body);
  }
  if (response.status === 429) {
    throw new Error('即梦繁忙，请稍后重试（并发限流）');
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`即梦提交失败 ${response.status}: ${text.slice(0, 200)}`);
  }
  const data = await response.json();
  const taskId: unknown = data?.data?.task_id ?? data?.task_id;
  if (typeof taskId !== 'string' || !taskId) {
    throw new Error(`即梦提交返回缺少 task_id: ${JSON.stringify(data).slice(0, 200)}`);
  }
  return taskId;
}

/** 从任意嵌套结构里找第一个 https / data:image 地址 */
function findFirstUrl(node: unknown, depth = 0): string | null {
  if (depth > 6 || node == null) return null;
  if (typeof node === 'string') {
    return node.startsWith('https://') || node.startsWith('data:image') ? node : null;
  }
  if (typeof node === 'object') {
    for (const value of Object.values(node as Record<string, unknown>)) {
      const found = findFirstUrl(value, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

/** 解析即梦 GetResult 响应中的图片 URL（字段名容错；无 URL 时回退 base64 data URI） */
function extractImageUrl(data: Record<string, unknown>): string | null {
  const d = (data.data ?? {}) as Record<string, unknown>;
  const candidates: unknown[] = [d.image_urls, d.image_url, d.urls, d.resp_data];
  for (const c of candidates) {
    const url = findFirstUrl(c);
    if (url) return url;
  }
  const url = findFirstUrl(d);
  if (url) return url;

  // 未开 return_url 时接口只回 base64：转 data URI 兜底（体积较大，仅应急）
  const b64 = d.binary_data_base64;
  if (Array.isArray(b64) && typeof b64[0] === 'string' && b64[0]) {
    return `data:image/png;base64,${b64[0]}`;
  }
  return null;
}

export type ImagePollResult =
  | { status: 'done'; url: string }
  | { status: 'pending' }
  | { status: 'failed'; error?: string };

/**
 * 查询即梦任务；done 时返回图片 URL，失败/进行中分别返回对应状态。
 */
export async function pollImageTask(taskId: string): Promise<ImagePollResult> {
  if (!isGenerationConfigured()) throw new Error('WANJIE_API_KEY 未配置');

  // 显式要求返回 URL（否则默认只回 base64）；req_json 需为 JSON 字符串
  const response = await postWithAuthFallback(jimengUrl('CVSync2AsyncGetResult'), {
    req_key: IMAGE_REQ_KEY,
    task_id: taskId,
    req_json: JSON.stringify({ return_url: true }),
  });
  const textBody = await response.text();
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(textBody) as Record<string, unknown>;
  } catch {
    if (!response.ok) {
      throw new Error(`即梦查询失败 ${response.status}: ${textBody.slice(0, 200)}`);
    }
    throw new Error('即梦查询返回无法解析');
  }

  if (!response.ok) {
    // 上游把“算法服务内部异常”以 HTTP 500 + code 50501 返回：视为任务失败，
    // 而不是可重试的网络错误，避免前端无限轮询。
    const code = Number(data.code ?? 0);
    if (code === 50501 || (response.status >= 500 && code !== 50430)) {
      return { status: 'failed', error: String(data.message ?? '生成失败') };
    }
    if (code === 50430) return { status: 'pending' }; // 并发限流，稍后再查
    throw new Error(`即梦查询失败 ${response.status}: ${textBody.slice(0, 200)}`);
  }

  const d = (data.data ?? {}) as Record<string, unknown>;
  const status = String(d.status ?? '').toLowerCase();

  if (status === 'done' || status === 'success' || status === 'succeed' || status === 'succeeded') {
    const url = extractImageUrl(data);
    if (url) return { status: 'done', url };
    return { status: 'failed', error: 'done 但未找到图片 URL' };
  }
  if (status === 'failed' || status === 'error' || status === 'cancel') {
    return { status: 'failed', error: String(d.error ?? d.message ?? '生成失败') };
  }
  return { status: 'pending' };
}

// ── 图生视频（Seedance）────────────────────────────────────────────

function videoTasksUrl(id?: string): string {
  const base = `${baseURL()}/ark/v3/contents/generations/tasks`;
  return id ? `${base}/${id}` : base;
}

/**
 * 用即梦生成的图片作为首帧，创建 5s 视频任务，返回任务 id。
 */
export async function submitVideoTask(imageUrl: string, prompt: string): Promise<string> {
  if (!isGenerationConfigured()) throw new Error('WANJIE_API_KEY 未配置');

  const response = await fetch(videoTasksUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey()}`,
    },
    body: JSON.stringify({
      model: VIDEO_MODEL,
      content: [
        { type: 'text', text: prompt },
        { type: 'image_url', role: 'first_frame', image_url: { url: imageUrl } },
      ],
      resolution: '720p',
      ratio: 'adaptive',
      duration: 5,
      generate_audio: false,
      watermark: false,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Seedance 提交失败 ${response.status}: ${text.slice(0, 200)}`);
  }
  const data = await response.json();
  const id: unknown = data?.id ?? data?.task_id;
  if (typeof id !== 'string' || !id) {
    throw new Error(`Seedance 提交返回缺少 id: ${JSON.stringify(data).slice(0, 200)}`);
  }
  return id;
}

export type VideoPollResult =
  | { status: 'succeeded'; videoUrl: string }
  | { status: 'queued' | 'running' }
  | { status: 'failed' | 'expired'; error?: string };

/** 查询 Seedance 任务状态 */
export async function pollVideoTask(taskId: string): Promise<VideoPollResult> {
  if (!isGenerationConfigured()) throw new Error('WANJIE_API_KEY 未配置');

  const response = await fetch(videoTasksUrl(taskId), {
    headers: { Authorization: `Bearer ${apiKey()}` },
    cache: 'no-store',
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Seedance 查询失败 ${response.status}: ${text.slice(0, 200)}`);
  }

  const data = (await response.json()) as Record<string, unknown>;
  const status = String(data.status ?? '').toLowerCase();
  const content = (data.content ?? {}) as Record<string, unknown>;
  const videoUrl = typeof content.video_url === 'string' ? content.video_url : undefined;

  switch (status) {
    case 'succeeded':
      if (!videoUrl) return { status: 'failed', error: 'succeeded 但缺少 video_url' };
      return { status: 'succeeded', videoUrl };
    case 'queued':
      return { status: 'queued' };
    case 'running':
      return { status: 'running' };
    case 'expired':
      return { status: 'expired', error: '任务已过期' };
    case 'failed':
    case 'cancelled':
      return { status: 'failed', error: String(data.error ?? '生成失败') };
    default:
      return { status: 'queued' };
  }
}
