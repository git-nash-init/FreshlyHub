import { MARK_PATH, MARK_VIEWBOX } from '@freshlyhub/assets';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SERVICE_AREAS } from '@/components/site/data';

/**
 * The picture a link to the site shows when it is shared (WhatsApp, Facebook, X, iMessage, Slack).
 * Built once at build time. Next.js adds the matching tags to every page.
 */
const ETAS = SERVICE_AREAS.map((area) => area.etaMin);
const PROMISE = `Groceries at your door in ${Math.min(...ETAS)} to ${Math.max(...ETAS)} minutes`;

export const alt = `FreshlyHub. ${PROMISE}, across Guwahati.`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const font = (file: string) => readFile(join(process.cwd(), 'src', 'assets', 'fonts', file));

export default async function OpengraphImage() {
  const [bold, medium] = await Promise.all([font('Figtree_700Bold.ttf'), font('Figtree_500Medium.ttf')]);

  // Everything sits in the middle third, because some apps crop the picture to a square.
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0C8346',
          color: '#FFFFFF',
          fontFamily: 'Figtree',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <svg width="150" height="150" viewBox={MARK_VIEWBOX}>
            <path d={MARK_PATH} fill="#FFFFFF" fillRule="evenodd" />
          </svg>
          <div style={{ marginLeft: 14, fontSize: 118, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>FreshlyHub</div>
        </div>
        <div style={{ marginTop: 40, fontSize: 44, fontWeight: 500, letterSpacing: -0.5, color: 'rgba(255, 255, 255, 0.92)' }}>{PROMISE}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Figtree', data: bold, weight: 700, style: 'normal' },
        { name: 'Figtree', data: medium, weight: 500, style: 'normal' },
      ],
    },
  );
}
