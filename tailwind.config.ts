import type { Config } from 'tailwindcss'

const config: Config = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: 'hsl(var(--primary))',
                    dark: 'hsl(var(--primary-dark))',
                },
                secondary: {
                    DEFAULT: 'hsl(var(--secondary))',
                },
                accent: {
                    DEFAULT: 'hsl(var(--accent))',
                    gold: 'hsl(var(--accent-gold))',
                },
                certificate: {
                    bg: 'hsl(var(--certificate-bg))',
                    border: 'hsl(var(--certificate-border))',
                    content: 'hsl(var(--certificate-content))',
                },
                background: 'hsl(var(--background))',
                foreground: 'hsl(var(--foreground))',
                muted: {
                    DEFAULT: 'hsl(var(--muted))',
                    foreground: 'hsl(var(--muted-foreground))',
                },
                card: {
                    DEFAULT: 'hsl(var(--card))',
                    foreground: 'hsl(var(--card-foreground))',
                },
                border: 'hsl(var(--border))',
                input: 'hsl(var(--input))',
            },
            fontFamily: {
                serif: ['"Times New Roman"', 'Georgia', 'serif'],
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'certificate': '0 4px 20px rgba(0, 0, 0, 0.15)',
                'card': '0 2px 10px rgba(0, 0, 0, 0.08)',
            },
        },
    },
    plugins: [],
}

export default config
