import type { MetadataRoute } from 'next'

const icon = (size: number) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png' })

/** Lets people add the game to their phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mol Bhav',
    short_name: 'Mol Bhav',
    description: 'Learn a new Indian language by haggling for vegetables, out loud.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffc22e',
    theme_color: '#ffc22e',
    icons: [
      { ...icon(192), purpose: 'any' },
      { ...icon(512), purpose: 'any' },
      { ...icon(512), purpose: 'maskable' },
    ],
  }
}
