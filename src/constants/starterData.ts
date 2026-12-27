import type { ChannelType, ServerKind } from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/teledisc_hero_workspace_1797953261124.jpg';

export interface StarterServerSpec {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  iconColor: string;
  kind: ServerKind;
  inviteCode: string;
  channels: {
    id: string;
    name: string;
    topic: string;
    type: ChannelType;
    category: string;
    position: number;
  }[];
}

export const STARTER_SERVERS: StarterServerSpec[] = [
  {
    id: 'srv_dev_uz',
    name: 'Dev O‘zbekiston',
    description: 'Dasturchilar, muhandislar va texnologiya ixlosmandlari uchun umumiy server.',
    iconUrl: '/src/assets/images/server_dev_uz_1797953260271.jpg',
    iconColor: '#2563EB',
    kind: 'server',
    inviteCode: 'DEVUZ2026',
    channels: [
      {
        id: 'ch_elonlar',
        name: 'elonlar',
        topic: 'Muhim yangiliklar va e‘lonlar kanali (faqat admin yozadi).',
        type: 'announcement',
        category: 'Asosiy',
        position: 0,
      },
      {
        id: 'ch_umumiy',
        name: 'umumiy-chat',
        topic: 'Savol-javob, muhokamalar va kundalik suhbatlar.',
        type: 'text',
        category: 'Matn kanallari',
        position: 1,
      },
      {
        id: 'ch_frontend',
        name: 'frontend-va-ui',
        topic: 'React, TypeScript, Tailwind va interfeys dizayni.',
        type: 'text',
        category: 'Matn kanallari',
        position: 2,
      },
      {
        id: 'ch_ovozli_dev',
        name: 'Kod xonasi',
        topic: 'Jonli muhokama va juftlikda kod yozish xonasi.',
        type: 'voice',
        category: 'Ovozli xonalar',
        position: 3,
      },
    ],
  },
  {
    id: 'srv_design_hub',
    name: 'Dizayn Studiya',
    description: 'UI/UX dizaynerlar, illyustratorlar va kreativ mutaxassislar hamjamiyati.',
    iconUrl: '/src/assets/images/server_design_hub_1797953259393.jpg',
    iconColor: '#D97706',
    kind: 'server',
    inviteCode: 'DESIGNUZ',
    channels: [
      {
        id: 'ch_showcase',
        name: 'ishlar-namoyishi',
        topic: 'Yangi dizayn loyihalar va fikr-mulohazalar.',
        type: 'text',
        category: 'Ijodiy xonalar',
        position: 0,
      },
      {
        id: 'ch_design_voice',
        name: 'Fikr almashish',
        topic: 'Ovozli dizayn muhokamasi.',
        type: 'voice',
        category: 'Ovozli xonalar',
        position: 1,
      },
    ],
  },
  {
    id: 'srv_texno_kanal',
    name: 'Texno Yangiliklar',
    description: 'Telegram uslubidagi rasmiy axborot va maqolalar translyatsiya kanali.',
    iconUrl: '/src/assets/images/channel_tech_news_1797953259027.jpg',
    iconColor: '#2AABEE',
    kind: 'broadcast',
    inviteCode: 'TEXNOUZ1',
    channels: [
      {
        id: 'ch_yangiliklar',
        name: 'yangiliklar-lentasi',
        topic: 'Tezkor texnologiya yangiliklari va tahlillar.',
        type: 'announcement',
        category: 'Translyatsiya',
        position: 0,
      },
      {
        id: 'ch_izohlar',
        name: 'muhokama',
        topic: 'Kanal obunachilari uchun erkin izohlar bo‘limi.',
        type: 'text',
        category: 'Translyatsiya',
        position: 1,
      },
    ],
  },
];

export const GAMING_ICON_PRESET = '/src/assets/images/server_gaming_lounge_1797953259715.jpg';

export const QUICK_EMOJIS = [
  '😀', '😂', '🥰', '😎', '🤔', '🔥', '🚀', '💯',
  '👍', '👏', '🙌', '❤️', '✨', '🎯', '💻', '🎧',
  '⚡', '📌', '✅', '🎉', '👀', '💡', '🤝', '🇺🇿',
];
