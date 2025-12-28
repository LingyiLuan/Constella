// ===========================================
// Seed Database with Demo Users
// ===========================================
// Usage: npx vite-node scripts/seed-users.ts
//
// Requires SUPABASE_SERVICE_KEY in .env.local (or .env)
// The service key bypasses RLS and auth constraints

import { createClient } from '@supabase/supabase-js';

// -------------------------------------------
// Configuration
// -------------------------------------------

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || '';

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY');
  console.log('Add SUPABASE_SERVICE_KEY to your .env.local file');
  console.log('Find it in Supabase Dashboard > Settings > API > service_role key');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
});

// -------------------------------------------
// Types
// -------------------------------------------

type UserClass =
  | 'Backend Architect'
  | 'Frontend Engineer'
  | 'AI Researcher'
  | 'Data Scientist'
  | 'DevOps Engineer'
  | 'Mobile Developer'
  | 'Indie Hacker'
  | 'Product Designer'
  | 'Engineering Manager'
  | 'Student';

type SignalStatus = 'OPEN_PROTOCOL' | 'BETA_MODE' | 'UPLINK';

interface SeedUser {
  auth_id: string | null;  // null for demo users
  auth_provider: string;
  email: string;
  call_sign: string;
  class: UserClass;
  tech_stack: string[];
  signal_status: SignalStatus;
  location_city: string;
  location_country: string;
  location_timezone: string;
  location_lat: number;
  location_lng: number;
  searchable_context: string;
  is_visible: boolean;
}

// -------------------------------------------
// Seed Data
// -------------------------------------------

const TECH_STACKS = {
  backend: ['Node.js', 'Python', 'Go', 'Rust', 'Java', 'PostgreSQL', 'MongoDB', 'Redis', 'GraphQL', 'gRPC'],
  frontend: ['React', 'Vue.js', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Svelte', 'Angular', 'WebGL'],
  ai: ['PyTorch', 'TensorFlow', 'LangChain', 'Hugging Face', 'OpenAI API', 'scikit-learn', 'Pandas', 'NumPy'],
  devops: ['Docker', 'Kubernetes', 'AWS', 'GCP', 'Terraform', 'GitHub Actions', 'Linux', 'Prometheus'],
  mobile: ['React Native', 'Swift', 'Kotlin', 'Flutter', 'iOS', 'Android', 'Firebase'],
  design: ['Figma', 'Framer', 'Storybook', 'CSS', 'Animation', 'Design Systems'],
};

const LOCATIONS = [
  // =============================================
  // Beijing 北京 - Districts (区)
  // =============================================
  { city: '北京海淀区', country: '中国', lat: 39.9590, lng: 116.2980, tz: 'Asia/Shanghai' }, // 海淀 - Tech hub, universities (Zhongguancun)
  { city: '北京朝阳区', country: '中国', lat: 39.9215, lng: 116.4433, tz: 'Asia/Shanghai' }, // 朝阳 - CBD, business district
  { city: '北京东城区', country: '中国', lat: 39.9289, lng: 116.4160, tz: 'Asia/Shanghai' }, // 东城 - Central
  { city: '北京西城区', country: '中国', lat: 39.9123, lng: 116.3660, tz: 'Asia/Shanghai' }, // 西城 - Central
  { city: '北京昌平区', country: '中国', lat: 40.2207, lng: 116.2312, tz: 'Asia/Shanghai' }, // 昌平 - North, tech parks
  { city: '北京大兴区', country: '中国', lat: 39.7267, lng: 116.3380, tz: 'Asia/Shanghai' }, // 大兴 - South, airport area
  { city: '北京丰台区', country: '中国', lat: 39.8585, lng: 116.2870, tz: 'Asia/Shanghai' }, // 丰台 - Southwest
  { city: '北京通州区', country: '中国', lat: 39.9020, lng: 116.6620, tz: 'Asia/Shanghai' }, // 通州 - East, sub-center

  // =============================================
  // Shanghai 上海 - Districts (区)
  // =============================================
  { city: '上海浦东新区', country: '中国', lat: 31.2214, lng: 121.5447, tz: 'Asia/Shanghai' }, // 浦东 - Lujiazui, tech hub
  { city: '上海徐汇区', country: '中国', lat: 31.1884, lng: 121.4365, tz: 'Asia/Shanghai' }, // 徐汇 - Universities, AI hub
  { city: '上海静安区', country: '中国', lat: 31.2286, lng: 121.4480, tz: 'Asia/Shanghai' }, // 静安 - CBD
  { city: '上海杨浦区', country: '中国', lat: 31.2595, lng: 121.5260, tz: 'Asia/Shanghai' }, // 杨浦 - Universities, startups
  { city: '上海闵行区', country: '中国', lat: 31.1129, lng: 121.3820, tz: 'Asia/Shanghai' }, // 闵行 - Tech parks
  { city: '上海虹口区', country: '中国', lat: 31.2647, lng: 121.5050, tz: 'Asia/Shanghai' }, // 虹口 - North Bund
  { city: '上海长宁区', country: '中国', lat: 31.2194, lng: 121.4245, tz: 'Asia/Shanghai' }, // 长宁 - Hongqiao area
  { city: '上海黄浦区', country: '中国', lat: 31.2317, lng: 121.4690, tz: 'Asia/Shanghai' }, // 黄浦 - The Bund, central

  // =============================================
  // Shenzhen 深圳 - Districts (区)
  // =============================================
  { city: '深圳南山区', country: '中国', lat: 22.5333, lng: 113.9300, tz: 'Asia/Shanghai' }, // 南山 - Tech hub (Tencent, DJI)
  { city: '深圳福田区', country: '中国', lat: 22.5219, lng: 114.0550, tz: 'Asia/Shanghai' }, // 福田 - CBD
  { city: '深圳宝安区', country: '中国', lat: 22.5559, lng: 113.8830, tz: 'Asia/Shanghai' }, // 宝安 - Manufacturing, tech
  { city: '深圳龙岗区', country: '中国', lat: 22.7200, lng: 114.2470, tz: 'Asia/Shanghai' }, // 龙岗 - Huawei HQ
  { city: '深圳龙华区', country: '中国', lat: 22.6570, lng: 114.0440, tz: 'Asia/Shanghai' }, // 龙华 - Tech parks
  { city: '深圳罗湖区', country: '中国', lat: 22.5482, lng: 114.1320, tz: 'Asia/Shanghai' }, // 罗湖 - Traditional CBD

  // =============================================
  // Hangzhou 杭州 - Districts (区)
  // =============================================
  { city: '杭州西湖区', country: '中国', lat: 30.2592, lng: 120.1301, tz: 'Asia/Shanghai' }, // 西湖 - Alibaba nearby
  { city: '杭州余杭区', country: '中国', lat: 30.4189, lng: 120.2990, tz: 'Asia/Shanghai' }, // 余杭 - Alibaba HQ, Future Sci-Tech City
  { city: '杭州滨江区', country: '中国', lat: 30.2085, lng: 120.2120, tz: 'Asia/Shanghai' }, // 滨江 - High-tech zone
  { city: '杭州拱墅区', country: '中国', lat: 30.3190, lng: 120.1415, tz: 'Asia/Shanghai' }, // 拱墅 - North Hangzhou
  { city: '杭州萧山区', country: '中国', lat: 30.1835, lng: 120.2645, tz: 'Asia/Shanghai' }, // 萧山 - Airport, industry

  // =============================================
  // Guangzhou 广州 - Districts (区)
  // =============================================
  { city: '广州天河区', country: '中国', lat: 23.1248, lng: 113.3617, tz: 'Asia/Shanghai' }, // 天河 - CBD, tech hub
  { city: '广州海珠区', country: '中国', lat: 23.0835, lng: 113.3170, tz: 'Asia/Shanghai' }, // 海珠 - Canton Tower area
  { city: '广州番禺区', country: '中国', lat: 22.9378, lng: 113.3845, tz: 'Asia/Shanghai' }, // 番禺 - South, universities
  { city: '广州黄埔区', country: '中国', lat: 23.1819, lng: 113.4590, tz: 'Asia/Shanghai' }, // 黄埔 - Science City
  { city: '广州越秀区', country: '中国', lat: 23.1291, lng: 113.2644, tz: 'Asia/Shanghai' }, // 越秀 - Old city center

  // =============================================
  // Chengdu 成都 - Districts (区)
  // =============================================
  { city: '成都高新区', country: '中国', lat: 30.5850, lng: 104.0630, tz: 'Asia/Shanghai' }, // 高新 - Hi-tech zone
  { city: '成都武侯区', country: '中国', lat: 30.6420, lng: 104.0430, tz: 'Asia/Shanghai' }, // 武侯 - South, tech
  { city: '成都锦江区', country: '中国', lat: 30.6590, lng: 104.0840, tz: 'Asia/Shanghai' }, // 锦江 - Central
  { city: '成都天府新区', country: '中国', lat: 30.4630, lng: 104.0690, tz: 'Asia/Shanghai' }, // 天府新区 - New tech hub

  // =============================================
  // Other Chinese Cities (single entry for smaller cities)
  // =============================================
  { city: '南京', country: '中国', lat: 32.0603, lng: 118.7969, tz: 'Asia/Shanghai' },
  { city: '武汉', country: '中国', lat: 30.5928, lng: 114.3055, tz: 'Asia/Shanghai' },
  { city: '西安', country: '中国', lat: 34.3416, lng: 108.9398, tz: 'Asia/Shanghai' },
  { city: '苏州', country: '中国', lat: 31.2989, lng: 120.5853, tz: 'Asia/Shanghai' },
  { city: '厦门', country: '中国', lat: 24.4798, lng: 118.0894, tz: 'Asia/Shanghai' },
  { city: '长沙', country: '中国', lat: 28.2282, lng: 112.9388, tz: 'Asia/Shanghai' },
  { city: '重庆', country: '中国', lat: 29.4316, lng: 106.9123, tz: 'Asia/Shanghai' },
  { city: '天津', country: '中国', lat: 39.3434, lng: 117.3616, tz: 'Asia/Shanghai' },
  { city: '青岛', country: '中国', lat: 36.0671, lng: 120.3826, tz: 'Asia/Shanghai' },

  // =============================================
  // Other Asian Cities
  // =============================================
  { city: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, tz: 'Asia/Tokyo' },
  { city: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, tz: 'Asia/Singapore' },
  { city: 'Seoul', country: 'South Korea', lat: 37.5665, lng: 126.9780, tz: 'Asia/Seoul' },
  { city: 'Taipei', country: 'Taiwan', lat: 25.0330, lng: 121.5654, tz: 'Asia/Taipei' },
  { city: 'Hong Kong', country: 'Hong Kong', lat: 22.3193, lng: 114.1694, tz: 'Asia/Hong_Kong' },

  // =============================================
  // USA
  // =============================================
  { city: 'San Francisco', country: 'USA', lat: 37.7749, lng: -122.4194, tz: 'America/Los_Angeles' },
  { city: 'New York', country: 'USA', lat: 40.7128, lng: -74.0060, tz: 'America/New_York' },
  { city: 'Seattle', country: 'USA', lat: 47.6062, lng: -122.3321, tz: 'America/Los_Angeles' },

  // =============================================
  // Europe
  // =============================================
  { city: 'London', country: 'UK', lat: 51.5074, lng: -0.1278, tz: 'Europe/London' },
  { city: 'Berlin', country: 'Germany', lat: 52.5200, lng: 13.4050, tz: 'Europe/Berlin' },
];

// Real-sounding call signs for developers
const CALL_SIGNS = [
  // Chinese-style names
  '云端_coder', '星辰_dev', '量子_bit', '代码_luna', '数据_iris',
  '算法_nova', '架构_mei', '前端_yuki', '后端_chen', 'AI_小雪',
  '深度_lin', '全栈_jing', '运维_yue', '移动_xia', '产品_han',
  '设计_fei', '数据_ling', '云计算_qi', '机器_yan', '智能_hui',
  '码农_xixi', '程序_yuyu', '开发_lulu', '工程_nana', '技术_cici',
  '前沿_mimi', '创新_pipi', '极客_dodo', '黑客_kiki', '代码_meow',
  // English-style names
  'nova_kernel', 'echo_pulse', 'cipher_wave', 'flux_node', 'pixel_drift',
  'quantum_ash', 'neon_logic', 'static_bloom', 'void_sync', 'helix_spark',
  'ember_trace', 'frost_binary', 'prism_loop', 'vector_rain', 'glitch_melody',
  'orbit_haze', 'nimbus_code', 'aurora_bit', 'zenith_flow', 'lunar_stack',
  'crystal_parse', 'shadow_thread', 'storm_cache', 'nebula_run', 'sonic_frame',
  'delta_bloom', 'omega_pulse', 'alpha_drift', 'sigma_wave', 'theta_core',
  'byte_whisper', 'data_orchid', 'mesh_phoenix', 'pulse_raven', 'wave_cipher',
  'code_aurora', 'bit_stellar', 'node_tempest', 'stack_echo', 'logic_bloom',
  'sync_nebula', 'cache_drift', 'parse_storm', 'loop_crystal', 'frame_zenith',
  'run_prism', 'trace_orbit', 'flow_static', 'spark_helix', 'rain_vector',
  // More unique names
  'pixel_witch', 'data_phoenix', 'code_ninja', 'algo_queen', 'cloud_fairy',
  'stack_spirit', 'byte_dancer', 'logic_artist', 'net_warrior', 'sys_wizard',
];

// Generate realistic searchable context
function generateContext(user: Partial<SeedUser>): string {
  const experiences = [
    'building scalable distributed systems',
    'crafting beautiful user interfaces',
    'training machine learning models',
    'orchestrating cloud infrastructure',
    'developing cross-platform mobile apps',
    'designing intuitive user experiences',
    'leading engineering teams',
    'exploring new technologies',
    'contributing to open source',
    'mentoring junior developers',
  ];

  const interests = [
    'passionate about clean code',
    'advocate for accessibility',
    'interested in system design',
    'focused on performance optimization',
    'exploring AI/ML applications',
    'building developer tools',
    'working on side projects',
    'active in local tech community',
    'writing technical blogs',
    'speaking at conferences',
  ];

  const exp = experiences[Math.floor(Math.random() * experiences.length)];
  const int = interests[Math.floor(Math.random() * interests.length)];

  return `${user.call_sign} is a ${user.class} based in ${user.location_city}, ${user.location_country}. ` +
    `Currently ${exp} using ${user.tech_stack?.slice(0, 3).join(', ')}. ${int}. ` +
    `Signal status: ${user.signal_status === 'UPLINK' ? 'Available for mentoring' :
      user.signal_status === 'BETA_MODE' ? 'Learning and growing' : 'Open to connect'}.`;
}

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPicks<T>(arr: T[], min: number, max: number): T[] {
  const count = Math.floor(Math.random() * (max - min + 1)) + min;
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function generateUsers(count: number): SeedUser[] {
  const users: SeedUser[] = [];
  const usedCallSigns = new Set<string>();
  const usedEmails = new Set<string>();

  for (let i = 0; i < count; i++) {
    // Get unique call sign
    let callSign: string;
    do {
      callSign = randomPick(CALL_SIGNS);
    } while (usedCallSigns.has(callSign));
    usedCallSigns.add(callSign);

    // Generate unique email
    let email: string;
    do {
      email = `${callSign.replace('_', '.')}@constella.demo`;
    } while (usedEmails.has(email));
    usedEmails.add(email);

    // Determine class and appropriate tech stack
    const userClass = randomPick<UserClass>([
      'Backend Architect', 'Frontend Engineer', 'AI Researcher', 'Data Scientist',
      'DevOps Engineer', 'Mobile Developer', 'Indie Hacker', 'Product Designer',
      'Engineering Manager', 'Student',
    ]);

    let techStack: string[];
    switch (userClass) {
      case 'Backend Architect':
        techStack = randomPicks(TECH_STACKS.backend, 3, 6);
        break;
      case 'Frontend Engineer':
        techStack = randomPicks(TECH_STACKS.frontend, 3, 5);
        break;
      case 'AI Researcher':
      case 'Data Scientist':
        techStack = randomPicks(TECH_STACKS.ai, 3, 6);
        break;
      case 'DevOps Engineer':
        techStack = randomPicks(TECH_STACKS.devops, 3, 6);
        break;
      case 'Mobile Developer':
        techStack = randomPicks(TECH_STACKS.mobile, 3, 5);
        break;
      case 'Product Designer':
        techStack = randomPicks(TECH_STACKS.design, 2, 4);
        break;
      case 'Indie Hacker':
        techStack = [
          ...randomPicks(TECH_STACKS.frontend, 2, 3),
          ...randomPicks(TECH_STACKS.backend, 1, 2),
        ];
        break;
      case 'Engineering Manager':
        techStack = [
          ...randomPicks(TECH_STACKS.backend, 1, 2),
          ...randomPicks(TECH_STACKS.devops, 1, 2),
        ];
        break;
      case 'Student':
        techStack = randomPicks([
          ...TECH_STACKS.frontend,
          ...TECH_STACKS.backend.slice(0, 3),
        ], 2, 4);
        break;
      default:
        techStack = randomPicks(TECH_STACKS.backend, 2, 4);
    }

    // Determine signal status based on class
    let signalStatus: SignalStatus;
    if (userClass === 'Student') {
      signalStatus = randomPick(['BETA_MODE', 'OPEN_PROTOCOL']);
    } else if (userClass === 'Engineering Manager' || Math.random() > 0.7) {
      signalStatus = 'UPLINK';
    } else {
      signalStatus = randomPick(['OPEN_PROTOCOL', 'BETA_MODE', 'OPEN_PROTOCOL']);
    }

    const location = randomPick(LOCATIONS);

    // Add slight randomization to coordinates (within ~10km)
    const latOffset = (Math.random() - 0.5) * 0.1;
    const lngOffset = (Math.random() - 0.5) * 0.1;

    const user: SeedUser = {
      auth_id: null, // No auth ID for demo users
      auth_provider: 'demo',
      email,
      call_sign: callSign,
      class: userClass,
      tech_stack: techStack,
      signal_status: signalStatus,
      location_city: location.city,
      location_country: location.country,
      location_timezone: location.tz,
      location_lat: location.lat + latOffset,
      location_lng: location.lng + lngOffset,
      searchable_context: '', // Will be filled after
      is_visible: true,
    };

    user.searchable_context = generateContext(user);
    users.push(user);
  }

  return users;
}

// -------------------------------------------
// Embedding Generation (via OpenRouter)
// -------------------------------------------

async function generateEmbedding(text: string): Promise<number[]> {
  const apiKey = process.env.VITE_OPENROUTER_API_KEY;

  if (!apiKey) {
    console.warn('No OPENROUTER_API_KEY, skipping embedding generation');
    return [];
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Constella',
      },
      body: JSON.stringify({
        model: 'openai/text-embedding-3-small',
        input: text,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Embedding API error: ${error}`);
    }

    const data = await response.json();
    return data.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error);
    return [];
  }
}

// -------------------------------------------
// Main Seed Function
// -------------------------------------------

async function seed() {
  console.log('🌱 Starting seed process...\n');

  // Check if there are existing demo users
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('auth_provider', 'demo');

  if (existing && existing.length > 0) {
    console.log(`Found ${existing.length} existing demo users.`);
    console.log('Deleting existing demo users...');

    await supabase.from('users').delete().eq('auth_provider', 'demo');
    console.log('✓ Deleted existing demo users\n');
  }

  // Generate users
  const users = generateUsers(60);
  console.log(`Generated ${users.length} demo users\n`);

  // Insert users one by one with embeddings
  let inserted = 0;
  let failed = 0;

  for (const user of users) {
    try {
      // Generate embedding for searchable context
      console.log(`Processing: ${user.call_sign} (${user.class}) - ${user.location_city}`);

      const embedding = await generateEmbedding(user.searchable_context);

      const { error } = await supabase.from('users').insert({
        ...user,
        bio_embedding: embedding.length > 0 ? embedding : null,
      });

      if (error) {
        console.error(`  ✗ Failed: ${error.message}`);
        failed++;
      } else {
        console.log(`  ✓ Inserted ${embedding.length > 0 ? 'with' : 'without'} embedding`);
        inserted++;
      }

      // Rate limit for OpenRouter (free tier)
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error) {
      console.error(`  ✗ Error:`, error);
      failed++;
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log(`✅ Seed complete!`);
  console.log(`   Inserted: ${inserted}`);
  console.log(`   Failed: ${failed}`);
  console.log('='.repeat(50));
}

// Run
seed().catch(console.error);
