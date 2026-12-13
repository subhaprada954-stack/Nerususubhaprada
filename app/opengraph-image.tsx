import { ImageResponse } from 'next/og';
import { profileData } from '@/data/profile';

export const alt = `${profileData.name} — ${profileData.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          backgroundColor: '#080808',
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(124, 58, 237, 0.28), transparent 45%), radial-gradient(circle at 85% 80%, rgba(59, 130, 246, 0.22), transparent 45%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            fontSize: '22px',
            color: '#c4b5fd',
          }}
        >
          <span>{profileData.initials}</span>
          <span>•</span>
          <span>{profileData.brandName}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ fontSize: '66px', fontWeight: 700, lineHeight: 1.08 }}>
            {profileData.name}
          </div>
          <div style={{ fontSize: '34px', color: '#38bdf8', fontWeight: 600 }}>
            {profileData.role}
          </div>
          <div style={{ fontSize: '22px', color: '#a1a1aa', maxWidth: '900px' }}>
            Python • SQL • Power BI • Data Science • Generative AI • Agentic AI
          </div>
        </div>

        <div style={{ fontSize: '20px', color: '#71717a' }}>
          {profileData.email}
        </div>
      </div>
    ),
    { ...size }
  );
}
